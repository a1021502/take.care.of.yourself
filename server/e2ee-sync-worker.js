/**
 * Safe Space - Self-Hostable Zero-Knowledge E2EE Cloud Sync Worker (Cloudflare Workers + KV)
 *
 * PRIVACY GUARANTEE:
 * This worker NEVER decrypts, inspects, or logs user journals, moods, or photos.
 * It stores ONLY opaque client-encrypted AES-256-GCM .safebox envelopes keyed by Vault ID.
 *
 * Deployment (5 minutes):
 * 1. Create a Cloudflare KV namespace named SAFE_VAULTS
 * 2. Copy server/wrangler.toml.example -> server/wrangler.toml and fill in your KV id
 * 3. `wrangler deploy` first, then optional `wrangler secret put SYNC_TOKEN`
 * 4. Optional `ALLOWED_ORIGINS` env var (comma-separated origins, e.g. "https://app.example.com")
 */

const MAX_VAULT_BYTES = 8 * 1024 * 1024; // 8 MB generous cap (supports lossless artwork + voice clips)

function resolveCorsOrigin(requestOrigin, env) {
  const rawList = String((env && env.ALLOWED_ORIGINS) || '').trim();
  if (!rawList) return '*';
  const allowed = rawList.split(',').map((s) => s.trim()).filter(Boolean);
  if (requestOrigin && allowed.includes(requestOrigin)) return requestOrigin;
  return '';
}

function corsHeaders(allowedOrigin) {
  const h = {
    'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Vault-Key, X-New-Vault-Key',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  };
  if (allowedOrigin) h['Access-Control-Allow-Origin'] = allowedOrigin;
  return h;
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str || '')));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function readLimitedText(request, maxBytes) {
  if (!request.body || typeof request.body.getReader !== 'function') {
    const raw = await request.text();
    const len = new TextEncoder().encode(raw).length;
    if (len > maxBytes) return { tooLarge: true, text: '' };
    return { tooLarge: false, text: raw };
  }
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch (e) {}
        return { tooLarge: true, text: '' };
      }
      chunks.push(value);
    }
  } finally {
    try { reader.releaseLock(); } catch (e) {}
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return { tooLarge: false, text: new TextDecoder('utf-8').decode(merged) };
}

function safeEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  const len = Math.max(sa.length, sb.length);
  let diff = sa.length ^ sb.length;
  for (let i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function isValidVaultId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(id);
}

