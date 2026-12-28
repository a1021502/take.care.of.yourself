/*
 * Safe Space - Zero-Knowledge E2EE Cloud Sync Engine (v4.1)
 * - Encrypts the full Safe Space vault locally with WebCrypto PBKDF2 + AES-256-GCM BEFORE network transit.
 * - Server only ever receives opaque ciphertext (.safebox envelope) + vaultId + updatedAt timestamp.
 * - Works with the bundled self-hostable Cloudflare Worker (server/e2ee-sync-worker.js) or any compatible HTTPS endpoint.
 */

window.SafeCloudSync = (() => {
    const CFG_KEY = 'safeSpaceCloudSyncCfgV1';
    const L = (zh, en) => (window.SafeUI ? window.SafeUI.L(zh, en) : zh);
    const ico = (name, size = 15) => (window.SafeUI ? window.SafeUI.ico(name, size) : '');

    let sessionPassphrase = '';
    let autoPushTimer = null;

    const loadConfig = () => {
        const raw = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON(CFG_KEY, null) : null;
        return {
            enabled: Boolean(raw && raw.enabled),
            endpoint: String((raw && raw.endpoint) || '').trim(),
            vaultId: String((raw && raw.vaultId) || '').trim(),
            authToken: String((raw && raw.authToken) || '').trim(),
            autoSync: Boolean(raw && raw.autoSync),
            includeMedia: Boolean(raw && raw.includeMedia),
            lastSyncedAt: Number((raw && raw.lastSyncedAt) || 0),
            lastStatus: String((raw && raw.lastStatus) || '')
        };
    };

    const saveConfig = (patch) => {
        const next = { ...loadConfig(), ...patch };
        if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON(CFG_KEY, next);
        return next;
    };

    const generateVaultId = () => {
        const rand = (n) => {
            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
            let out = '';
            const arr = new Uint8Array(n);
            if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr);
            else for (let i = 0; i < n; i++) arr[i] = Math.floor(Math.random() * 256);
            for (let i = 0; i < n; i++) out += chars[arr[i] % chars.length];
            return out;
        };
        return `SSV-${rand(4)}-${rand(4)}-${rand(4)}`;
    };

    const normalizeEndpoint = (ep) => {
        const trimmed = String(ep || '').trim().replace(/\/+$/, '');
        if (!trimmed) return '';
        if (!/^https:\/\/[a-zA-Z0-9.-]+/.test(trimmed) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(trimmed)) {
            return '';
        }
        return trimmed;
    };

    const deriveVaultKey = async (vaultId, pass) => {
        if (typeof crypto === 'undefined' || !crypto.subtle || typeof TextEncoder === 'undefined') return '';
        try {
            const enc = new TextEncoder();
            const baseKey = await crypto.subtle.importKey('raw', enc.encode(String(pass)), 'PBKDF2', false, ['deriveBits']);
            // Domain-separated 120,000-iteration PBKDF2-SHA256 auth key (independent from encryption key salt, eliminating single-SHA256 oracle)
            const salt = enc.encode(`safe-space-auth-v2::${String(vaultId)}`);
            const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, baseKey, 256);
            return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {
            return '';
        }
    };

    const inspectRemote = async (passphraseOverride = '') => {
        const cfg = loadConfig();
        const pass = String(passphraseOverride || sessionPassphrase || '').trim();
        const base = normalizeEndpoint(cfg.endpoint);
        if (!base) return { ok: false, error: L('請先填入有效的 HTTPS 同步伺服器網址。', 'Please enter a valid HTTPS sync server URL first.') };
        if (!cfg.vaultId || cfg.vaultId.length < 6) return { ok: false, error: L('請輸入同步保險箱 ID。', 'Enter your Sync Vault ID.') };
        if (pass.length < 4) return { ok: false, error: L('請輸入解密密碼。', 'Enter your decryption passphrase.') };
        if (!window.SafeCryptoBackup) return { ok: false, error: L('加密模組未就緒。', 'Crypto module unavailable.') };

        try {
            const headers = {};
            if (cfg.authToken) headers['Authorization'] = `Bearer ${cfg.authToken}`;
            const vaultKey = await deriveVaultKey(cfg.vaultId, pass);
            if (vaultKey) headers['X-Vault-Key'] = vaultKey;
            const res = await fetch(`${base}/vault/${encodeURIComponent(cfg.vaultId)}`, { method: 'GET', headers });
            if (res.status === 404) return { ok: false, error: L('雲端尚無此保險箱紀錄，請先在主裝置上傳一次。', 'No vault found for this ID yet—upload from your primary device first.') };
            if (res.status === 403) return { ok: false, error: L('存取金鑰驗證失敗，請確認密碼與保險箱 ID 是否正確。', 'Vault key rejected—verify your passphrase and Vault ID.') };
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const envelope = await res.json();
            const box = envelope && envelope.box ? envelope.box : envelope;
            if (!box || box.format !== 'safebox-e2ee' || box.alg !== 'AES-256-GCM') {
                return { ok: false, error: L('雲端封包加密格式不符（僅接受 AES-256-GCM），已拒絕還原以維護安全。', 'Rejected cloud payload: only AES-256-GCM safebox-e2ee envelopes are accepted.') };
            }
            const payload = await window.SafeCryptoBackup.decryptPayload(box, pass);
            return {
                ok: true,
                envelope,
                payload,
                updatedAt: Number(envelope && envelope.updatedAt) || 0,
                keyCount: Number(payload && payload.keyCount) || Object.keys((payload && payload.entries) || {}).length,
                mediaCount: Number(payload && payload.mediaCount) || Object.keys((payload && payload.media) || {}).length
            };
        } catch (err) {
            return { ok: false, error: L('下載或解密失敗（請確認密碼、保險箱 ID 與伺服器連線）。', 'Download or decryption failed—check passphrase, Vault ID, and server URL.') };
        }
    };

    const deleteVault = async (passphraseOverride = '') => {
        const cfg = loadConfig();
        const pass = String(passphraseOverride || sessionPassphrase || '').trim();
        const base = normalizeEndpoint(cfg.endpoint);
        if (!base) return { ok: false, error: L('請先填入有效的 HTTPS 同步伺服器網址。', 'Please enter a valid HTTPS sync server URL first.') };
        if (!cfg.vaultId || cfg.vaultId.length < 6) return { ok: false, error: L('請輸入同步保險箱 ID。', 'Enter your Sync Vault ID.') };
        if (pass.length < 4) return { ok: false, error: L('刪除雲端保險箱需輸入原加密密碼驗證身分。', 'Enter your current passphrase to verify vault deletion.') };
        try {
            const headers = {};
            if (cfg.authToken) headers['Authorization'] = `Bearer ${cfg.authToken}`;
            const vaultKey = await deriveVaultKey(cfg.vaultId, pass);
            if (vaultKey) headers['X-Vault-Key'] = vaultKey;
            const res = await fetch(`${base}/vault/${encodeURIComponent(cfg.vaultId)}`, { method: 'DELETE', headers });
            if (res.status === 403) return { ok: false, error: L('密碼驗證失敗，無法刪除雲端保險箱。', 'Passphrase verification failed; vault not deleted.') };
            if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
            saveConfig({ lastSyncedAt: 0, lastStatus: 'deleted' });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: L(`雲端刪除失敗（${err.message || '網路異常'}）。`, `Cloud delete failed (${err.message || 'network error'}).`) };
        }
    };

    const rotatePassphrase = async (oldPass, newPass) => {
        const cfg = loadConfig();
        const curPass = String(oldPass || sessionPassphrase || '').trim();
        const nextPass = String(newPass || '').trim();
        const base = normalizeEndpoint(cfg.endpoint);
        if (!base || !cfg.vaultId || cfg.vaultId.length < 6) return { ok: false, error: L('請先完成伺服器網址與保險箱 ID 設定。', 'Set a valid server URL and Vault ID first.') };
        if (curPass.length < 4 || nextPass.length < 4) return { ok: false, error: L('舊密碼與新密碼皆需至少 4 字元。', 'Both current and new passphrases must be 4+ characters.') };
        if (!window.SafeCryptoBackup || (typeof window.SafeCryptoBackup.hasSubtle === 'function' && !window.SafeCryptoBackup.hasSubtle())) {
            return { ok: false, error: L('需要 HTTPS WebCrypto 環境才能更換雲端密碼。', 'HTTPS WebCrypto is required to rotate cloud passphrases.') };
        }
        try {
            const payload = await SafeStorage.exportSafeSpaceBackupFull({ includeMedia: cfg.includeMedia });
            const box = await window.SafeCryptoBackup.encryptPayload(payload, nextPass);
            const oldKey = await deriveVaultKey(cfg.vaultId, curPass);
            const newKey = await deriveVaultKey(cfg.vaultId, nextPass);
            const headers = { 'Content-Type': 'application/json', 'X-Vault-Key': oldKey, 'X-New-Vault-Key': newKey };
            if (cfg.authToken) headers['Authorization'] = `Bearer ${cfg.authToken}`;
            const now = Date.now();
            const res = await fetch(`${base}/vault/${encodeURIComponent(cfg.vaultId)}`, {
                method: 'PUT',
                headers,
                body: JSON.stringify({ schema: 1, vaultId: cfg.vaultId, updatedAt: now, expectedUpdatedAt: 0, force: true, alg: box.alg, box })
            });
            if (res.status === 403) return { ok: false, error: L('目前密碼驗證失敗，請確認舊密碼正確。', 'Current passphrase rejected by server.') };
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            let srvData = {};
            try { srvData = await res.json(); } catch (e) {}
            sessionPassphrase = nextPass;
            const canonicalTs = Number(srvData.updatedAt) || now;
            saveConfig({ lastSyncedAt: canonicalTs, lastStatus: 'rotated' });
            return { ok: true, updatedAt: canonicalTs };
        } catch (err) {
            return { ok: false, error: L(`更換密碼失敗（${err.message || '網路異常'}）。`, `Passphrase rotation failed (${err.message || 'network error'}).`) };
        }
    };

    const pushNow = async (passphraseOverride = '', { force = false } = {}) => {
        const cfg = loadConfig();
        const pass = String(passphraseOverride || sessionPassphrase || '').trim();
        const base = normalizeEndpoint(cfg.endpoint);
        if (!base) return { ok: false, error: L('請先填入有效的 HTTPS 同步伺服器網址。', 'Please enter a valid HTTPS sync server URL first.') };
        if (!cfg.vaultId || cfg.vaultId.length < 6) return { ok: false, error: L('請先設定或產生同步保險箱 ID。', 'Please set or generate a Sync Vault ID.') };
        if (pass.length < 4) return { ok: false, error: L('請輸入至少 4 字元的本機端對端加密密碼。', 'Enter a local encryption passphrase (4+ chars).') };
        if (!window.SafeCryptoBackup) return { ok: false, error: L('加密模組未就緒。', 'Crypto module unavailable.') };
        if (typeof window.SafeCryptoBackup.hasSubtle === 'function' && !window.SafeCryptoBackup.hasSubtle()) {
            return { ok: false, error: L('雲端同步僅允許在 HTTPS 安全環境以 AES-256-GCM 執行（不支援 file:// 降級加密上傳）。', 'Cloud sync requires HTTPS WebCrypto AES-256-GCM and will not upload downgraded ciphertexts.') };
        }

        try {
            sessionPassphrase = pass;
            const payload = await SafeStorage.exportSafeSpaceBackupFull({ includeMedia: cfg.includeMedia });
            const box = await window.SafeCryptoBackup.encryptPayload(payload, pass);
            if (box.alg !== 'AES-256-GCM') {
                return { ok: false, error: L('僅支援 AES-256-GCM 密文上傳。', 'Only AES-256-GCM encrypted vaults may be uploaded.') };
            }
            const headers = { 'Content-Type': 'application/json' };
            if (cfg.authToken) headers['Authorization'] = `Bearer ${cfg.authToken}`;
            const vaultKey = await deriveVaultKey(cfg.vaultId, pass);
            if (vaultKey) headers['X-Vault-Key'] = vaultKey;
            const now = Date.now();
            const res = await fetch(`${base}/vault/${encodeURIComponent(cfg.vaultId)}`, {
                method: 'PUT',
                headers,
                body: JSON.stringify({
                    schema: 1,
                    vaultId: cfg.vaultId,
                    updatedAt: now,
                    expectedUpdatedAt: force ? 0 : (cfg.lastSyncedAt || 0),
                    force: Boolean(force),
                    alg: box.alg,
                    box
                })
            });
            if (res.status === 409) {
                let conflictInfo = {};
                try { conflictInfo = await res.json(); } catch (e) {}
                saveConfig({ lastStatus: 'push-conflict' });
                return {
                    ok: false,
                    conflict: true,
                    serverUpdatedAt: Number(conflictInfo.serverUpdatedAt) || 0,
                    error: L('偵測到雲端有另一台裝置較新的加密紀錄，為避免覆蓋已暫停上傳。', 'Cloud vault has newer data from another device—upload paused to prevent overwrite.')
                };
            }
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            let srvData = {};
            try { srvData = await res.json(); } catch (e) {}
            const canonicalTs = Number(srvData.updatedAt) || now;
            saveConfig({ lastSyncedAt: canonicalTs, lastStatus: `push-ok:${payload.keyCount}` });
            return { ok: true, keyCount: payload.keyCount, mediaCount: payload.mediaCount || 0, alg: box.alg, updatedAt: canonicalTs };
        } catch (err) {
            saveConfig({ lastStatus: 'push-err' });
            return { ok: false, error: L(`上傳失敗（${err.message || '網路異常'}），本機資料完好無損。`, `Upload failed (${err.message || 'network error'}); local data is untouched.`) };
        }
    };

    const pullNow = async (passphraseOverride = '') => {
        const cfg = loadConfig();
        const pass = String(passphraseOverride || sessionPassphrase || '').trim();
        const base = normalizeEndpoint(cfg.endpoint);
        if (!base) return { ok: false, error: L('請先填入有效的 HTTPS 同步伺服器網址。', 'Please enter a valid HTTPS sync server URL first.') };
        if (!cfg.vaultId || cfg.vaultId.length < 6) return { ok: false, error: L('請輸入同步保險箱 ID。', 'Enter your Sync Vault ID.') };
        if (pass.length < 4) return { ok: false, error: L('請輸入解密密碼。', 'Enter your decryption passphrase.') };
        if (!window.SafeCryptoBackup) return { ok: false, error: L('加密模組未就緒。', 'Crypto module unavailable.') };

        try {
            sessionPassphrase = pass;
            const headers = {};
            if (cfg.authToken) headers['Authorization'] = `Bearer ${cfg.authToken}`;
            const vaultKey = await deriveVaultKey(cfg.vaultId, pass);
            if (vaultKey) headers['X-Vault-Key'] = vaultKey;
            const res = await fetch(`${base}/vault/${encodeURIComponent(cfg.vaultId)}`, { method: 'GET', headers });
            if (res.status === 404) return { ok: false, error: L('雲端尚無此保險箱紀錄，請先在主裝置上傳一次。', 'No vault found for this ID yet—upload from your primary device first.') };
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const envelope = await res.json();
            const box = envelope && envelope.box ? envelope.box : envelope;
            if (!box || box.format !== 'safebox-e2ee' || box.alg !== 'AES-256-GCM') {
                return { ok: false, error: L('雲端封包加密格式不符（僅接受 AES-256-GCM），已拒絕還原以維護安全。', 'Rejected cloud payload: only AES-256-GCM safebox-e2ee envelopes are accepted.') };
            }
            const payload = await window.SafeCryptoBackup.decryptPayload(box, pass);
            const restored = await SafeStorage.importSafeSpaceBackupFull(payload, { preserveDeviceSecurity: true });
            if (!restored.ok) return { ok: false, error: restored.error || L('雲端資料無法寫入本機。', 'Could not apply cloud backup.') };
            const canonicalTs = Number(envelope && envelope.updatedAt) || Date.now();
            saveConfig({
                enabled: cfg.enabled,
                endpoint: cfg.endpoint,
                vaultId: cfg.vaultId,
                authToken: cfg.authToken,
                autoSync: cfg.autoSync,
                includeMedia: cfg.includeMedia,
                lastSyncedAt: canonicalTs,
                lastStatus: `pull-ok:${restored.restoredCount}`
            });
            return { ok: true, restoredCount: restored.restoredCount, mediaRestored: restored.mediaRestored || 0 };
        } catch (err) {
            saveConfig({ lastStatus: 'pull-err' });
            return { ok: false, error: L('下載或解密失敗（請確認密碼、保險箱 ID 與伺服器連線）。', 'Download or decryption failed—check passphrase, Vault ID, and server URL.') };
        }
    };

    const scheduleAutoPush = () => {
        const cfg = loadConfig();
        if (!cfg.enabled || !cfg.autoSync || !sessionPassphrase || !normalizeEndpoint(cfg.endpoint)) return;
        clearTimeout(autoPushTimer);
        autoPushTimer = setTimeout(async () => {
            const res = await pushNow();
            if (res && !res.ok && res.conflict) {
                saveConfig({ lastStatus: 'push-conflict' });
            }
        }, 15000);
    };

    const openSyncModal = () => {
        if (typeof document === 'undefined' || !document.body) return;
        const existing = document.getElementById('safe-sync-modal');
        if (existing) existing.remove();
        const cfg = loadConfig();
        if (!cfg.vaultId) cfg.vaultId = generateVaultId();

        const isEn = Boolean(window.SafeI18n && window.SafeI18n.isEn());
        const lastTxt = cfg.lastSyncedAt
            ? new Date(cfg.lastSyncedAt).toLocaleString(isEn ? 'en-US' : 'zh-TW')
            : L('尚未執行雲端同步', 'Never synced yet');

        const ov = document.createElement('div');
        ov.id = 'safe-sync-modal';
        ov.className = 'safe-hub-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', L('零知識端對端雲端同步', 'Zero-Knowledge E2EE Cloud Sync'));
        const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));

        ov.innerHTML = `
            <div class="safe-hub-card" style="max-width:460px;">
                <div class="safe-hub-head">
                    <div style="display:flex;align-items:center;gap:8px;">
                        ${ico('globe', 18)}
                        <strong>${L('零知識加密雲端同步 (E2EE)', 'Zero-Knowledge E2EE Cloud Sync')}</strong>
                    </div>
                    <button type="button" class="safe-hub-close" id="ssy-close" aria-label="${L('關閉', 'Close')}">${ico('close', 16)}</button>
                </div>
                <div class="safe-hub-body" style="gap:11px;">
                    <div class="sh-section" style="font-size:0.8rem;line-height:1.65;color:var(--text-sub);">
                        ${L(
                            '所有資料先在你的裝置以 PBKDF2 + AES-256-GCM 加密為密文才傳送，伺服器永遠看不見任何日記或情緒內容。支援自行部署專案內的 Cloudflare Worker（server/e2ee-sync-worker.js）。',
                            'Everything is encrypted on-device with PBKDF2 + AES-256-GCM before upload. The server only stores opaque ciphertext and can never read your journals. Self-hostable via server/e2ee-sync-worker.js.'
                        )}
                    </div>
                    <label style="font-size:0.78rem;font-weight:800;">${L('同步端點網址（HTTPS）', 'Sync Server Endpoint (HTTPS)')}
                        <input type="url" id="ssy-endpoint" class="sh-input" style="margin-top:4px;" value="${esc(cfg.endpoint)}" placeholder="https://your-sync-worker.workers.dev">
                    </label>
                    <label style="font-size:0.78rem;font-weight:800;">${L('專屬同步保險箱 ID（跨裝置請填同一組）', 'Vault ID (use same ID across devices)')}
                        <div style="display:flex;gap:6px;margin-top:4px;">
                            <input type="text" id="ssy-vault" class="sh-input" value="${esc(cfg.vaultId)}" style="flex:1;">
                            <button type="button" class="sh-act-btn" id="ssy-gen" aria-label="${L('重新產生隨機保險箱 ID', 'Generate random Vault ID')}" title="${L('重新產生隨機保險箱 ID', 'Generate random Vault ID')}">${ico('refresh', 14)}</button>
                        </div>
                    </label>
                    <label style="font-size:0.78rem;font-weight:800;">${L('伺服器存取權杖（選填，對應 SYNC_TOKEN）', 'Server Access Token (optional)')}
                        <input type="password" id="ssy-token" class="sh-input" style="margin-top:4px;" value="${esc(cfg.authToken)}" placeholder="${L('若自架 Worker 未設密鑰可留空', 'Optional Bearer token')}">
                    </label>
                    <label style="font-size:0.78rem;font-weight:800;">${L('本機端對端加密密碼（不會上傳至雲端）', 'Local E2EE Passphrase (never leaves device)')}
                        <input type="password" id="ssy-pass" class="sh-input" style="margin-top:4px;" value="${esc(sessionPassphrase)}" placeholder="${L('輸入 4 字以上專屬加密密碼', 'Enter 4+ char encryption passphrase')}">
                    </label>
                    <div class="sh-check-row">
                        <label class="sh-chk-pill"><input type="checkbox" id="ssy-auto" ${cfg.autoSync ? 'checked' : ''}><span>${L('本次開啟期間自動背景加密同步', 'Auto background push this session')}</span></label>
                        <label class="sh-chk-pill"><input type="checkbox" id="ssy-media" ${cfg.includeMedia ? 'checked' : ''}><span>${L('含塗鴉原圖與自訂語音', 'Include artwork & voice clips')}</span></label>
                    </div>
                    <div style="font-size:0.74rem;color:var(--text-sub);">${L('上次同步：', 'Last synced: ')}<strong id="ssy-last">${esc(lastTxt)}</strong></div>
                    <div id="ssy-msg" role="status" aria-live="polite" style="font-size:0.8rem;font-weight:700;color:var(--primary-dark);min-height:1.3em;"></div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="sh-act-btn primary" id="ssy-push" style="flex:1;justify-content:center;">${ico('send', 14)} <span>${L('加密上傳至雲端', 'Encrypt & Push')}</span></button>
                        <button type="button" class="sh-act-btn" id="ssy-pull" style="flex:1;justify-content:center;">${ico('download', 14)} <span>${L('從雲端解密還原', 'Pull & Decrypt')}</span></button>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:4px;border-top:1px dashed var(--border-color);">
                        <button type="button" class="sh-act-btn" id="ssy-rotate" style="flex:1;justify-content:center;font-size:0.74rem;">${ico('lock', 13)} <span>${L('更換加密密碼', 'Rotate Passphrase')}</span></button>
                        <button type="button" class="sh-act-btn" id="ssy-delete" style="flex:1;justify-content:center;font-size:0.74rem;color:var(--accent-warm);border-color:rgba(169,71,53,0.35);">${ico('trash', 13)} <span>${L('刪除雲端保險箱', 'Delete Cloud Vault')}</span></button>
                    </div>
                    <div id="ssy-rotate-panel" style="display:none;flex-direction:column;gap:8px;padding:10px 12px;border-radius:14px;background:var(--bg-color);border:1.4px solid var(--border-color);">
                        <label style="font-size:0.76rem;font-weight:800;">${L('輸入新的本機端對端加密密碼（至少 4 字元）', 'Enter New Local E2EE Passphrase (4+ chars)')}
                            <input type="password" id="ssy-new-pass" class="sh-input" style="margin-top:4px;" placeholder="${L('請輸入新密碼', 'New passphrase')}">
                        </label>
                        <div style="display:flex;gap:8px;justify-content:flex-end;">
                            <button type="button" class="sh-act-btn" id="ssy-rotate-cancel" style="font-size:0.74rem;">${L('取消', 'Cancel')}</button>
                            <button type="button" class="sh-act-btn primary" id="ssy-rotate-confirm" style="font-size:0.74rem;">${ico('check', 13)} <span>${L('確認更換並重新加密', 'Confirm Rotation')}</span></button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const readForm = () => saveConfig({
            enabled: Boolean(ov.querySelector('#ssy-endpoint').value.trim()),
            endpoint: ov.querySelector('#ssy-endpoint').value.trim(),
            vaultId: ov.querySelector('#ssy-vault').value.trim(),
            authToken: ov.querySelector('#ssy-token').value.trim(),
            autoSync: Boolean(ov.querySelector('#ssy-auto').checked),
            includeMedia: Boolean(ov.querySelector('#ssy-media').checked)
        });
        const setMsg = (txt, err = false) => {
            const m = ov.querySelector('#ssy-msg');
            if (m) { m.textContent = txt; m.style.color = err ? 'var(--accent-warm)' : 'var(--primary-dark)'; }
        };

        let releaseTrap = null;
        const close = () => {
            readForm();
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (ov.parentNode) ov.remove();
        };
        ov._safeClose = close;
        ov.querySelector('#ssy-close').onclick = close;
        ov.onclick = (e) => { if (e.target === ov) close(); };
        ov.querySelector('#ssy-gen').onclick = () => {
            ov.querySelector('#ssy-vault').value = generateVaultId();
            readForm();
        };
        ov.querySelector('#ssy-push').onclick = async () => {
            readForm();
            const pass = ov.querySelector('#ssy-pass').value.trim();
            setMsg(L('正在本機 AES-256-GCM 加密並上傳…', 'Encrypting locally with AES-256-GCM…'));
            let r = await pushNow(pass);
            if (!r.ok && r.conflict && window.SafeUI) {
                const srvWhen = r.serverUpdatedAt ? new Date(r.serverUpdatedAt).toLocaleString(isEn ? 'en-US' : 'zh-TW') : '';
                const overwrite = await window.SafeUI.confirm({
                    title: L('雲端保險箱有較新紀錄', 'Newer Cloud Vault Detected'),
                    body: L(
                        `雲端於 ${srvWhen || '稍早'} 有來自其他裝置的新紀錄。建議先按「取消」並執行「從雲端解密還原」以免遺失紀錄；確定要以本機資料覆蓋雲端嗎？`,
                        `The cloud vault was updated more recently (${srvWhen || 'earlier'}). Cancel and Pull first to avoid losing entries, or confirm to overwrite cloud with this device.`
                    ),
                    confirmLabel: L('仍以本機覆蓋', 'Overwrite Cloud'),
                    cancelLabel: L('取消（先去下載）', 'Cancel'),
                    danger: true
                });
                if (overwrite) r = await pushNow(pass, { force: true });
            }
            if (r.ok) {
                setMsg(L(`上傳完成（${r.alg}，${r.keyCount} 項資料${r.mediaCount ? ` + ${r.mediaCount} 媒體` : ''}）！`, `Synced (${r.alg}, ${r.keyCount} items${r.mediaCount ? ` + ${r.mediaCount} media` : ''})!`));
                const lt = ov.querySelector('#ssy-last');
                if (lt) lt.textContent = new Date(r.updatedAt).toLocaleString(isEn ? 'en-US' : 'zh-TW');
            } else {
                setMsg(r.error, true);
            }
        };
        ov.querySelector('#ssy-pull').onclick = async () => {
            readForm();
            const pass = ov.querySelector('#ssy-pass').value.trim();
            setMsg(L('正在檢查雲端保險箱時間戳記並解密預覽…', 'Inspecting cloud vault metadata and decrypting…'));
            const preview = await inspectRemote(pass);
            if (!preview.ok) {
                setMsg(preview.error, true);
                return;
            }
            const curCfg = loadConfig();
            const cloudWhen = preview.updatedAt ? new Date(preview.updatedAt).toLocaleString(isEn ? 'en-US' : 'zh-TW') : L('未知時間', 'Unknown time');
            const localWhen = curCfg.lastSyncedAt ? new Date(curCfg.lastSyncedAt).toLocaleString(isEn ? 'en-US' : 'zh-TW') : L('尚未同步', 'Never synced');
            const ok = window.SafeUI ? await window.SafeUI.confirm({
                title: L('確認從雲端覆蓋本機資料？', 'Overwrite This Device with Cloud Vault?'),
                body: L(
                    `雲端快照時間：${cloudWhen}（共 ${preview.keyCount} 項資料${preview.mediaCount ? ` + ${preview.mediaCount} 筆媒體` : ''}）\n本機上次同步：${localWhen}\n\n確定後將以雲端內容覆蓋此裝置紀錄（本機 PIN 鎖仍會保留）。`,
                    `Cloud snapshot: ${cloudWhen} (${preview.keyCount} entries${preview.mediaCount ? ` + ${preview.mediaCount} media` : ''})\nThis device last synced: ${localWhen}\n\nConfirm to replace this device's data with the cloud vault (your device PIN lock stays intact).`
                ),
                confirmLabel: L('確認覆蓋還原', 'Confirm Restore'),
                cancelLabel: L('取消保留本機', 'Cancel'),
                danger: true
            }) : true;
            if (!ok) {
                setMsg(L('已取消雲端還原，本機資料完好無損。', 'Cloud restore cancelled; local data untouched.'));
                return;
            }
            sessionPassphrase = pass;
            const restored = await SafeStorage.importSafeSpaceBackupFull(preview.payload, { preserveDeviceSecurity: true });
            if (restored.ok) {
                saveConfig({
                    enabled: curCfg.enabled,
                    endpoint: curCfg.endpoint,
                    vaultId: curCfg.vaultId,
                    authToken: curCfg.authToken,
                    autoSync: curCfg.autoSync,
                    includeMedia: curCfg.includeMedia,
                    lastSyncedAt: preview.updatedAt || Date.now(),
                    lastStatus: `pull-ok:${restored.restoredCount}`
                });
                setMsg(L(`還原成功（${restored.restoredCount} 項資料），即將重新整理空間…`, `Restored ${restored.restoredCount} items! Reloading…`));
                setTimeout(() => location.reload(), 900);
            } else {
                setMsg(restored.error || L('雲端資料無法寫入本機。', 'Could not apply cloud backup.'), true);
            }
        };

        const rotatePanel = ov.querySelector('#ssy-rotate-panel');
        const newPassInp = ov.querySelector('#ssy-new-pass');
        ov.querySelector('#ssy-rotate').onclick = () => {
            readForm();
            const oldPass = ov.querySelector('#ssy-pass').value.trim();
            if (oldPass.length < 4) {
                setMsg(L('請先於上方密碼欄填入「目前的舊密碼」再點更換。', 'Enter your current passphrase above before rotating.'), true);
                return;
            }
            const show = rotatePanel.style.display === 'none';
            rotatePanel.style.display = show ? 'flex' : 'none';
            if (show) { newPassInp.value = ''; newPassInp.focus(); }
        };
        ov.querySelector('#ssy-rotate-cancel').onclick = () => {
            rotatePanel.style.display = 'none';
            newPassInp.value = '';
        };
        ov.querySelector('#ssy-rotate-confirm').onclick = async () => {
            readForm();
            const oldPass = ov.querySelector('#ssy-pass').value.trim();
            const newPass = newPassInp.value.trim();
            if (newPass.length < 4) {
                setMsg(L('新密碼需至少 4 字元。', 'New passphrase must be at least 4 characters.'), true);
                return;
            }
            setMsg(L('正在重新衍生金鑰並以新密碼加密上傳…', 'Deriving new PBKDF2 keys and re-encrypting vault…'));
            const r = await rotatePassphrase(oldPass, newPass);
            if (r.ok) {
                ov.querySelector('#ssy-pass').value = newPass;
                rotatePanel.style.display = 'none';
                newPassInp.value = '';
                const lt = ov.querySelector('#ssy-last');
                if (lt) lt.textContent = new Date(r.updatedAt).toLocaleString(isEn ? 'en-US' : 'zh-TW');
                setMsg(L('已成功更換雲端加密密碼並重新加密上傳！', 'Passphrase rotated and vault re-encrypted!'));
            } else {
                setMsg(r.error, true);
            }
        };

        ov.querySelector('#ssy-delete').onclick = async () => {
            readForm();
            const pass = ov.querySelector('#ssy-pass').value.trim();
            const ok = window.SafeUI ? await window.SafeUI.confirm({
                title: L('永久刪除雲端加密保險箱？', 'Permanently Delete Cloud Vault?'),
                body: L('此動作會刪除伺服器上的加密複本（本機資料不會受影響），確定執行嗎？', 'This permanently deletes the encrypted copy on the sync server (your local device data stays untouched). Proceed?'),
                confirmLabel: L('永久刪除雲端複本', 'Delete Cloud Vault'),
                cancelLabel: L('取消', 'Cancel'),
                danger: true
            }) : false;
            if (!ok) return;
            setMsg(L('正在驗證身分並刪除雲端保險箱…', 'Verifying key and deleting cloud vault…'));
            const r = await deleteVault(pass);
            if (r.ok) {
                const lt = ov.querySelector('#ssy-last');
                if (lt) lt.textContent = L('已刪除雲端複本', 'Cloud vault deleted');
                setMsg(L('雲端加密保險箱已清除，本機資料不受影響。', 'Cloud vault removed; local data remains safe.'));
            } else {
                setMsg(r.error, true);
            }
        };

        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov, close) : null;
    };

    return Object.freeze({
        loadConfig,
        saveConfig,
        generateVaultId,
        inspectRemote,
        pushNow,
        pullNow,
        deleteVault,
        rotatePassphrase,
        scheduleAutoPush,
        openSyncModal
    });
})();
