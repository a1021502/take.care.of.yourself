/**
 * Safe Space - Integration Test for Zero-Knowledge Cloudflare Sync Worker (server/e2ee-sync-worker.js)
 * Verifies: health endpoint, CORS allowlist & OPTIONS, Bearer auth, malformed URI 400, plaintext & weak-alg rejection,
 * 413 payload cap, real AES-256-GCM upload/download with canonical server updatedAt, first-push 409 conflict guard,
 * stale-device 409 conflict guard, force overwrite, 405 method guard, and vault deletion.
 */

import fs from 'node:fs';
import vm from 'node:vm';
import worker from './e2ee-sync-worker.js';

const sb = {
  console, Math, Date, JSON, Array, Object, Uint8Array, TextEncoder, TextDecoder, btoa, atob, crypto,
  localStorage: { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {} }
};
sb.window = sb; sb.globalThis = sb;
vm.runInContext(fs.readFileSync('js/core/storage.js', 'utf8'), vm.createContext(sb));

const kvStore = new Map();
const env = {
  SYNC_TOKEN: 'test-secret-token',
  ALLOWED_ORIGINS: 'https://safespace.app',
  SAFE_VAULTS: {
    get: async (k) => kvStore.get(k) ?? null,
    put: async (k, v) => { kvStore.set(k, String(v)); },
    delete: async (k) => { kvStore.delete(k); }
  }
};

const DEFAULT_VKEY = 'pbkdf2-derived-test-vault-key-0123456789abcdef';