export default {
  async fetch(request, env) {
    const reqOrigin = request.headers.get('Origin') || '';
    const allowedOrigin = resolveCorsOrigin(reqOrigin, env);
    if (reqOrigin && env && env.ALLOWED_ORIGINS && !allowedOrigin) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', 'Vary': 'Origin', 'Cache-Control': 'no-store' }
      });
    }
    const headers = corsHeaders(allowedOrigin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    const match = url.pathname.match(/^\/vault\/([^/]+)$/);

    // Public lightweight health check on root path (no user data exposed)
    if (!match && (url.pathname === '/' || url.pathname === '/health')) {
      return new Response(JSON.stringify({ service: 'safe-space-e2ee-sync', status: 'ok', version: '4.5.0' }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    if (!env || !env.SAFE_VAULTS) {
      return new Response(JSON.stringify({ error: 'KV namespace SAFE_VAULTS is not bound' }), {
        status: 503,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    // Optional Bearer token gate on all /vault/* operations
    if (env && env.SYNC_TOKEN) {
      const auth = request.headers.get('Authorization') || '';
      if (!safeEqual(auth, `Bearer ${env.SYNC_TOKEN}`)) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }
    }

    if (!match) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    let vaultId = '';
    try {
      vaultId = decodeURIComponent(match[1]);
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Malformed vaultId encoding' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }
    if (!isValidVaultId(vaultId)) {
      return new Response(JSON.stringify({ error: 'Invalid vaultId' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    const incomingKeyRaw = (request.headers.get('X-Vault-Key') || '').trim();
    const newKeyRaw = (request.headers.get('X-New-Vault-Key') || '').trim();
    const allowLegacyUnkeyed = String((env && env.SYNC_ALLOW_LEGACY_UNKEYED) || '') === '1';

    if (!allowLegacyUnkeyed && incomingKeyRaw.length < 16) {
      return new Response(JSON.stringify({ error: 'Forbidden: X-Vault-Key header (16+ chars) is required' }), {
        status: 403,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }
    const incomingKeyHash = incomingKeyRaw ? await sha256Hex(`vk::${vaultId}::${incomingKeyRaw}`) : '';
    const newKeyHash = newKeyRaw.length >= 16 ? await sha256Hex(`vk::${vaultId}::${newKeyRaw}`) : '';

    const checkVaultOwnership = (existingObj) => {
      if (!existingObj) return true;
      if (!existingObj.keyHash) return allowLegacyUnkeyed;
      return Boolean(incomingKeyHash && safeEqual(existingObj.keyHash, incomingKeyHash));
    };

    if (request.method === 'GET') {
      const stored = await env.SAFE_VAULTS.get(vaultId);
      if (!stored) {
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }
      let existing = null;
      try { existing = JSON.parse(stored); } catch (e) {}
      if (existing && !checkVaultOwnership(existing)) {
        return new Response(JSON.stringify({ error: 'Forbidden: invalid vault key' }), {
          status: 403,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }
      if (existing && existing.keyHash) {
        const { keyHash, ...publicEnvelope } = existing;
        return new Response(JSON.stringify(publicEnvelope), {
          status: 200,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }
      return new Response(stored, {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    if (request.method === 'PUT') {
      const contentLen = Number(request.headers.get('Content-Length') || 0);
      if (contentLen > MAX_VAULT_BYTES) {
        return new Response(JSON.stringify({ error: 'Vault exceeds 8MB limit' }), {
          status: 413,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }

      const { tooLarge, text: raw } = await readLimitedText(request, MAX_VAULT_BYTES);
      if (tooLarge) {
        return new Response(JSON.stringify({ error: 'Vault exceeds 8MB limit' }), {
          status: 413,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
          status: 400,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }
      const box = parsed && parsed.box;
      if (
        !box ||
        box.format !== 'safebox-e2ee' ||
        typeof box.ciphertext !== 'string' || !box.ciphertext ||
        typeof box.iv !== 'string' || !box.iv ||
        typeof box.salt !== 'string' || !box.salt
      ) {
        return new Response(JSON.stringify({ error: 'Only complete encrypted safebox-e2ee payloads accepted' }), {
          status: 400,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }
      if (box.alg !== 'AES-256-GCM') {
        return new Response(JSON.stringify({ error: 'Only AES-256-GCM encrypted envelopes are accepted by cloud sync' }), {
          status: 400,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }

      const existingRaw = await env.SAFE_VAULTS.get(vaultId);
      let existing = null;
      if (existingRaw) {
        try { existing = JSON.parse(existingRaw); } catch (e) {}
      }
      if (existing && !checkVaultOwnership(existing)) {
        return new Response(JSON.stringify({ error: 'Forbidden: invalid vault key' }), {
          status: 403,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }

      // Strict optimistic concurrency guard (Note: Cloudflare KV is eventually consistent; upgrade to Durable Objects for multi-region strong serializability)
      if (!parsed.force && existing) {
        const serverTs = Number(existing && existing.updatedAt) || 0;
        const expectedTs = Number(parsed.expectedUpdatedAt) || 0;
        if (serverTs > 0 && (expectedTs <= 0 || serverTs !== expectedTs)) {
          return new Response(JSON.stringify({ error: 'Conflict', serverUpdatedAt: serverTs }), {
            status: 409,
            headers: { ...headers, 'Content-Type': 'application/json' }
          });
        }
      }

      const canonicalUpdatedAt = Date.now();
      const boundKeyHash = newKeyHash || (existing && existing.keyHash) || incomingKeyHash || '';
      const toStore = {
        schema: Number(parsed.schema) || 1,
        vaultId,
        updatedAt: canonicalUpdatedAt,
        alg: box.alg,
        ...(boundKeyHash ? { keyHash: boundKeyHash } : {}),
        box
      };
      await env.SAFE_VAULTS.put(vaultId, JSON.stringify(toStore));
      return new Response(JSON.stringify({ ok: true, updatedAt: canonicalUpdatedAt }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    if (request.method === 'DELETE') {
      const existingRaw = await env.SAFE_VAULTS.get(vaultId);
      if (existingRaw) {
        let existing = null;
        try { existing = JSON.parse(existingRaw); } catch (e) {}
        if (existing && !checkVaultOwnership(existing)) {
          return new Response(JSON.stringify({ error: 'Forbidden: invalid vault key' }), {
            status: 403,
            headers: { ...headers, 'Content-Type': 'application/json' }
          });
        }
      }
      await env.SAFE_VAULTS.delete(vaultId);
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...headers, 'Content-Type': 'application/json' }
    });
  }
};
