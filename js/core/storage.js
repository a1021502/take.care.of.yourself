/*
 * Safe Space - Storage & Sanitization Service
 * Centralizes localStorage access with quota/privacy resilience,
 * scoped Safe Space reset, and HTML/URI escaping helpers.
 */
let _suppressAutoSync = false;

const SafeStorage = Object.freeze({
    getJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (raw === null) return fallback;
            return JSON.parse(raw);
        } catch (error) {
            return fallback;
        }
    },

    setJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            if (!_suppressAutoSync && key !== 'safeSpaceCloudSyncCfgV1' && key !== 'safeSpaceWidgetSnapshotV1' && key !== 'petX' && key !== 'petY') {
                window.SafeCloudSync?.scheduleAutoPush();
            }
            return true;
        } catch (error) {
            console.warn('SafeStorage.setJSON failed:', key, error);
            return false;
        }
    },

    getText(key, fallback = '') {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : raw;
        } catch (error) {
            return fallback;
        }
    },

    setText(key, value) {
        try {
            localStorage.setItem(key, String(value));
            if (!_suppressAutoSync && key !== 'safeSpaceCloudSyncCfgV1' && key !== 'safeSpaceWidgetSnapshotV1' && key !== 'petX' && key !== 'petY') {
                window.SafeCloudSync?.scheduleAutoPush();
            }
            return true;
        } catch (error) {
            console.warn('SafeStorage.setText failed:', key, error);
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            if (!_suppressAutoSync && key !== 'safeSpaceCloudSyncCfgV1' && key !== 'safeSpaceWidgetSnapshotV1' && key !== 'petX' && key !== 'petY' && key !== 'safeSpacePinHashV1' && key !== 'safeSpacePinSaltV1' && key !== 'safeSpacePinBioEnabled' && key !== 'safeSpacePinBioCredV1') {
                window.SafeCloudSync?.scheduleAutoPush();
            }
            return true;
        } catch (error) {
            return false;
        }
    },

    keys(prefix = '') {
        try {
            const out = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && (!prefix || k.startsWith(prefix))) out.push(k);
            }
            return out;
        } catch (error) {
            return [];
        }
    },

    clearSafeSpace() {
        try {
            const toRemove = this.listSafeSpaceKeys();
            toRemove.forEach((k) => localStorage.removeItem(k));
            return true;
        } catch (error) {
            console.warn('SafeStorage.clearSafeSpace failed:', error);
            return false;
        }
    },

    isSafeSpaceKey(key) {
        if (typeof key !== 'string' || !key) return false;
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') return false;
        return (
            key.startsWith('safeSpace') ||
            key.startsWith('tarot_journal_') ||
            key === 'petX' ||
            key === 'petY'
        );
    },

    listSafeSpaceKeys() {
        try {
            const out = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (this.isSafeSpaceKey(k)) out.push(k);
            }
            return out.sort();
        } catch (error) {
            return [];
        }
    },

    exportSafeSpaceBackup() {
        const entries = {};
        const keys = this.listSafeSpaceKeys();
        keys.forEach((k) => {
            try {
                // Never leak device-local auth secrets or PIN hashes into portable backup files
                if (k === 'safeSpacePinHashV1' || k === 'safeSpacePinSaltV1') return;
                const v = localStorage.getItem(k);
                if (v === null) return;
                if (k === 'safeSpaceCloudSyncCfgV1') {
                    try {
                        const parsed = JSON.parse(v);
                        if (parsed && typeof parsed === 'object') {
                            const sanitized = { ...parsed, authToken: '' };
                            entries[k] = JSON.stringify(sanitized);
                            return;
                        }
                    } catch (e) {}
                }
                entries[k] = v;
            } catch (e) {}
        });
        return {
            app: 'Safe Space',
            schemaVersion: 1,
            exportedAt: new Date().toISOString(),
            keyCount: Object.keys(entries).length,
            entries
        };
    },

    importSafeSpaceBackup(payload, { preserveDeviceSecurity = true } = {}) {
        const isEn = typeof window !== 'undefined' && window.SafeI18n && window.SafeI18n.isEn();
        if (!payload || typeof payload !== 'object' || payload.app !== 'Safe Space') {
            return { ok: false, restoredCount: 0, skippedCount: 0, error: isEn ? 'This is not a valid Safe Space backup file.' : '這不是有效的平安空間備份檔案。' };
        }
        if (!payload.entries || typeof payload.entries !== 'object' || Array.isArray(payload.entries)) {
            return { ok: false, restoredCount: 0, skippedCount: 0, error: isEn ? 'Backup file is missing data entries.' : '備份檔案缺少資料內容。' };
        }
        const pairs = Object.entries(payload.entries);
        const validPairs = [];
        let skippedCount = 0;
        for (const [k, v] of pairs) {
            if (!this.isSafeSpaceKey(k) || typeof v !== 'string') {
                skippedCount++;
                continue;
            }
            if (preserveDeviceSecurity && (k === 'safeSpacePinHashV1' || k === 'safeSpacePinSaltV1' || k === 'safeSpacePinBioEnabled' || k === 'safeSpacePinBioCredV1')) {
                skippedCount++;
                continue;
            }
            // Reject corrupted schema on critical boot keys
            if (k === 'safeSpaceFavs') {
                try {
                    const arr = JSON.parse(v);
                    if (!Array.isArray(arr)) { skippedCount++; continue; }
                } catch (e) { skippedCount++; continue; }
            }
            validPairs.push([k, v]);
        }
        if (validPairs.length === 0) {
            return { ok: false, restoredCount: 0, skippedCount, error: isEn ? 'No restorable Safe Space entries found.' : '備份檔案內沒有可還原的平安空間資料。' };
        }

        // Snapshot existing localStorage for atomic rollback on QuotaExceededError
        const snapshot = {};
        const prevKeys = this.listSafeSpaceKeys();
        prevKeys.forEach((k) => {
            try {
                const cur = localStorage.getItem(k);
                if (cur !== null) snapshot[k] = cur;
            } catch (e) {}
        });
        const preservedPinHash = preserveDeviceSecurity ? snapshot.safeSpacePinHashV1 : null;
        const preservedPinSalt = preserveDeviceSecurity ? snapshot.safeSpacePinSaltV1 : null;
        const preservedPinAuto = preserveDeviceSecurity ? snapshot.safeSpacePinAutoLock : null;
        let preservedSyncCfg = null;
        if (preserveDeviceSecurity && snapshot.safeSpaceCloudSyncCfgV1) {
            try { preservedSyncCfg = JSON.parse(snapshot.safeSpaceCloudSyncCfgV1); } catch (e) {}
        }

        this.clearSafeSpace();
        let restoredCount = 0;
        let hadWriteError = false;
        for (const [k, v] of validPairs) {
            if (preserveDeviceSecurity && (k === 'safeSpacePinHashV1' || k === 'safeSpacePinSaltV1')) continue;
            try {
                let toStore = v;
                if (preserveDeviceSecurity && k === 'safeSpaceCloudSyncCfgV1' && preservedSyncCfg) {
                    try {
                        const incoming = JSON.parse(v);
                        if (incoming && typeof incoming === 'object') {
                            toStore = JSON.stringify({
                                ...incoming,
                                endpoint: incoming.endpoint || preservedSyncCfg.endpoint || '',
                                vaultId: incoming.vaultId || preservedSyncCfg.vaultId || '',
                                authToken: incoming.authToken || preservedSyncCfg.authToken || ''
                            });
                        }
                    } catch (e) {}
                }
                localStorage.setItem(k, toStore);
                restoredCount++;
            } catch (error) {
                hadWriteError = true;
                skippedCount++;
                console.warn('Backup restore skipped key due to quota/error:', k, error);
            }
        }

        if (hadWriteError || restoredCount === 0) {
            // Strict atomic rollback: any partial quota/write failure or zero-write outcome restores prior data intact
            this.clearSafeSpace();
            Object.entries(snapshot).forEach(([k, v]) => {
                try { localStorage.setItem(k, v); } catch (e) {}
            });
            return {
                ok: false,
                restoredCount: 0,
                skippedCount,
                error: isEn ? 'Browser storage quota exceeded during restore; previous local data was kept intact.' : '還原過程中瀏覽器儲存空間不足，已完整保留原有本機資料。'
            };
        }

        // Re-apply preserved local PIN lock & cloud authToken so pull/restore never disables security or breaks 401 sync
        if (preserveDeviceSecurity) {
            try {
                if (preservedPinHash) localStorage.setItem('safeSpacePinHashV1', preservedPinHash);
                if (preservedPinSalt) localStorage.setItem('safeSpacePinSaltV1', preservedPinSalt);
                if (preservedPinAuto && !localStorage.getItem('safeSpacePinAutoLock')) {
                    localStorage.setItem('safeSpacePinAutoLock', preservedPinAuto);
                }
                if (preservedSyncCfg && !localStorage.getItem('safeSpaceCloudSyncCfgV1')) {
                    localStorage.setItem('safeSpaceCloudSyncCfgV1', JSON.stringify(preservedSyncCfg));
                }
            } catch (e) {}
        }

        return {
            ok: restoredCount > 0,
            restoredCount,
            skippedCount,
            error: restoredCount > 0 ? '' : (isEn ? 'Browser storage quota exceeded; unable to restore backup.' : '瀏覽器儲存空間不足，無法寫入備份資料。')
        };
    },

    async exportSafeSpaceBackupFull({ includeMedia = false } = {}) {
        const base = this.exportSafeSpaceBackup();
        base.schemaVersion = includeMedia ? 2 : 1;
        base.media = {};
        base.mediaCount = 0;
        if (includeMedia && typeof SafeMediaDB !== 'undefined' && typeof SafeMediaDB.exportAll === 'function') {
            try {
                const mediaMap = await SafeMediaDB.exportAll();
                base.media = mediaMap || {};
                base.mediaCount = Object.keys(base.media).length;
            } catch (e) {
                base.mediaWarning = 'indexeddb-read-failed';
            }
        }
        return base;
    },

    async importSafeSpaceBackupFull(payload, opts = {}) {
        const res = this.importSafeSpaceBackup(payload, opts);
        if (!res.ok) return { ...res, mediaRestored: 0 };
        let mediaRestored = 0;
        if (payload && payload.media && typeof payload.media === 'object' && !Array.isArray(payload.media) && typeof SafeMediaDB !== 'undefined' && typeof SafeMediaDB.importAll === 'function') {
            try {
                if (Object.keys(payload.media).length > 0 && typeof SafeMediaDB.clear === 'function') {
                    await SafeMediaDB.clear();
                }
                mediaRestored = await SafeMediaDB.importAll(payload.media);
            } catch (e) {
                console.warn('SafeMediaDB restore warning:', e);
            }
        }
        return { ...res, mediaRestored };
    }
});

