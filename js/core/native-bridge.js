/*
 * Safe Space - Capacitor Native OS Bridge (v4.1)
 * Cleanly bridges iOS / Android native capabilities when packaged with Capacitor:
 * - FaceID / TouchID / Fingerprint Biometric Unlock (NativeBiometric plugin)
 * - OS-Level Scheduled Local Notifications for Time-Locked Future Letters
 * - Native Haptics (especially for iOS where navigator.vibrate is unavailable)
 * - Widget Snapshot Publishing (Dough Pet + Mood Weather + Dewdrops for WidgetKit / Glance)
 * - StatusBar theme synchronization (Day Ivory vs. Warm Dark Cocoa)
 * Gracefully degrades to zero-error no-ops on Web PWA & offline file:// standalone builds.
 */

window.SafeNative = (() => {
    const WIDGET_KEY = 'safeSpaceWidgetSnapshotV1';

    const getCap = () => (typeof window !== 'undefined' && window.Capacitor ? window.Capacitor : null);
    const isNative = () => {
        const cap = getCap();
        return Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
    };
    const getPlatform = () => {
        const cap = getCap();
        if (cap && typeof cap.getPlatform === 'function') {
            try { return String(cap.getPlatform() || 'web'); } catch (e) {}
        }
        if (typeof window !== 'undefined' && window.__SAFE_STANDALONE__) return 'standalone';
        return 'web';
    };
    const getPlugin = (name) => {
        const cap = getCap();
        return (cap && cap.Plugins && cap.Plugins[name]) ? cap.Plugins[name] : null;
    };

    // 1. Native Haptics (iOS Taptic Engine / Android Vibration)
    const haptic = (pattern, opts = {}) => {
        if (!isNative()) return false;
        const Haptics = getPlugin('Haptics');
        if (!Haptics) return false;
        try {
            if (opts && opts.type && typeof Haptics.notification === 'function') {
                Haptics.notification({ type: opts.type }).catch(() => {});
                return true;
            }
            if (Array.isArray(pattern) && typeof Haptics.notification === 'function') {
                const isErrorPattern = pattern[0] >= 24;
                Haptics.notification({ type: isErrorPattern ? 'WARNING' : 'SUCCESS' }).catch(() => {});
                return true;
            }
            if (typeof Haptics.impact === 'function') {
                const ms = Number(pattern) || 10;
                const style = ms >= 16 ? 'MEDIUM' : 'LIGHT';
                Haptics.impact({ style }).catch(() => {});
                return true;
            }
        } catch (e) {}
        return false;
    };

    // 2. Biometric Unlock (FaceID / TouchID / Android BiometricPrompt)
    const canUseBiometric = async () => {
        const Bio = getPlugin('NativeBiometric');
        if (Bio && typeof Bio.isAvailable === 'function') {
            try {
                const res = await Bio.isAvailable();
                return Boolean(res && res.isAvailable);
            } catch (e) {}
        }
        return false;
    };

    const verifyBiometric = async (reason = '') => {
        const Bio = getPlugin('NativeBiometric');
        if (!Bio || typeof Bio.verifyIdentity !== 'function') return false;
        const isEn = window.SafeI18n && window.SafeI18n.isEn();
        try {
            await Bio.verifyIdentity({
                reason: reason || (isEn ? 'Unlock your private Safe Space sanctuary' : '驗證生物辨識以解鎖你的平安空間'),
                title: isEn ? 'Safe Space Privacy Lock' : '平安空間隱私解鎖',
                subtitle: isEn ? '100% local private verification' : '本機安全驗證，不會上傳任何資料',
                useFallback: true
            });
            return true;
        } catch (e) {
            return false;
        }
    };

    // 3. OS-Level Local Notifications for Time-Locked Future Letters
    const scheduleFutureLetter = async (letter) => {
        if (!letter || !letter.unlockAt) return { mode: 'ics-recommended', scheduled: false };
        const isEn = window.SafeI18n && window.SafeI18n.isEn();
        const LN = getPlugin('LocalNotifications');
        if (isNative() && LN && typeof LN.schedule === 'function') {
            try {
                if (typeof LN.requestPermissions === 'function') {
                    const perm = await LN.requestPermissions();
                    if (perm && perm.display !== 'granted') return { mode: 'ics-recommended', scheduled: false };
                }
                const notifId = Math.abs(Number(letter.id) || Date.now()) % 2000000000;
                const atDate = new Date(Math.max(Date.now() + 5000, Number(letter.unlockAt)));
                await LN.schedule({
                    notifications: [{
                        id: notifId,
                        title: isEn ? 'Safe Space: A Letter From Your Past Self Arrived' : '平安空間：你寄給未來的信到了',
                        body: String(letter.title || (isEn ? 'Tap to unseal your time-locked letter.' : '點此拆開這封過去寄給你的安心時光信。')).slice(0, 120),
                        schedule: { at: atDate, allowWhileIdle: true },
                        extra: { route: 'sos', tab: 'plan', letterId: letter.id }
                    }]
                });
                return { mode: 'native', scheduled: true, notifId };
            } catch (e) {
                return { mode: 'ics-recommended', scheduled: false };
            }
        }
        // Web fallback: browser notifications only fire while the tab stays open -> still recommend .ics
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            return { mode: 'web-tab-only', scheduled: false };
        }
        return { mode: 'ics-recommended', scheduled: false };
    };

    const cancelFutureLetter = async (letterId) => {
        const LN = getPlugin('LocalNotifications');
        if (!isNative() || !LN || typeof LN.cancel !== 'function') return false;
        try {
            const notifId = Math.abs(Number(letterId) || 0) % 2000000000;
            if (!notifId) return false;
            await LN.cancel({ notifications: [{ id: notifId }] });
            return true;
        } catch (e) {
            return false;
        }
    };

    // Register native notification tap deep-link & Android hardware back button bridge
    const initNativeListeners = () => {
        if (!isNative()) return;
        const LN = getPlugin('LocalNotifications');
        if (LN && typeof LN.addListener === 'function') {
            try {
                LN.addListener('localNotificationActionPerformed', (ev) => {
                    const extra = ev && ev.notification && ev.notification.extra;
                    if (!extra || extra.route !== 'sos') return;
                    // Respect PIN lock when notification targets private Future Letters tab
                    if (extra.tab === 'plan' && window.SafePrivacyLock?.isLocked?.()) {
                        window.__SAFE_PENDING_ROUTE__ = extra;
                        window.SafePrivacyLock.showLockScreen();
                        return;
                    }
                    if (extra.tab) window.__SAFE_SOS_INITIAL_TAB__ = extra.tab;
                    if (typeof window.openQuickSos === 'function') {
                        window.openQuickSos();
                    }
                });
            } catch (e) {}
        }
        const CapApp = getPlugin('App');
        if (CapApp && typeof CapApp.addListener === 'function') {
            try {
                CapApp.addListener('backButton', () => {
                    if (typeof window.handleSafeSpaceBack === 'function') {
                        window.handleSafeSpaceBack();
                    } else if (history.length > 1) {
                        history.back();
                    }
                });
            } catch (e) {}
        }
    };
    initNativeListeners();

    // 4. Widget Snapshot Bridge (syncs Dough Pet + Today's Weather + Dewdrops to native Preferences/AppGroup)
    const publishWidgetSnapshot = (snapshot) => {
        if (!snapshot || typeof snapshot !== 'object') return false;
        const pet = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON('safeSpaceDoughPetV1', null) : null;
        const payload = {
            schema: 1,
            updatedAt: snapshot.updatedAt || Date.now(),
            dewdrops: Number(snapshot.dewdrops) || 0,
            todayMood: snapshot.todayMood || null,
            memoryLine: String(snapshot.memoryLine || '').slice(0, 120),
            petName: pet ? String(pet.name || '') : '',
            petXp: pet ? Number(pet.xp) || 0 : 0,
            petEvolvedId: pet ? (pet.evolvedId || null) : null
        };
        if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON(WIDGET_KEY, payload);
        const Prefs = getPlugin('Preferences');
        if (Prefs && typeof Prefs.set === 'function') {
            try { Prefs.set({ key: WIDGET_KEY, value: JSON.stringify(payload) }).catch(() => {}); } catch (e) {}
        }
        return true;
    };

    // 5. Status Bar Theme Sync
    const syncStatusBar = (isDark) => {
        if (!isNative()) return;
        const SB = getPlugin('StatusBar');
        if (!SB) return;
        try {
            if (typeof SB.setStyle === 'function') SB.setStyle({ style: isDark ? 'DARK' : 'LIGHT' }).catch(() => {});
            if (typeof SB.setBackgroundColor === 'function') SB.setBackgroundColor({ color: isDark ? '#2C2927' : '#FCFAF7' }).catch(() => {});
        } catch (e) {}
    };

    return Object.freeze({
        isNative,
        getPlatform,
        haptic,
        canUseBiometric,
        verifyBiometric,
        scheduleFutureLetter,
        cancelFutureLetter,
        publishWidgetSnapshot,
        syncStatusBar
    });
})();
