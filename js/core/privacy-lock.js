/*
 * Safe Space - Local Privacy PIN Lock & Mobile Biometric Unlock (v4.5.0)
 * - Uses WebCrypto PBKDF2-SHA256 salted hash (with deterministic fallback on file://)
 * - Supports Mobile Fingerprint & Face ID via Capacitor NativeBiometric OR WebAuthn Platform Authenticator (HTTPS/PWA)
 * - Ethical Crisis Bypass: always allows direct entry to Safety Net SOS without PIN
 */

window.SafePrivacyLock = (() => {
    const HASH_KEY = 'safeSpacePinHashV1';
    const SALT_KEY = 'safeSpacePinSaltV1';
    const AUTO_KEY = 'safeSpacePinAutoLock';
    const LOCKOUT_KEY = 'safeSpacePinLockoutV1';
    const BIO_ENABLED_KEY = 'safeSpacePinBioEnabled';
    const BIO_CRED_KEY = 'safeSpacePinBioCredV1';

    const L = (zh, en) => (window.SafeUI ? window.SafeUI.L(zh, en) : zh);
    const ico = (name, size = 16) => (window.SafeUI ? window.SafeUI.ico(name, size) : '');

    let unlockedThisSession = false;
    let sosOnlyLockMode = false;
    let hiddenAt = 0;

    const bioIconSvg = (size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.5 11.5a4.5 4.5 0 0 1 9 0v2.5c0 2.2-.8 4.2-2.2 5.5M10 11.8a2 2 0 0 1 4 0v2.2c0 1.4-.4 2.8-1.2 3.8M5 10.5A7 7 0 0 1 19 10.5v2.2c0 2.5-.6 4.7-1.8 6.3M12 12v3.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M5.5 15.5c.3 1.4.8 2.6 1.6 3.6" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/></svg>`;

    const loadLockout = () => {
        const raw = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON(LOCKOUT_KEY, null) : null;
        return {
            failed: Number(raw && raw.failed) || 0,
            strikes: Number(raw && raw.strikes) || 0,
            until: Number(raw && raw.until) || 0
        };
    };
    const saveLockout = (st) => {
        if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON(LOCKOUT_KEY, st);
    };
    const clearLockout = () => {
        if (typeof SafeStorage !== 'undefined') SafeStorage.remove(LOCKOUT_KEY);
    };

    const bytesToB64Url = (buf) => {
        const bytes = new Uint8Array(buf);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    };
    const b64UrlToBytes = (str) => {
        const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
        const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
        const bin = atob(b64);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
    };
    const randomBytes = (len = 32) => {
        const arr = new Uint8Array(len);
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr);
        else for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 256);
        return arr;
    };

    const getOrMakeSalt = () => {
        if (typeof SafeStorage === 'undefined') return 'ss-salt';
        let s = SafeStorage.getText(SALT_KEY, '');
        if (!s) {
            if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
                const buf = new Uint8Array(16);
                crypto.getRandomValues(buf);
                s = 'ss-' + Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
            } else {
                s = `ss-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
            }
            SafeStorage.setText(SALT_KEY, s);
        }
        return s;
    };

    const fallbackHash = (input) => {
        let h1 = 0xdeadbeef ^ input.length;
        let h2 = 0x41c6ce57 ^ input.length;
        for (let i = 0; i < input.length; i++) {
            const ch = input.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return 'fb:' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    };

    const hashPinPbkdf2 = async (pin, saltStr) => {
        if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
            try {
                const enc = new TextEncoder();
                const keyMat = await crypto.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
                const bits = await crypto.subtle.deriveBits(
                    { name: 'PBKDF2', salt: enc.encode(saltStr), iterations: 60000, hash: 'SHA-256' },
                    keyMat,
                    256
                );
                return 'pbkdf2:' + Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
            } catch (e) {}
        }
        return null;
    };

    const hashPinSha = async (salted) => {
        if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
            try {
                const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salted));
                return 'sha:' + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
            } catch (e) {}
        }
        return null;
    };

    const hashPin = async (pin) => {
        const saltStr = getOrMakeSalt();
        const salted = `${saltStr}::${String(pin)}`;
        const pb = await hashPinPbkdf2(pin, saltStr);
        if (pb) return pb;
        const sh = await hashPinSha(salted);
        if (sh) return sh;
        return fallbackHash(salted);
    };

    const hasPin = () => Boolean(typeof SafeStorage !== 'undefined' && SafeStorage.getText(HASH_KEY, ''));
    const isAutoLock = () => Boolean(typeof SafeStorage !== 'undefined' && SafeStorage.getJSON(AUTO_KEY, true));
    const isLocked = () => Boolean(hasPin() && (!unlockedThisSession || sosOnlyLockMode));
    const isSosOnlyLocked = () => Boolean(hasPin() && sosOnlyLockMode);
    const isBiometricEnabled = () => Boolean(typeof SafeStorage !== 'undefined' && SafeStorage.getJSON(BIO_ENABLED_KEY, false));

    // Detect Capacitor NativeBiometric OR WebAuthn Platform Authenticator (iOS Face ID/Touch ID, Android Fingerprint/Face)
    const detectBiometricSupport = async () => {
        if (window.SafeNative && typeof window.SafeNative.canUseBiometric === 'function') {
            try {
                const nativeOk = await window.SafeNative.canUseBiometric();
                if (nativeOk) return { supported: true, mode: 'native' };
            } catch (e) {}
        }
        try {
            const proto = typeof location !== 'undefined' ? location.protocol : '';
            if (proto === 'file:') return { supported: false, mode: 'none', reason: 'file' };
            const secure = typeof window !== 'undefined' && (window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
            if (secure && typeof window.PublicKeyCredential === 'function' && navigator && navigator.credentials && typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
                const avail = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
                if (avail) return { supported: true, mode: 'webauthn' };
            }
        } catch (e) {}
        return { supported: false, mode: 'none', reason: 'unsupported' };
    };

    const disableBiometric = () => {
        if (typeof SafeStorage !== 'undefined') {
            SafeStorage.remove(BIO_ENABLED_KEY);
            SafeStorage.remove(BIO_CRED_KEY);
        }
    };

    const enrollBiometric = async () => {
        const cap = await detectBiometricSupport();
        if (!cap.supported) {
            return {
                ok: false,
                error: cap.reason === 'file'
                    ? L('離線檔案模式（file://）受瀏覽器安全限制無法呼叫指紋／臉部感測器，請透過 HTTPS 網址（如 GitHub Pages）開啟使用。', 'Biometrics require HTTPS (e.g. GitHub Pages) and are blocked by browsers on file://.')
                    : L('此裝置或瀏覽器目前未偵測到可用的指紋或臉部辨識器。', 'No fingerprint or Face ID sensor detected on this device/browser.')
            };
        }
        if (cap.mode === 'native') {
            const ok = await window.SafeNative.verifyBiometric(L('驗證指紋或臉部以啟用快速解鎖', 'Verify biometrics to enable quick unlock'));
            if (!ok) return { ok: false, error: L('生物辨識驗證未完成或已取消。', 'Biometric verification cancelled.') };
            SafeStorage.setJSON(BIO_ENABLED_KEY, true);
            return { ok: true, mode: 'native' };
        }
        try {
            const rpId = (typeof location !== 'undefined' && location.hostname && location.hostname !== '') ? location.hostname : undefined;
            const cred = await navigator.credentials.create({
                publicKey: {
                    challenge: randomBytes(32),
                    rp: rpId ? { name: 'Safe Space 平安空間', id: rpId } : { name: 'Safe Space 平安空間' },
                    user: {
                        id: randomBytes(16),
                        name: 'safe-space-owner',
                        displayName: L('平安空間主人', 'Safe Space Owner')
                    },
                    pubKeyCredParams: [
                        { type: 'public-key', alg: -7 },
                        { type: 'public-key', alg: -257 }
                    ],
                    authenticatorSelection: {
                        authenticatorAttachment: 'platform',
                        userVerification: 'required',
                        residentKey: 'preferred'
                    },
                    timeout: 60000,
                    attestation: 'none'
                }
            });
            if (!cred || !cred.rawId) {
                return { ok: false, error: L('無法完成本機指紋／臉部註冊。', 'Could not register local biometric passkey.') };
            }
            SafeStorage.setText(BIO_CRED_KEY, bytesToB64Url(cred.rawId));
            SafeStorage.setJSON(BIO_ENABLED_KEY, true);
            return { ok: true, mode: 'webauthn' };
        } catch (err) {
            return {
                ok: false,
                error: err && err.name === 'NotAllowedError'
                    ? L('已取消指紋／臉部驗證，或裝置尚未設定螢幕鎖。', 'Biometric prompt cancelled or device screen lock not configured.')
                    : L('此瀏覽器暫時無法啟用生物辨識解鎖。', 'Unable to enable biometric unlock in this browser.')
            };
        }
    };

    const unlockWithBiometric = async () => {
        if (!isBiometricEnabled()) return false;
        const cap = await detectBiometricSupport();
        if (!cap.supported) return false;
        if (cap.mode === 'native') {
            return Boolean(await window.SafeNative.verifyBiometric());
        }
        const savedId = typeof SafeStorage !== 'undefined' ? SafeStorage.getText(BIO_CRED_KEY, '') : '';
        if (!savedId) return false;
        try {
            const rpId = (typeof location !== 'undefined' && location.hostname && location.hostname !== '') ? location.hostname : undefined;
            const assertion = await navigator.credentials.get({
                publicKey: {
                    challenge: randomBytes(32),
                    ...(rpId ? { rpId } : {}),
                    allowCredentials: [{
                        id: b64UrlToBytes(savedId),
                        type: 'public-key',
                        transports: ['internal']
                    }],
                    userVerification: 'required',
                    timeout: 60000
                }
            });
            return Boolean(assertion && assertion.rawId);
        } catch (e) {
            return false;
        }
    };

    const setPin = async (pin) => {
        const clean = String(pin || '').replace(/\D/g, '').slice(0, 4);
        if (clean.length !== 4) return false;
        const hashed = await hashPin(clean);
        SafeStorage.setText(HASH_KEY, hashed);
        unlockedThisSession = true;
        sosOnlyLockMode = false;
        clearLockout();
        return true;
    };

    const verifyPin = async (pin) => {
        const stored = typeof SafeStorage !== 'undefined' ? SafeStorage.getText(HASH_KEY, '') : '';
        if (!stored) return true;
        const clean = String(pin || '').replace(/\D/g, '').slice(0, 4);
        if (clean.length !== 4) return false;
        const saltStr = getOrMakeSalt();
        const salted = `${saltStr}::${clean}`;
        if (stored.startsWith('fb:')) return fallbackHash(salted) === stored;
        if (stored.startsWith('sha:')) {
            const sh = await hashPinSha(salted);
            return Boolean(sh && sh === stored);
        }
        if (stored.startsWith('pbkdf2:')) {
            const pb = await hashPinPbkdf2(clean, saltStr);
            return Boolean(pb && pb === stored);
        }
        const hashed = await hashPin(clean);
        return hashed === stored;
    };

    const clearPin = () => {
        if (typeof SafeStorage !== 'undefined') SafeStorage.remove(HASH_KEY);
        disableBiometric();
        unlockedThisSession = true;
        sosOnlyLockMode = false;
        clearLockout();
    };

    const enforceLockAfterSos = () => {
        if (sosOnlyLockMode && hasPin()) {
            const settingsBtn = typeof document !== 'undefined' ? document.getElementById('feature-settings-btn') : null;
            if (settingsBtn) settingsBtn.style.display = '';
            sosOnlyLockMode = false;
            showLockScreen();
            return true;
        }
        return false;
    };

    const showLockScreen = () => {
        if (!hasPin() || typeof document === 'undefined' || !document.body) return;
        if (document.getElementById('safe-lock-overlay')) return;
        unlockedThisSession = false;

        let entered = '';
        const ov = document.createElement('div');
        ov.id = 'safe-lock-overlay';
        ov.className = 'safe-lock-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', L('平安空間隱私密碼解鎖', 'Safe Space Privacy PIN Lock'));

        ov.innerHTML = `
            <div class="safe-lock-card">
                <div class="safe-lock-badge">${ico('lock', 24)}</div>
                <h3 class="safe-lock-title">${L('平安空間已鎖定', 'Sanctuary Locked')}</h3>
                <p class="safe-lock-sub">${L('請輸入 4 位數密碼，或使用手機指紋／臉部解鎖', 'Enter your 4-digit PIN or use fingerprint / Face ID')}</p>
                <div class="safe-lock-dots" id="sl-dots">
                    <span></span><span></span><span></span><span></span>
                </div>
                <div class="safe-lock-msg" id="sl-msg" role="status" aria-live="polite"></div>
                <div class="safe-lock-pad">
                    ${['1','2','3','4','5','6','7','8','9','','0','del'].map((k) => {
                        if (!k) return '<span></span>';
                        if (k === 'del') return `<button type="button" class="sl-key" data-slk="del" aria-label="${L('倒退刪除', 'Backspace')}">${ico('arrowLeft', 18)}</button>`;
                        return `<button type="button" class="sl-key" data-slk="${k}">${k}</button>`;
                    }).join('')}
                </div>
                <button type="button" class="sh-act-btn primary" id="sl-bio-btn" style="display:none;width:100%;justify-content:center;margin-bottom:10px;min-height:42px;">
                    ${bioIconSvg(17)} <span>${L('使用指紋／臉部快速解鎖', 'Unlock with Fingerprint / Face ID')}</span>
                </button>
                <button type="button" class="safe-lock-sos" id="sl-sos-bypass">
                    ${ico('shield', 15)} <span>${L('緊急需要安撫？直接進入安全網 SOS（免密碼）', 'Need urgent calm? Open Crisis SOS (no PIN)')}</span>
                </button>
                <button type="button" id="sl-forgot" style="margin-top:10px;background:none;border:none;color:var(--text-sub);font-family:inherit;font-size:0.74rem;text-decoration:underline;cursor:pointer;">
                    ${L('忘記密碼？清除本機鎖與資料', 'Forgot PIN? Reset local lock & data')}
                </button>
            </div>
        `;

        const dots = [...ov.querySelectorAll('#sl-dots span')];
        const msgEl = ov.querySelector('#sl-msg');

        const syncDots = () => {
            dots.forEach((d, idx) => d.classList.toggle('filled', idx < entered.length));
        };

        let releaseTrap = null;
        const cleanupLock = () => {
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            window.removeEventListener('keydown', onKey);
            if (ov.parentNode) ov.remove();
            window.SafeFX?.syncAtmosphere?.();
            if (window.__SAFE_PENDING_ROUTE__ && window.__SAFE_PENDING_ROUTE__.route === 'sos') {
                const pending = window.__SAFE_PENDING_ROUTE__;
                window.__SAFE_PENDING_ROUTE__ = null;
                if (pending.tab) window.__SAFE_SOS_INITIAL_TAB__ = pending.tab;
                if (typeof window.openQuickSos === 'function') window.openQuickSos();
            }
        };

        const completeUnlock = () => {
            clearLockout();
            unlockedThisSession = true;
            sosOnlyLockMode = false;
            window.SafeAudio?.tone({ freq: 523.25, dur: 0.18, vol: 0.06 });
            window.SafeAudio?.tone({ freq: 659.25, dur: 0.24, vol: 0.06, delay: 0.08 });
            cleanupLock();
        };

        const handleDigit = async (k) => {
            const lo = loadLockout();
            if (Date.now() < lo.until) {
                const sec = Math.max(1, Math.ceil((lo.until - Date.now()) / 1000));
                msgEl.textContent = L(`嘗試次數過多，請稍候 ${sec} 秒再試`, `Too many attempts—please wait ${sec}s`);
                return;
            }
            if (k === 'del') {
                entered = entered.slice(0, -1);
                msgEl.textContent = '';
                syncDots();
                return;
            }
            if (entered.length >= 4) return;
            entered += k;
            window.triggerHaptic?.(8);
            syncDots();
            if (entered.length === 4) {
                const ok = await verifyPin(entered);
                if (ok) {
                    completeUnlock();
                } else {
                    const nextFailed = lo.failed + 1;
                    window.triggerHaptic?.([24, 30, 24]);
                    if (nextFailed >= 5) {
                        const nextStrikes = Math.min(3, lo.strikes + 1);
                        const cooldownSec = nextStrikes === 1 ? 30 : nextStrikes === 2 ? 120 : 300;
                        saveLockout({ failed: 0, strikes: nextStrikes, until: Date.now() + cooldownSec * 1000 });
                        msgEl.textContent = L(`連續輸入錯誤達 5 次，請先緩口氣，${cooldownSec} 秒後再試`, `5 failed attempts—pause for ${cooldownSec}s before retrying`);
                    } else {
                        saveLockout({ failed: nextFailed, strikes: lo.strikes, until: 0 });
                        msgEl.textContent = L('密碼不太對，深呼吸再試一次', 'Incorrect PIN—take a breath and try again');
                    }
                    entered = '';
                    syncDots();
                }
            }
        };

        const onKey = (e) => {
            if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
            else if (e.key === 'Backspace') handleDigit('del');
        };
        window.addEventListener('keydown', onKey);

        ov.querySelectorAll('[data-slk]').forEach((b) => {
            b.onclick = () => handleDigit(b.dataset.slk);
        });

        // Show Fingerprint / Face ID unlock button when enabled & supported on this device
        const bioBtn = ov.querySelector('#sl-bio-btn');
        if (bioBtn && isBiometricEnabled()) {
            detectBiometricSupport().then((cap) => {
                if (!cap.supported || !document.body.contains(ov)) return;
                if (cap.mode === 'webauthn' && !SafeStorage.getText(BIO_CRED_KEY, '')) return;
                bioBtn.style.display = 'inline-flex';
                bioBtn.onclick = async () => {
                    bioBtn.disabled = true;
                    msgEl.textContent = L('正在等待指紋或臉部辨識驗證…', 'Waiting for fingerprint / Face ID…');
                    const ok = await unlockWithBiometric();
                    bioBtn.disabled = false;
                    if (ok) {
                        completeUnlock();
                    } else if (document.body.contains(ov)) {
                        msgEl.textContent = L('生物辨識未通過或已取消，可重試或改輸入 4 位數密碼。', 'Biometric verification cancelled—retry or enter your 4-digit PIN.');
                    }
                };
            }).catch(() => {});
        }

        ov.querySelector('#sl-sos-bypass').onclick = () => {
            sosOnlyLockMode = true;
            unlockedThisSession = false;
            cleanupLock();
            const settingsBtn = document.getElementById('feature-settings-btn');
            if (settingsBtn) settingsBtn.style.display = 'none';
            if (typeof openQuickSos === 'function') openQuickSos();
        };
        const forgotBtn = ov.querySelector('#sl-forgot');
        if (forgotBtn) {
            forgotBtn.onclick = async () => {
                if (!window.SafeUI) return;
                const ok = await window.SafeUI.confirm({
                    title: L('忘記隱私密碼？', 'Forgot Privacy PIN?'),
                    body: L(
                        '因平安空間 100% 本地隱私無雲端帳號，無法透過 Email 找回密碼。確認後將清除本機所有資料與密碼鎖並重新啟動（建議平日善用加密備份）。',
                        'Because Safe Space is 100% local-only with no server account, PINs cannot be recovered. Confirming clears local device data and removes the PIN lock.'
                    ),
                    confirmLabel: L('清除並重設', 'Reset Device'),
                    cancelLabel: L('再想想', 'Keep Trying'),
                    danger: true,
                    delaySec: 3
                });
                if (ok) {
                    SafeStorage.clearSafeSpace();
                    if (window.SafeMediaDB) { try { await window.SafeMediaDB.clear(); } catch (e) {} }
                    cleanupLock();
                    location.reload();
                }
            };
        }

        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov) : null;
    };

    const openPinManager = () => {
        if (typeof document === 'undefined' || !document.body) return;
        const existing = document.getElementById('safe-pin-mgr');
        if (existing) existing.remove();
        const enabled = hasPin();
        const ov = document.createElement('div');
        ov.id = 'safe-pin-mgr';
        ov.className = 'safe-hub-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.innerHTML = `
            <div class="safe-hub-card" style="max-width:400px;">
                <div class="safe-hub-head">
                    <div style="display:flex;align-items:center;gap:8px;">
                        ${ico('lock', 17)}
                        <strong>${L('本機 4 位數與生物辨識隱私鎖', 'Local PIN & Biometric Lock')}</strong>
                    </div>
                    <button type="button" class="safe-hub-close" id="spm-close" aria-label="${L('關閉', 'Close')}">${ico('close', 16)}</button>
                </div>
                <div class="safe-hub-body" style="display:flex;flex-direction:column;gap:11px;">
                    <p style="margin:0;font-size:0.83rem;color:var(--text-sub);line-height:1.6;">
                        ${enabled
                            ? L('目前隱私鎖已啟用。你可重設密碼、綁定手機指紋／臉部辨識，或關閉（鎖定畫面仍保留緊急 SOS 免密碼通道）。', 'Privacy lock is ON. Update PIN, bind mobile Fingerprint / Face ID, or remove lock (Crisis SOS stays accessible).')
                            : L('設定 4 位數密碼保護日記、煩惱罐與未來信；啟用後若手機支援，即可加開指紋或臉部快速解鎖。', 'Set a 4-digit PIN hashed locally on-device. Once set, you can enable Fingerprint or Face ID on supported phones.')}
                    </p>
                    ${enabled ? `<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" id="spm-pin-cur" class="sh-input" aria-label="${L('目前 4 位數原密碼', 'Current 4-digit PIN')}" placeholder="${L('請先輸入目前 4 位數原密碼', 'Enter current 4-digit PIN first')}">` : ''}
                    <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" id="spm-pin-1" class="sh-input" aria-label="${enabled ? L('新 4 位數字密碼', 'New 4-digit PIN') : L('4 位數字密碼', '4-digit PIN')}" placeholder="${enabled ? L('輸入新 4 位數字密碼', 'Enter new 4-digit PIN') : L('輸入 4 位數字密碼', 'Enter 4-digit PIN')}">
                    <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" id="spm-pin-2" class="sh-input" aria-label="${L('再次確認 4 位數字密碼', 'Confirm 4-digit PIN')}" placeholder="${L('再次確認 4 位數字', 'Confirm 4-digit PIN')}">
                    <label class="sh-chk-pill" style="align-self:flex-start;">
                        <input type="checkbox" id="spm-auto" ${isAutoLock() ? 'checked' : ''}>
                        <span>${L('離開分頁超過 3 分鐘自動上鎖', 'Auto-lock after 3 min away')}</span>
                    </label>

                    <div class="sp-bio-box" id="spm-bio-box">
                        <div style="display:flex;align-items:center;gap:7px;font-size:0.82rem;font-weight:800;color:var(--primary-dark);">
                            ${bioIconSvg(16)}
                            <span>${L('手機指紋／臉部辨識解鎖', 'Fingerprint / Face ID Unlock')}</span>
                        </div>
                        <div id="spm-bio-desc" style="font-size:0.75rem;color:var(--text-sub);line-height:1.5;">${L('正在偵測此裝置是否支援生物辨識…', 'Checking biometric hardware support…')}</div>
                        <button type="button" class="sh-act-btn" id="spm-bio-toggle" style="display:none;justify-content:center;"></button>
                    </div>

                    <div id="spm-msg" role="status" aria-live="polite" style="font-size:0.8rem;color:var(--accent-warm);min-height:1.2em;"></div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="sh-act-btn primary" id="spm-save" style="flex:1;justify-content:center;">${ico('check', 14)} <span>${enabled ? L('更新密碼', 'Update PIN') : L('啟用隱私鎖', 'Enable Lock')}</span></button>
                        ${enabled ? `<button type="button" class="sh-act-btn" id="spm-lock-now">${ico('lock', 14)} <span>${L('立即鎖定', 'Lock Now')}</span></button>` : ''}
                        ${enabled ? `<button type="button" class="sh-act-btn" id="spm-remove" style="color:var(--accent-warm);border-color:rgba(214,125,104,0.4);">${ico('unlock', 14)} <span>${L('關閉密碼', 'Remove')}</span></button>` : ''}
                    </div>
                </div>
            </div>
        `;
        let releaseTrap = null;
        const close = () => {
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (ov.parentNode) ov.remove();
        };
        ov._safeClose = close;
        ov.querySelector('#spm-close').onclick = close;
        ov.onclick = (e) => { if (e.target === ov) close(); };
        ov.querySelector('#spm-auto').addEventListener('change', (e) => {
            SafeStorage.setJSON(AUTO_KEY, Boolean(e.target.checked));
        });

        const msgEl = ov.querySelector('#spm-msg');
        const bioDesc = ov.querySelector('#spm-bio-desc');
        const bioToggleBtn = ov.querySelector('#spm-bio-toggle');

        const refreshBioSection = async () => {
            const cap = await detectBiometricSupport();
            if (!document.body.contains(ov)) return;
            if (!cap.supported) {
                bioToggleBtn.style.display = 'none';
                bioDesc.textContent = cap.reason === 'file'
                    ? L('本機檔案模式（file://）受瀏覽器限制無法啟用指紋／臉部辨識；請透過 HTTPS 網址（如 GitHub Pages）於手機開啟即可使用。', 'Biometrics require HTTPS (such as GitHub Pages) and are unavailable on local file:// pages.')
                    : L('此裝置或瀏覽器目前未偵測到指紋或臉部辨識硬體，仍可安心使用 4 位數密碼鎖。', 'No Fingerprint / Face ID sensor detected on this device; 4-digit PIN lock remains fully active.');
                return;
            }
            if (!hasPin()) {
                bioToggleBtn.style.display = 'none';
                bioDesc.textContent = L('此裝置支援指紋／臉部解鎖！請先設定上方 4 位數備用密碼並按「啟用隱私鎖」，即可立即綁定。', 'Biometrics supported! Set your 4-digit fallback PIN above first, then bind Fingerprint / Face ID.');
                return;
            }
            const bioOn = isBiometricEnabled();
            bioDesc.textContent = bioOn
                ? L('已綁定本機指紋／臉部快速解鎖（生物特徵僅由手機安全晶片驗證，絕不上傳）。', 'Fingerprint / Face ID unlock is ON (verified strictly by your phone’s secure hardware).')
                : L('此裝置支援生物辨識！綁定後解鎖畫面會顯示指紋／臉部快速解鎖鈕。', 'Biometrics ready! Bind now to unlock your sanctuary with Fingerprint or Face ID.');
            bioToggleBtn.style.display = 'inline-flex';
            bioToggleBtn.className = bioOn ? 'sh-act-btn' : 'sh-act-btn primary';
            bioToggleBtn.innerHTML = bioOn
                ? `${ico('close', 13)} <span>${L('停用指紋／臉部解鎖', 'Disable Biometrics')}</span>`
                : `${bioIconSvg(15)} <span>${L('綁定指紋／臉部快速解鎖', 'Enable Fingerprint / Face ID')}</span>`;
            bioToggleBtn.onclick = async () => {
                msgEl.textContent = '';
                if (isBiometricEnabled()) {
                    disableBiometric();
                    msgEl.style.color = 'var(--primary-dark)';
                    msgEl.textContent = L('已停用指紋／臉部解鎖，仍保留 4 位數密碼鎖。', 'Biometric unlock disabled; 4-digit PIN stays active.');
                    if (typeof refreshPinStatusUI === 'function') refreshPinStatusUI();
                    refreshBioSection();
                } else {
                    bioToggleBtn.disabled = true;
                    const res = await enrollBiometric();
                    bioToggleBtn.disabled = false;
                    if (res.ok) {
                        msgEl.style.color = 'var(--primary-dark)';
                        msgEl.textContent = L('已成功綁定手機指紋／臉部辨識解鎖！', 'Fingerprint / Face ID unlock enabled!');
                        if (typeof refreshPinStatusUI === 'function') refreshPinStatusUI();
                        refreshBioSection();
                    } else {
                        msgEl.style.color = 'var(--accent-warm)';
                        msgEl.textContent = res.error || L('無法綁定生物辨識。', 'Could not enable biometrics.');
                    }
                }
            };
        };
        refreshBioSection();

        ov.querySelector('#spm-save').onclick = async () => {
            const p1 = ov.querySelector('#spm-pin-1').value.trim();
            const p2 = ov.querySelector('#spm-pin-2').value.trim();
            msgEl.style.color = 'var(--accent-warm)';
            if (enabled) {
                const cur = (ov.querySelector('#spm-pin-cur')?.value || '').trim();
                if (!(await verifyPin(cur))) {
                    msgEl.textContent = L('目前原密碼輸入錯誤，無法修改。', 'Current PIN is incorrect.');
                    return;
                }
            }
            if (!/^\d{4}$/.test(p1)) {
                msgEl.textContent = L('請輸入剛好 4 位阿拉伯數字（0–9）。', 'Please enter exactly 4 digits (0–9).');
                return;
            }
            if (p1 !== p2) {
                msgEl.textContent = L('兩次輸入的密碼不一致，請再檢查一次。', 'PIN entries do not match.');
                return;
            }
            await setPin(p1);
            if (typeof refreshPinStatusUI === 'function') refreshPinStatusUI();
            const cap = await detectBiometricSupport();
            if (!enabled && cap.supported) {
                // Keep modal open so user can immediately tap 1-click Fingerprint / Face ID binding!
                close();
                openPinManager();
                if (typeof showSettingsFeedback === 'function') {
                    showSettingsFeedback(L('已啟用 4 位數密碼鎖！現在可直接綁定指紋／臉部辨識。', '4-digit PIN enabled! You can now bind Fingerprint / Face ID.'));
                }
                return;
            }
            close();
            if (typeof showSettingsFeedback === 'function') {
                showSettingsFeedback(L('已更新 4 位數本機隱私鎖！', '4-digit local privacy lock saved!'));
            }
        };
        const lockNowBtn = ov.querySelector('#spm-lock-now');
        if (lockNowBtn) {
            lockNowBtn.onclick = () => { close(); showLockScreen(); };
        }
        const remBtn = ov.querySelector('#spm-remove');
        if (remBtn) {
            remBtn.onclick = async () => {
                const cur = (ov.querySelector('#spm-pin-cur')?.value || '').trim();
                msgEl.style.color = 'var(--accent-warm)';
                if (!(await verifyPin(cur))) {
                    msgEl.textContent = L('關閉隱私鎖前請先輸入目前 4 位數原密碼。', 'Enter your current 4-digit PIN before removing the lock.');
                    return;
                }
                clearPin();
                close();
                if (typeof showSettingsFeedback === 'function') {
                    showSettingsFeedback(L('已關閉本機隱私鎖與生物辨識。', 'Local privacy lock & biometrics removed.'));
                }
                if (typeof refreshPinStatusUI === 'function') refreshPinStatusUI();
            };
        }
        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov, close) : null;
    };

    const init = () => {
        if (hasPin()) showLockScreen();
        if (typeof document !== 'undefined') {
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    hiddenAt = Date.now();
                } else if (hasPin() && isAutoLock() && hiddenAt > 0 && (Date.now() - hiddenAt) > 180000) {
                    showLockScreen();
                }
            });
        }
    };

    return Object.freeze({
        hasPin,
        isAutoLock,
        isLocked,
        isSosOnlyLocked,
        isBiometricEnabled,
        detectBiometricSupport,
        enrollBiometric,
        disableBiometric,
        unlockWithBiometric,
        setPin,
        verifyPin,
        clearPin,
        enforceLockAfterSos,
        showLockScreen,
        openPinManager,
        init
    });
})();