const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

function escapeHTML(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

function sanitizePhone(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[^\d+*#-]/g, '');
}

function isSafeImageUrl(url) {
    if (typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (!trimmed || /["'<>`\s]/.test(trimmed)) return false;
    if (/^data:image\/svg\+xml/i.test(trimmed)) return false;
    return (
        trimmed.startsWith('https://') ||
        trimmed.startsWith('./images/') ||
        trimmed.startsWith('./assets/') ||
        /^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,/i.test(trimmed)
    );
}

const SafeClipboard = Object.freeze({
    async copy(text) {
        const str = String(text ?? '');
        if (!str) return false;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            try {
                await navigator.clipboard.writeText(str);
                return true;
            } catch (e) {}
        }
        try {
            const ta = document.createElement('textarea');
            ta.value = str;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return Boolean(ok);
        } catch (e) {
            return false;
        }
    }
});

const SafeMediaDB = (() => {
    const DB_NAME = 'SafeSpaceMediaV1';
    const STORE = 'blobs';
    let dbPromise = null;

    const open = () => {
        if (dbPromise) return dbPromise;
        if (typeof indexedDB === 'undefined') return Promise.resolve(null);
        dbPromise = new Promise((resolve) => {
            try {
                const req = indexedDB.open(DB_NAME, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => { dbPromise = null; resolve(null); };
                req.onblocked = () => { dbPromise = null; resolve(null); };
            } catch (e) {
                dbPromise = null;
                resolve(null);
            }
        });
        return dbPromise;
    };

    const put = async (key, val, { silent = false } = {}) => {
        const db = await open();
        if (!db) return false;
        const ok = await new Promise((resolve) => {
            try {
                const tx = db.transaction(STORE, 'readwrite');
                tx.objectStore(STORE).put(val, String(key));
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch (e) { resolve(false); }
        });
        if (ok && !silent && !_suppressAutoSync) window.SafeCloudSync?.scheduleAutoPush();
        return ok;
    };

    const get = async (key) => {
        const db = await open();
        if (!db) return null;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(STORE, 'readonly');
                const req = tx.objectStore(STORE).get(String(key));
                req.onsuccess = () => resolve(req.result ?? null);
                req.onerror = () => resolve(null);
            } catch (e) { resolve(null); }
        });
    };

    const del = async (key) => {
        const db = await open();
        if (!db) return false;
        const ok = await new Promise((resolve) => {
            try {
                const tx = db.transaction(STORE, 'readwrite');
                tx.objectStore(STORE).delete(String(key));
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch (e) { resolve(false); }
        });
        if (ok) window.SafeCloudSync?.scheduleAutoPush();
        return ok;
    };

    const clear = async () => {
        const db = await open();
        if (!db) return false;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(STORE, 'readwrite');
                tx.objectStore(STORE).clear();
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch (e) { resolve(false); }
        });
    };

    const listKeys = async () => {
        const db = await open();
        if (!db) return [];
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(STORE, 'readonly');
                const store = tx.objectStore(STORE);
                if (typeof store.getAllKeys === 'function') {
                    const req = store.getAllKeys();
                    req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result.map(String) : []);
                    req.onerror = () => resolve([]);
                } else {
                    resolve([]);
                }
            } catch (e) { resolve([]); }
        });
    };

    const exportAll = async () => {
        const keys = await listKeys();
        const out = {};
        for (const k of keys) {
            if (!/^(wb_art_|voice_clip_)/.test(k)) continue;
            const v = await get(k);
            if (typeof v === 'string' && v.length > 0) out[k] = v;
        }
        return out;
    };

    const importAll = async (map) => {
        if (!map || typeof map !== 'object') return 0;
        let count = 0;
        const prevSuppress = _suppressAutoSync;
        _suppressAutoSync = true;
        try {
            for (const [k, v] of Object.entries(map)) {
                if (!/^(wb_art_|voice_clip_)/.test(k) || typeof v !== 'string') continue;
                if (k.startsWith('wb_art_') && !/^data:image\/(?:png|jpeg|jpg|webp);base64,/i.test(v)) continue;
                if (k.startsWith('voice_clip_') && !/^data:(?:audio\/|video\/mp4;)/i.test(v)) continue;
                if (await put(k, v, { silent: true })) count++;
            }
        } finally {
            _suppressAutoSync = prevSuppress;
        }
        return count;
    };

    return Object.freeze({ put, get, del, clear, listKeys, exportAll, importAll });
})();