const req = (method, path, { token = env.SYNC_TOKEN, body = null, origin = 'https://safespace.app', extraHeaders = {}, vaultKey = DEFAULT_VKEY } = {}) => {
  const headers = new Headers(extraHeaders);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (origin) headers.set('Origin', origin);
  if (vaultKey && !headers.has('X-Vault-Key')) headers.set('X-Vault-Key', vaultKey);
  if (body !== null) headers.set('Content-Type', 'application/json');
  return new Request(`https://sync.safespace.test${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
};

// 1. Unauthenticated health endpoint
{
  const r = await worker.fetch(req('GET', '/', { token: '' }), env);
  if (r.status !== 200) throw new Error(`Health check failed: ${r.status}`);
  if (r.headers.get('Vary') !== 'Origin') throw new Error('Missing Vary: Origin header');
}

// 2. CORS OPTIONS preflight & disallowed origin rejection
{
  const pre = await worker.fetch(req('OPTIONS', '/vault/SSV-TEST-0001', { token: '' }), env);
  if (pre.status !== 204 || pre.headers.get('Access-Control-Allow-Origin') !== 'https://safespace.app') {
    throw new Error(`CORS preflight failed: ${pre.status}`);
  }
  const badOrigin = await worker.fetch(req('GET', '/vault/SSV-TEST-0001', { origin: 'https://evil.example' }), env);
  if (badOrigin.status !== 403) throw new Error(`Expected 403 for disallowed origin, got ${badOrigin.status}`);
}

// 3. Unauthorized rejection
{
  const r = await worker.fetch(req('GET', '/vault/SSV-TEST-0001', { token: 'wrong-token' }), env);
  if (r.status !== 401) throw new Error(`Expected 401 for bad token, got ${r.status}`);
}

// 4. Malformed URI encoding returns 400 instead of 500
{
  const r = await worker.fetch(req('GET', '/vault/%E0%A4%A'), env);
  if (r.status !== 400) throw new Error(`Expected 400 for malformed URI, got ${r.status}`);
}

// 5. Plaintext rejection & weak LOCAL-XOR-V1 rejection
{
  const r1 = await worker.fetch(req('PUT', '/vault/SSV-TEST-0001', { body: { entries: { diary: 'plaintext!' } } }), env);
  if (r1.status !== 400) throw new Error(`Expected 400 for plaintext upload, got ${r1.status}`);

  const r2 = await worker.fetch(req('PUT', '/vault/SSV-TEST-0001', {
    body: { schema: 1, box: { format: 'safebox-e2ee', alg: 'LOCAL-XOR-V1', ciphertext: 'abc' } }
  }), env);
  if (r2.status !== 400) throw new Error(`Expected 400 for LOCAL-XOR-V1 upload, got ${r2.status}`);
}

// 6. Oversized Content-Length pre-check returns 413
{
  const r = await worker.fetch(req('PUT', '/vault/SSV-TEST-0001', {
    body: { box: { format: 'safebox-e2ee', alg: 'AES-256-GCM', ciphertext: 'x' } },
    extraHeaders: { 'Content-Length': String(9 * 1024 * 1024) }
  }), env);
  if (r.status !== 413) throw new Error(`Expected 413 for oversized Content-Length, got ${r.status}`);
}

// 7. Real AES-256-GCM encrypted vault PUT & GET round-trip (canonical server timestamp)
const payload1 = { app: 'Safe Space', entries: { safeSpaceName: 'Tester', safeSpaceMood: 'calm' } };
const box1 = await sb.SafeCryptoBackup.encryptPayload(payload1, 'warm-greenhouse-pass');
let canonicalT1 = 0;
{
  const r = await worker.fetch(req('PUT', '/vault/SSV-TEST-0001', {
    body: { schema: 1, vaultId: 'SSV-TEST-0001', updatedAt: 1000, expectedUpdatedAt: 0, alg: box1.alg, box: box1 }
  }), env);
  if (r.status !== 200) throw new Error(`PUT vault failed: ${r.status}`);
  const putRes = await r.json();
  canonicalT1 = Number(putRes.updatedAt) || 0;
  if (canonicalT1 < 1700000000000) throw new Error(`Expected canonical server updatedAt, got ${canonicalT1}`);

  const rawStored = kvStore.get('SSV-TEST-0001');
  if (rawStored.includes('Tester') || rawStored.includes('safeSpaceMood')) {
    throw new Error('Zero-knowledge violation: plaintext found in KV storage!');
  }

  const g = await worker.fetch(req('GET', '/vault/SSV-TEST-0001'), env);
  if (g.status !== 200) throw new Error(`GET vault failed: ${g.status}`);
  const envData = await g.json();
  if (envData.updatedAt !== canonicalT1) throw new Error('Stored updatedAt mismatch with canonical server clock');
  const decrypted = await sb.SafeCryptoBackup.decryptPayload(envData.box, 'warm-greenhouse-pass');
  if (decrypted.entries.safeSpaceName !== 'Tester') throw new Error('Decrypted vault mismatch!');
}

// 8. New/uninitialized device (expectedUpdatedAt: 0) CANNOT silently clobber an existing vault!
{
  const r = await worker.fetch(req('PUT', '/vault/SSV-TEST-0001', {
    body: { schema: 1, vaultId: 'SSV-TEST-0001', updatedAt: Date.now(), expectedUpdatedAt: 0, force: false, alg: box1.alg, box: box1 }
  }), env);
  if (r.status !== 409) throw new Error(`Expected 409 Conflict for first-push overwrite, got ${r.status}`);
}

// 9. Stale device (expectedUpdatedAt < serverUpdatedAt) returns 409 Conflict
{
  const r = await worker.fetch(req('PUT', '/vault/SSV-TEST-0001', {
    body: { schema: 1, vaultId: 'SSV-TEST-0001', updatedAt: canonicalT1 + 5000, expectedUpdatedAt: canonicalT1 - 1000, force: false, alg: box1.alg, box: box1 }
  }), env);
  if (r.status !== 409) throw new Error(`Expected 409 Conflict for stale device, got ${r.status}`);
  const errBody = await r.json();
  if (errBody.serverUpdatedAt !== canonicalT1) throw new Error('409 response missing canonical serverUpdatedAt');
}

// 10. Explicit force overwrite succeeds, and unsupported POST returns 405
{
  const r = await worker.fetch(req('PUT', '/vault/SSV-TEST-0001', {
    body: { schema: 1, vaultId: 'SSV-TEST-0001', updatedAt: canonicalT1 + 9000, expectedUpdatedAt: 0, force: true, alg: box1.alg, box: box1 }
  }), env);
  if (r.status !== 200) throw new Error(`Force overwrite failed: ${r.status}`);

  const mna = await worker.fetch(req('POST', '/vault/SSV-TEST-0001', { body: {} }), env);
  if (mna.status !== 405) throw new Error(`Expected 405 for POST, got ${mna.status}`);
}

// 11. DELETE vault cleans up KV + per-vault X-Vault-Key ownership & 503 unbound KV guard
{
  const d = await worker.fetch(req('DELETE', '/vault/SSV-TEST-0001'), env);
  if (d.status !== 200) throw new Error(`DELETE failed: ${d.status}`);
  const g = await worker.fetch(req('GET', '/vault/SSV-TEST-0001'), env);
  if (g.status !== 404) throw new Error(`Expected 404 after delete, got ${g.status}`);

  // Unbound KV returns clean 503
  const unbound = await worker.fetch(req('GET', '/vault/SSV-TEST-0001'), { SYNC_TOKEN: env.SYNC_TOKEN });
  if (unbound.status !== 503) throw new Error(`Expected 503 when SAFE_VAULTS unbound, got ${unbound.status}`);

  // Per-vault X-Vault-Key binding prevents unauthorized read/overwrite/delete
  const ownerKey = { 'X-Vault-Key': 'owner-derived-key-hex-123456' };
  const badKey = { 'X-Vault-Key': 'attacker-wrong-key-hex-999999' };
  const putOwned = await worker.fetch(req('PUT', '/vault/SSV-OWNED-01', {
    body: { schema: 1, vaultId: 'SSV-OWNED-01', updatedAt: Date.now(), expectedUpdatedAt: 0, alg: box1.alg, box: box1 },
    extraHeaders: ownerKey
  }), env);
  if (putOwned.status !== 200) throw new Error(`Owner PUT failed: ${putOwned.status}`);
  const stealGet = await worker.fetch(req('GET', '/vault/SSV-OWNED-01', { extraHeaders: badKey }), env);
  if (stealGet.status !== 403) throw new Error(`Expected 403 for wrong X-Vault-Key GET, got ${stealGet.status}`);
  const stealDel = await worker.fetch(req('DELETE', '/vault/SSV-OWNED-01', { extraHeaders: badKey }), env);
  if (stealDel.status !== 403) throw new Error(`Expected 403 for wrong X-Vault-Key DELETE, got ${stealDel.status}`);
  const ownerGet = await worker.fetch(req('GET', '/vault/SSV-OWNED-01', { extraHeaders: ownerKey }), env);
  if (ownerGet.status !== 200) throw new Error(`Owner GET failed: ${ownerGet.status}`);
  const ownerBody = await ownerGet.json();
  if (ownerBody.keyHash) throw new Error('Worker leaked internal keyHash in GET response!');
  // Unkeyed requests are strictly rejected with 403 (prevents anonymous vault creation/takeover)
  const unkeyedPut = await worker.fetch(req('PUT', '/vault/SSV-NOKEY-01', {
    body: { schema: 1, vaultId: 'SSV-NOKEY-01', updatedAt: Date.now(), expectedUpdatedAt: 0, alg: box1.alg, box: box1 },
    vaultKey: ''
  }), env);
  if (unkeyedPut.status !== 403) throw new Error(`Expected 403 for missing X-Vault-Key PUT, got ${unkeyedPut.status}`);

  // Legacy unkeyed vault in KV cannot be taken over when SYNC_ALLOW_LEGACY_UNKEYED is unset
  kvStore.set('SSV-LEGACY-01', JSON.stringify({ schema: 1, vaultId: 'SSV-LEGACY-01', updatedAt: 1700000000001, alg: box1.alg, box: box1 }));
  const takeover = await worker.fetch(req('GET', '/vault/SSV-LEGACY-01', { extraHeaders: badKey }), env);
  if (takeover.status !== 403) throw new Error(`Expected 403 blocking legacy unkeyed takeover, got ${takeover.status}`);
  kvStore.delete('SSV-LEGACY-01');

  // Atomic X-New-Vault-Key passphrase rotation transfers ownership cleanly
  const rotatedKey = { 'X-Vault-Key': 'rotated-new-derived-key-hex-777777' };
  const rotateRes = await worker.fetch(req('PUT', '/vault/SSV-OWNED-01', {
    body: { schema: 1, vaultId: 'SSV-OWNED-01', updatedAt: Date.now(), expectedUpdatedAt: 0, force: true, alg: box1.alg, box: box1 },
    extraHeaders: { ...ownerKey, 'X-New-Vault-Key': rotatedKey['X-Vault-Key'] }
  }), env);
  if (rotateRes.status !== 200) throw new Error(`Key rotation PUT failed: ${rotateRes.status}`);
  const oldKeyDenied = await worker.fetch(req('GET', '/vault/SSV-OWNED-01', { extraHeaders: ownerKey }), env);
  if (oldKeyDenied.status !== 403) throw new Error(`Expected 403 for old key after rotation, got ${oldKeyDenied.status}`);
  const newKeyGet = await worker.fetch(req('GET', '/vault/SSV-OWNED-01', { extraHeaders: rotatedKey }), env);
  if (newKeyGet.status !== 200) throw new Error(`New rotated key GET failed: ${newKeyGet.status}`);
  const ownerDel = await worker.fetch(req('DELETE', '/vault/SSV-OWNED-01', { extraHeaders: rotatedKey }), env);
  if (ownerDel.status !== 200) throw new Error(`Owner DELETE failed: ${ownerDel.status}`);
}

console.log(`E2EE Sync Worker Integration Test: PASS (15/15 scenarios: health, CORS, auth, URI 400, AES-256-GCM only, 413 cap, canonical clock, first-push & stale 409 guards, force, 405, delete, 503 unbound, X-Vault-Key mandatory, legacy takeover block & atomic key rotation verified)`);