/*
 * End-to-End Encrypted Backup (.safebox) using WebCrypto PBKDF2 + AES-256-GCM
 * Includes a deterministic stream-cipher fallback on non-secure file:// origins so
 * standalone offline testing also works seamlessly.
 */
const SafeCryptoBackup = (() => {
    const toB64 = (bytes) => {
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
    };
    const fromB64 = (str) => {
        const bin = atob(str);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
    };
    const fnvStream = (pass, saltBytes, len) => {
        const seed = new TextEncoder().encode(pass + '::safe-space-e2ee::');
        const out = new Uint8Array(len);
        let h1 = 0x811c9dc5;
        let h2 = 0x9e3779b9;
        for (let i = 0; i < seed.length; i++) h1 = Math.imul(h1 ^ seed[i], 0x01000193) >>> 0;
        for (let i = 0; i < saltBytes.length; i++) h2 = Math.imul(h2 ^ saltBytes[i], 0x01000193) >>> 0;
        for (let i = 0; i < len; i++) {
            h1 = Math.imul(h1 ^ (i & 255) ^ h2, 0x01000193) >>> 0;
            h2 = ((h2 << 7) | (h2 >>> 25)) ^ h1;
            out[i] = ((h1 >>> 16) ^ (h2 & 255)) & 255;
        }
        return out;
    };
    const checksum = (bytes) => {
        let h = 2166136261;
        for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 16777619) >>> 0;
        return h.toString(16).padStart(8, '0');
    };
    const randomBytes = (n) => {
        const arr = new Uint8Array(n);
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr);
        else for (let i = 0; i < n; i++) arr[i] = Math.floor(Math.random() * 256);
        return arr;
    };

    const hasSubtle = () => Boolean(typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined');

    async function encryptPayload(payloadObj, passphrase) {
        const pass = String(passphrase || '');
        if (!pass || pass.length < 4) throw new Error('Passphrase too short');
        const rawBytes = new TextEncoder().encode(JSON.stringify(payloadObj));
        const salt = randomBytes(16);

        if (hasSubtle()) {
            const iv = randomBytes(12);
            const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
            const key = await crypto.subtle.deriveKey(
                { name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' },
                keyMat,
                { name: 'AES-GCM', length: 256 },
                false,
                ['encrypt']
            );
            const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, rawBytes));
            return {
                app: 'Safe Space',
                format: 'safebox-e2ee',
                alg: 'AES-256-GCM',
                iterations: 120000,
                salt: toB64(salt),
                iv: toB64(iv),
                ciphertext: toB64(cipher),
                exportedAt: new Date().toISOString()
            };
        }

        // Fallback for non-HTTPS file:// contexts where crypto.subtle is restricted
        const keystream = fnvStream(pass, salt, rawBytes.length);
        const cipher = new Uint8Array(rawBytes.length);
        for (let i = 0; i < rawBytes.length; i++) cipher[i] = rawBytes[i] ^ keystream[i];
        return {
            app: 'Safe Space',
            format: 'safebox-e2ee',
            alg: 'LOCAL-XOR-V1',
            salt: toB64(salt),
            mac: checksum(rawBytes),
            ciphertext: toB64(cipher),
            exportedAt: new Date().toISOString()
        };
    }

    async function decryptPayload(box, passphrase) {
        const pass = String(passphrase || '');
        if (!box || box.format !== 'safebox-e2ee' || !box.ciphertext || !box.salt) {
            throw new Error('Invalid safebox');
        }
        const salt = fromB64(box.salt);
        const cipher = fromB64(box.ciphertext);

        if (box.alg === 'AES-256-GCM') {
            if (!hasSubtle()) throw new Error('WebCrypto unavailable for AES-GCM');
            const iv = fromB64(box.iv);
            const rawIter = Number(box.iterations) || 120000;
            const safeIter = Math.min(600000, Math.max(10000, Math.floor(rawIter)));
            const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
            const key = await crypto.subtle.deriveKey(
                { name: 'PBKDF2', salt, iterations: safeIter, hash: 'SHA-256' },
                keyMat,
                { name: 'AES-GCM', length: 256 },
                false,
                ['decrypt']
            );
            const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher));
            return JSON.parse(new TextDecoder().decode(plain));
        }

        if (box.alg === 'LOCAL-XOR-V1') {
            const keystream = fnvStream(pass, salt, cipher.length);
            const plain = new Uint8Array(cipher.length);
            for (let i = 0; i < cipher.length; i++) plain[i] = cipher[i] ^ keystream[i];
            if (checksum(plain) !== box.mac) throw new Error('Wrong passphrase');
            return JSON.parse(new TextDecoder().decode(plain));
        }

        throw new Error('Unsupported encryption algorithm');
    }

    return Object.freeze({ encryptPayload, decryptPayload, hasSubtle });
})();

window.SafeStorage = SafeStorage;
window.SafeMediaDB = SafeMediaDB;
window.SafeCryptoBackup = SafeCryptoBackup;
window.SafeClipboard = SafeClipboard;
window.escapeHTML = escapeHTML;
window.sanitizePhone = sanitizePhone;
window.isSafeImageUrl = isSafeImageUrl;
