/*
 * Safe Space - Main App Controller
 * Home page, settings, filters, feature cards and boot sequence.
 */

function bindKeyboardActivate(el, handler) {
    if (!el) return;
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handler(e);
        }
    });
}

let splashDismissed = false;
let deferredInstallPrompt = null;
let isHomeDeckCollapsed = Boolean(SafeStorage.getJSON('safeSpaceHomeDeckCollapsed', false));

function syncHomeDockState() {
    const dockBar = document.getElementById('home-dock-bar');
    const deck = document.getElementById('home-collapsible-deck');
    const toggleBtn = document.getElementById('home-deck-toggle-btn');
    const toggleLbl = document.getElementById('home-deck-toggle-label');
    const hdFavBtn = document.getElementById('hd-fav-btn');
    const filterStrip = document.getElementById('hd-filter-strip');
    const filterText = document.getElementById('hd-filter-text');
    const isEn = window.SafeI18n && window.SafeI18n.isEn();

    if (dockBar) dockBar.classList.toggle('is-collapsed', isHomeDeckCollapsed);
    if (deck) {
        deck.classList.toggle('is-collapsed', isHomeDeckCollapsed);
        deck.setAttribute('aria-hidden', String(isHomeDeckCollapsed));
    }
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(!isHomeDeckCollapsed));
    if (toggleLbl) {
        toggleLbl.textContent = isHomeDeckCollapsed
            ? (isEn ? 'Show Filters' : '展開篩選')
            : (isEn ? 'Hide Filters' : '收合篩選');
    }
    if (hdFavBtn) {
        hdFavBtn.classList.toggle('active', isFavFilterActive);
        hdFavBtn.setAttribute('aria-pressed', String(isFavFilterActive));
    }
    if (filterStrip && filterText) {
        const hasMoodOrSearch = selectedMoods.size > 0 || searchKeyword !== '';
        if (isHomeDeckCollapsed && hasMoodOrSearch) {
            const parts = [];
            if (selectedMoods.size > 0 && typeof moodOptions !== 'undefined') {
                const labels = [...selectedMoods].map((id) => {
                    const m = moodOptions.find((x) => x.id === id);
                    return m ? ((isEn && m.labelEn) ? m.labelEn : m.label) : id;
                });
                parts.push(isEn ? `Mood: ${labels.join(', ')}` : `心情：${labels.join('、')}`);
            }
            if (searchKeyword) {
                parts.push(isEn ? `Search: "${searchKeyword}"` : `搜尋：「${searchKeyword}」`);
            }
            filterText.textContent = (isEn ? 'Filtered · ' : '篩選中 · ') + parts.join(' · ');
            filterStrip.hidden = false;
        } else {
            filterStrip.hidden = true;
            filterText.textContent = '';
        }
    }
}

function setHomeDeckCollapsed(collapsed, { persist = true } = {}) {
    isHomeDeckCollapsed = Boolean(collapsed);
    if (persist) SafeStorage.setJSON('safeSpaceHomeDeckCollapsed', isHomeDeckCollapsed);
    syncHomeDockState();
}
window.setHomeDeckCollapsed = setHomeDeckCollapsed;

function dismissSplashImmediately() {
    if (splashDismissed) return;
    splashDismissed = true;
    if (splashScreen) {
        splashScreen.style.display = 'none';
        splashScreen.style.opacity = '0';
        splashScreen.style.pointerEvents = 'none';
    }
    document.body.style.overflow = 'auto';
}
window.dismissSplashImmediately = dismissSplashImmediately;

function armFirstGestureAudio() {
    const unlock = () => {
        resumeAudioContext();
        if (isMusicOn && !bgmTimeout) playNextNote();
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
}

function scheduleSosPrefetch() {
    const warm = () => {
        if (typeof window.prefetchFeatureAssets === 'function') {
            window.prefetchFeatureAssets('sos');
        }
        window.SafeOnboarding?.loadGuides?.().catch(() => {});
    };
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(warm, { timeout: 2500 });
    } else {
        setTimeout(warm, 1800);
    }
}

function initPwaSupport() {
    const statusEl = document.getElementById('pwa-status-note');
    const installBtn = document.getElementById('pwa-install-btn');

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        if (installBtn) installBtn.style.display = 'flex';
    });

    const isEnLang = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());

    window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        if (installBtn) installBtn.style.display = 'none';
        if (statusEl) statusEl.textContent = isEnLang() ? 'Installed as Offline App' : '已安裝為離線 App';
        showSettingsFeedback(isEnLang() ? 'Added to Home Screen! Safe Space now opens offline anytime.' : '已加入主畫面，離線時也能隨時打開平安空間。');
    });

    if (installBtn) {
        installBtn.onclick = async () => {
            if (!deferredInstallPrompt) return;
            deferredInstallPrompt.prompt();
            try {
                await deferredInstallPrompt.userChoice;
            } catch (e) {}
            deferredInstallPrompt = null;
            installBtn.style.display = 'none';
        };
    }

    let isSwReady = false;
    window.refreshPwaStatusNote = () => {
        if (!statusEl) return;
        const isEn = window.SafeI18n && window.SafeI18n.isEn();
        if (window.__SAFE_STANDALONE__) {
            statusEl.textContent = isEn ? 'Standalone Offline Build' : '單檔離線整合版';
        } else if (isSwReady) {
            statusEl.textContent = isEn ? 'Offline PWA Ready' : '離線 PWA 已就緒';
        }
    };
    const isNativeApp = Boolean(
        window.SafeNative?.isNative?.() ||
        (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform())
    );
    const canRegisterSw = !isNativeApp && !window.__SAFE_STANDALONE__ && 'serviceWorker' in navigator && (
        location.protocol === 'https:' ||
        location.hostname === 'localhost' ||
        location.hostname === '127.0.0.1'
    );
    if (isNativeApp && 'serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
        navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister().catch(() => {}))).catch(() => {});
    }
    if (canRegisterSw) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js', { scope: './' })
                .then(() => {
                    isSwReady = true;
                    window.refreshPwaStatusNote();
                })
                .catch((err) => {
                    console.warn('Service Worker registration skipped:', err);
                });
        });
    }
}

function updateDueFutureLettersBanner() {
    const banner = document.getElementById('home-letter-banner');
    const txt = document.getElementById('home-letter-text');
    const badge = document.getElementById('home-letter-badge');
    if (!banner || !txt || !badge) return;
    const list = SafeStorage.getJSON('safeSpaceFutureLettersV1', []);
    const now = Date.now();
    const dueUnopened = Array.isArray(list) ? list.filter((it) => it && it.unlockAt && now >= it.unlockAt && !it.opened) : [];
    if (!dueUnopened.length) {
        banner.classList.remove('show');
        return;
    }
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    txt.textContent = isEn
        ? `${dueUnopened.length} time-locked letter(s) from your past self arrived!`
        : `你有 ${dueUnopened.length} 封過去寄給今天的時光信到了！`;
    badge.textContent = isEn ? 'Open' : '拆閱';
    banner.onclick = () => {
        window.__sosInitialTab = 'plan';
        if (typeof openQuickSos === 'function') openQuickSos();
    };
    banner.classList.add('show');
}
window.updateDueFutureLettersBanner = updateDueFutureLettersBanner;

async function checkDueFutureLetters() {
    updateDueFutureLettersBanner();
    try {
        const list = SafeStorage.getJSON('safeSpaceFutureLettersV1', []);
        if (!Array.isArray(list) || !list.length) return;
        const now = Date.now();
        let changed = false;
        const due = list.filter((item) => item && item.unlockAt && now >= item.unlockAt && !item.notified);
        if (!due.length) return;
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            let swReg = null;
            if ('serviceWorker' in navigator) {
                try { swReg = await navigator.serviceWorker.getRegistration(); } catch (e) {}
            }
            for (const item of due) {
                const isEn = window.SafeI18n && window.SafeI18n.isEn();
                const title = isEn ? 'Safe Space: A Letter From Your Past Self Arrived' : '平安空間：你寄給未來的信到了';
                const opts = {
                    body: item.title || (isEn ? 'Open Safety Net SOS to read your sealed letter.' : '打開安全網 SOS 即可拆開這封安心時光信。'),
                    icon: './images/icon-192.png'
                };
                let delivered = false;
                if (swReg && typeof swReg.showNotification === 'function') {
                    try { await swReg.showNotification(title, opts); delivered = true; } catch (e) {}
                }
                if (!delivered) {
                    try { new Notification(title, opts); delivered = true; } catch (e) {}
                }
                if (delivered) {
                    item.notified = true;
                    changed = true;
                }
            }
            if (changed) SafeStorage.setJSON('safeSpaceFutureLettersV1', list);
        }
    } catch (e) {}
}

function loadOptionalWebFonts() {
    if (typeof document === 'undefined' || !document.head) return;
    if (window.__SAFE_STANDALONE__) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (SafeStorage.getJSON('safeSpaceOfflineFontsOnly', false) === true) return;
    if (document.getElementById('safe-optional-fonts')) return;
    const link = document.createElement('link');
    link.id = 'safe-optional-fonts';
    link.rel = 'stylesheet';
    link.crossOrigin = 'anonymous';
    link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Noto+Serif+TC:wght@400;700&family=Zen+Maru+Gothic:wght@400;500;700;900&display=swap';
    document.head.appendChild(link);
}

function applyFontScale(pct) {
    const valid = ['100', '112', '122'].includes(String(pct)) ? String(pct) : '100';
    if (document.documentElement) {
        document.documentElement.style.fontSize = `${valid}%`;
        document.documentElement.dataset.fontScale = valid;
    }
    return valid;
}

function initApp() {
    // 套用深色模式、低焦慮簡約介面與文字舒閱大小
    if (isDarkMode) document.body.classList.add('dark-mode');
    if (typeof isCalmMode !== 'undefined' && isCalmMode) document.body.classList.add('calm-mode');
    applyFontScale(SafeStorage.getText('safeSpaceFontScale', '100'));
    window.SafeNative?.syncStatusBar(isDarkMode);
    loadOptionalWebFonts();

    // Bind former inline index.html handlers via clean JS listeners (CSP-ready)
    const bindClick = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bindClick('splash-sos-btn', openQuickSos);
    bindClick('quick-sos-btn', openQuickSos);
    bindClick('home-settings-fab', openSettings);
    bindClick('feature-settings-btn', openSettings);
    bindClick('settings-close-btn', toggleSettings);
    bindClick('reset-app-data-btn', resetAppData);
    bindClick('reset-filters-btn', resetAllFilters);
    bindClick('fav-fab-wrap', toggleFavFilter);
    bindClick('home-open-insights-btn', () => window.SafeSanctuary?.openDashboard('insights'));
    bindClick('home-open-therapy-btn', () => window.SafeSanctuary?.openDashboard('therapy'));
    bindClick('hd-insights-btn', () => window.SafeSanctuary?.openDashboard('insights'));
    bindClick('hd-fav-btn', toggleFavFilter);
    bindClick('hd-clear-filters-btn', resetAllFilters);
    bindClick('home-deck-toggle-btn', () => {
        const btn = document.getElementById('home-deck-toggle-btn');
        if (btn) window.SafeFX?.ripple(btn, '#7A9F6E', 54);
        setHomeDeckCollapsed(!isHomeDeckCollapsed, { persist: true });
    });
    document.querySelectorAll('#sp-quick-triage [data-triage-go]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const fid = btn.dataset.triageGo;
            const branch = btn.dataset.triageBranch || '';
            if (fid === 'animals' && branch) window.__animalsInitialBranch = branch;
            if (typeof featuresDB !== 'undefined' && typeof openFeature === 'function') {
                const feat = featuresDB.find((f) => f.id === fid);
                if (feat) {
                    window.SafeFX?.ripple(btn, '#7A9F6E', 60);
                    openFeature(feat);
                }
            }
        });
    });
    if (settingsModal) settingsModal.addEventListener('click', closeSettings);

    renderMoodButtons();
    setHomeDeckCollapsed(isHomeDeckCollapsed, { persist: false });
    updateResults();
    initPetSystem();
    initSettings();
    updateGreeting();
    initPwaSupport();
    checkDueFutureLetters();
    setInterval(() => {
        if (!document.hidden) checkDueFutureLetters();
    }, 60000);
    window.SafeSanctuary?.renderHomePulse();
    window.SafePrivacyLock?.init();
    window.SafeFX?.initHomeAtmosphere();

    if (window.SafeI18n) {
        window.SafeI18n.onChange(() => {
            if (window.SafeOnboarding && window.SafeOnboarding.isOpen()) {
                window.SafeOnboarding.close(null, false);
            }
            updateGreeting();
            renderMoodButtons();
            updateResults();
            syncHomeDockState();
            refreshBackupSummary();
            refreshPinStatusUI();
            updateDueFutureLettersBanner();
            window.SafeSanctuary?.renderHomePulse();
            if (typeof window.refreshPwaStatusNote === 'function') window.refreshPwaStatusNote();
            if (typeof updatePetAriaLabel === 'function') updatePetAriaLabel();
            if (typeof window.remountActiveFeature === 'function') window.remountActiveFeature();
        });
    }

    // 鍵盤可操作綁定（設定鈕、收藏篩選、顯示全部功能）
    bindKeyboardActivate(document.getElementById('home-settings-fab') || document.querySelector('.settings-fab'), openSettings);
    bindKeyboardActivate(document.getElementById('fav-fab-btn'), toggleFavFilter);
    bindKeyboardActivate(document.getElementById('reset-filters-btn'), resetAllFilters);

    const splashSkipCheck = document.getElementById('splash-skip-check');
    if (splashSkipCheck) {
        splashSkipCheck.checked = Boolean(isSkipSplash);
        splashSkipCheck.addEventListener('change', (e) => {
            isSkipSplash = Boolean(e.target.checked);
            SafeStorage.setJSON('safeSpaceSkipSplash', isSkipSplash);
            if (skipSplashToggle) updateToggleUI(skipSplashToggle, isSkipSplash);
        });
    }

    const scheduleHomeTour = (delay = 600) => {
        setTimeout(() => {
            const activeFeature = document.getElementById('active-feature-container');
            const settingsEl = document.getElementById('settings-modal');
            const featureOpen = activeFeature && activeFeature.style.display === 'flex';
            const settingsOpen = settingsEl && settingsEl.classList.contains('show');
            const lockOpen = Boolean(document.getElementById('safe-lock-overlay') || window.SafePrivacyLock?.isLocked?.());
            if (!featureOpen && !settingsOpen && !lockOpen && window.SafeOnboarding) {
                if (!window.SafeOnboarding.isSeen('home') && isHomeDeckCollapsed) {
                    setHomeDeckCollapsed(false, { persist: false });
                }
                window.SafeOnboarding.show('home', { force: false });
            }
        }, delay);
    };

    if (isSkipSplash) {
        dismissSplashImmediately();
        armFirstGestureAudio();
        scheduleSosPrefetch();
        scheduleHomeTour(560);
    } else {
        // 綁定 Splash 點擊 (即時可點，避免連點重疊 BGM)
        const splashBtn = document.getElementById('splash-start-btn');
        splashBtn.onclick = () => {
            if (splashDismissed) return;
            splashDismissed = true;
            splashScreen.style.opacity = '0';
            splashScreen.style.pointerEvents = 'none';
            setTimeout(() => {
                splashScreen.style.display = 'none';
                document.body.style.overflow = 'auto';
                scheduleHomeTour(180);
            }, 520);

            resumeAudioContext();
            if (isMusicOn && !bgmTimeout) playNextNote();
            scheduleSosPrefetch();
        };
    }
}

function updateGreeting() {
    const trimmed = userNickname ? userNickname.trim() : "";
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    if (trimmed !== "") {
        const hour = new Date().getHours();
        let greet = isEn ? "Hello" : "你好";
        if (hour < 6) greet = isEn ? "Quiet night" : "夜深了";
        else if (hour < 11) greet = isEn ? "Good morning" : "早安";
        else if (hour < 14) greet = isEn ? "Good afternoon" : "午安";
        else if (hour < 18) greet = isEn ? "Good afternoon" : "下午好";
        else greet = isEn ? "Good evening" : "晚安";

        const sep = isEn ? ", " : "，";
        greetingTitle.innerHTML = `${greet}${sep}${escapeHTML(trimmed)} <span class="kaomoji" style="font-size:0.8em; margin-left:5px;">( ˘ ³˘)</span>`;
    } else {
        greetingTitle.innerHTML = 'Safe Space <span class="kaomoji" style="font-size:0.8em; margin-left:5px;">( ˘ ³˘)</span>';
    }
}

// --- 設定功能整合 ---
function initSettings() {
    // 1. 暱稱
    nicknameInput.value = userNickname;
    nicknameInput.addEventListener('input', (e) => {
        userNickname = e.target.value;
        SafeStorage.setText('safeSpaceName', userNickname);
        updateGreeting();
    });

    // 2. 深色模式
    updateToggleUI(darkToggle, isDarkMode);
    const toggleDark = () => {
        isDarkMode = !isDarkMode;
        SafeStorage.setJSON('safeSpaceDarkMode', isDarkMode);
        updateToggleUI(darkToggle, isDarkMode);
        document.body.classList.toggle('dark-mode', isDarkMode);
        window.SafeNative?.syncStatusBar(isDarkMode);
    };
    darkToggle.onclick = toggleDark;
    bindKeyboardActivate(darkToggle, toggleDark);

    // 2b. 低焦慮簡約模式
    if (calmToggle) {
        updateToggleUI(calmToggle, isCalmMode);
        const setCalmMode = (nextVal, announce = true) => {
            isCalmMode = Boolean(nextVal);
            SafeStorage.setJSON('safeSpaceCalmMode', isCalmMode);
            updateToggleUI(calmToggle, isCalmMode);
            document.body.classList.toggle('calm-mode', isCalmMode);
            window.SafeFX?.syncAtmosphere?.();
            if (typeof updatePetVisibility === 'function') updatePetVisibility(true);
            if (announce) {
                const isEn = window.SafeI18n && window.SafeI18n.isEn();
                showSettingsFeedback(isCalmMode
                    ? (isEn ? 'Low-Anxiety Minimal UI ON: hidden floating pet, particles, subtitles & shadows.' : '已開啟低焦慮簡約介面：已隱藏漂浮精靈、背景粒子、卡片副標與厚重陰影。')
                    : (isEn ? 'Restored Standard Sanctuary UI.' : '已恢復標準溫室介面。'));
            }
        };
        const toggleCalm = () => setCalmMode(!isCalmMode, true);
        calmToggle.onclick = toggleCalm;
        bindKeyboardActivate(calmToggle, toggleCalm);
        const calmExitBtn = document.getElementById('calm-mode-exit-btn');
        if (calmExitBtn) {
            calmExitBtn.onclick = () => setCalmMode(false, false);
        }
    }

    // 2c. 文字舒閱大小 (100% / 112% / 122%)
    const fontScaleSelect = document.getElementById('setting-fontscale-select');
    if (fontScaleSelect) {
        fontScaleSelect.value = applyFontScale(SafeStorage.getText('safeSpaceFontScale', '100'));
        fontScaleSelect.addEventListener('change', (e) => {
            const v = applyFontScale(e.target.value);
            SafeStorage.setText('safeSpaceFontScale', v);
        });
    }

    // 3. 音樂開關 & 療癒音景頻道
    const ambSelect = document.getElementById('setting-ambience-select');
    if (ambSelect && typeof window.getAmbienceTrack === 'function') {
        ambSelect.value = window.getAmbienceTrack();
        ambSelect.addEventListener('change', (e) => {
            if (typeof window.setAmbienceTrack === 'function') window.setAmbienceTrack(e.target.value);
        });
    }
    updateToggleUI(musicToggle, isMusicOn);
    const toggleMusic = () => {
        isMusicOn = !isMusicOn;
        SafeStorage.setJSON('safeSpaceMusicOn', isMusicOn);
        updateToggleUI(musicToggle, isMusicOn);

        if (isMusicOn) {
            resumeAudioContext();
            if (!bgmTimeout) playNextNote();
        } else {
            if (typeof stopBgmImmediately === 'function') stopBgmImmediately();
            else {
                clearTimeout(bgmTimeout);
                bgmTimeout = null;
            }
        }
    };
    musicToggle.onclick = toggleMusic;
    bindKeyboardActivate(musicToggle, toggleMusic);

    // 4. 音效開關
    updateToggleUI(sfxToggle, isSfxOn);
    const toggleSfx = () => {
        isSfxOn = !isSfxOn;
        SafeStorage.setJSON('safeSpaceSfxOn', isSfxOn);
        updateToggleUI(sfxToggle, isSfxOn);
    };
    sfxToggle.onclick = toggleSfx;
    bindKeyboardActivate(sfxToggle, toggleSfx);

    // 5. 精靈開關
    updateToggleUI(petToggle, isPetActive);
    const togglePet = () => {
        isPetActive = !isPetActive;
        SafeStorage.setJSON('safeSpacePetActive', isPetActive);
        updateToggleUI(petToggle, isPetActive);
        updatePetVisibility();
    };
    petToggle.onclick = togglePet;
    bindKeyboardActivate(petToggle, togglePet);

    // 6. 略過啟動畫面開關
    if (skipSplashToggle) {
        updateToggleUI(skipSplashToggle, isSkipSplash);
        const toggleSkipSplash = () => {
            isSkipSplash = !isSkipSplash;
            SafeStorage.setJSON('safeSpaceSkipSplash', isSkipSplash);
            updateToggleUI(skipSplashToggle, isSkipSplash);
            const chk = document.getElementById('splash-skip-check');
            if (chk) chk.checked = isSkipSplash;
        };
        skipSplashToggle.onclick = toggleSkipSplash;
        bindKeyboardActivate(skipSplashToggle, toggleSkipSplash);
    }

    // 6b. 純離線系統字體開關（零外部字體連線）
    const offlineFontsToggle = document.getElementById('setting-offline-fonts-toggle');
    if (offlineFontsToggle) {
        let offlineFontsOnly = Boolean(SafeStorage.getJSON('safeSpaceOfflineFontsOnly', false));
        updateToggleUI(offlineFontsToggle, offlineFontsOnly);
        const toggleOfflineFonts = () => {
            offlineFontsOnly = !offlineFontsOnly;
            SafeStorage.setJSON('safeSpaceOfflineFontsOnly', offlineFontsOnly);
            updateToggleUI(offlineFontsToggle, offlineFontsOnly);
            const existingFontLink = document.getElementById('safe-optional-fonts');
            if (offlineFontsOnly && existingFontLink) existingFontLink.remove();
            else if (!offlineFontsOnly) loadOptionalWebFonts();
        };
        offlineFontsToggle.onclick = toggleOfflineFonts;
        bindKeyboardActivate(offlineFontsToggle, toggleOfflineFonts);
    }

    // 7. 介面語言切換（多語系框架預備）
    const langSelect = document.getElementById('setting-lang-select');
    if (langSelect && window.SafeI18n) {
        langSelect.value = window.SafeI18n.getLocale();
        if (langSelect.value !== 'zh-TW') {
            window.SafeI18n.loadLocale(langSelect.value);
        }
        langSelect.addEventListener('change', (e) => {
            window.SafeI18n.loadLocale(e.target.value);
        });
    }

    // 8. 隱私鎖（4 位數＋生物辨識）、問題回報、聲明、離線備份（含加密 .safebox）與塔羅離線圖庫
    const pinBtn = document.getElementById('pin-lock-btn');
    if (pinBtn) pinBtn.onclick = () => window.SafePrivacyLock?.openPinManager();
    const bugBtn = document.getElementById('open-bug-report-btn');
    if (bugBtn) bugBtn.onclick = () => window.SafeSanctuary?.openBugReportModal();
    const roomSafetyBtn = document.getElementById('open-room-safety-btn');
    if (roomSafetyBtn) roomSafetyBtn.onclick = () => window.SafeSanctuary?.openRoomSafetyModal();
    const charterBtn = document.getElementById('open-charter-btn');
    if (charterBtn) charterBtn.onclick = () => window.SafeSanctuary?.openCharterModal();
    const memberBtn = document.getElementById('open-membership-btn');
    if (memberBtn) memberBtn.onclick = () => window.SafeMembership?.openMembershipModal();
    const syncBtn = document.getElementById('cloud-sync-btn');
    if (syncBtn) syncBtn.onclick = () => window.SafeCloudSync?.openSyncModal();
    refreshPinStatusUI();
    initBackupControls();
    initTarotPrecacheControl();
    refreshBackupSummary();

    // 9. 互動式新手教學控制（重看首頁教學 / 重設全部首次教學）
    const replayHomeBtn = document.getElementById('replay-home-tour-btn');
    if (replayHomeBtn) {
        replayHomeBtn.onclick = () => {
            closeSettingsModalSafe();
            const activeFeature = document.getElementById('active-feature-container');
            if (activeFeature && activeFeature.style.display === 'flex' && typeof closeFeatureModal === 'function') {
                closeFeatureModal();
            }
            if (typeof resetAllFilters === 'function') resetAllFilters();
            setHomeDeckCollapsed(false, { persist: false });
            window.scrollTo(0, 0);
            setTimeout(() => {
                window.SafeOnboarding?.show('home', { force: true });
            }, 120);
        };
    }
    const resetToursBtn = document.getElementById('reset-all-tours-btn');
    if (resetToursBtn) {
        resetToursBtn.onclick = () => {
            window.SafeOnboarding?.resetAll();
            const isEn = window.SafeI18n && window.SafeI18n.isEn();
            showSettingsFeedback(isEn
                ? 'All interactive walkthroughs reset! They will guide you again on your next visit.'
                : '已重設全部互動新手教學，下次進入各角落時將再次引導你一步步體驗！');
        };
    }
}

let feedbackTimer = null;
function showSettingsFeedback(message, isError = false) {
    const el = document.getElementById('settings-feedback');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', Boolean(isError));
    el.classList.add('show');
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
        el.classList.remove('show');
    }, 4500);
}

function refreshBackupSummary() {
    const noteEl = document.getElementById('backup-meta-note');
    if (!noteEl) return;
    const count = SafeStorage.listSafeSpaceKeys().length;
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    noteEl.textContent = isEn
        ? `${count} local items saved on this device only. Export JSON anytime to transfer devices.`
        : `目前已在本機保存 ${count} 項個人設定與紀錄（僅存於此裝置，換機前可先匯出備份）。`;
}

function initTarotPrecacheControl() {
    const btn = document.getElementById('precache-tarot-btn');
    if (!btn) return;
    btn.onclick = async () => {
        const isEn = window.SafeI18n && window.SafeI18n.isEn();
        if (window.__SAFE_STANDALONE__) {
            showSettingsFeedback(isEn
                ? 'All 78 Tarot images are already embedded offline in this standalone file!'
                : '單檔離線整合版已完整內建全部 78 張塔羅圖庫！');
            return;
        }
        if (typeof caches === 'undefined') {
            showSettingsFeedback(isEn
                ? 'Offline Cache Storage is unavailable in this browser mode.'
                : '目前瀏覽模式不支援離線快取儲存（建議透過 HTTPS / PWA 開啟）。', true);
            return;
        }
        btn.disabled = true;
        const urls = [];
        for (let i = 0; i <= 21; i++) urls.push(`./images/tarot/ar${String(i).padStart(2, '0')}.jpg`);
        ['wa', 'cu', 'sw', 'pe'].forEach((s) => {
            for (let i = 1; i <= 14; i++) {
                const suf = i === 11 ? 'pa' : i === 12 ? 'kn' : i === 13 ? 'qu' : i === 14 ? 'ki' : String(i).padStart(2, '0');
                urls.push(`./images/tarot/${s}${suf}.jpg`);
            }
        });
        try {
            const cache = await caches.open('safe-space-tarot-offline-v1');
            let done = 0;
            let failed = 0;
            for (let i = 0; i < urls.length; i += 6) {
                const batch = urls.slice(i, i + 6);
                await Promise.allSettled(batch.map(async (u) => {
                    try {
                        const hit = await cache.match(u);
                        if (!hit) await cache.add(u);
                        done++;
                    } catch (e) {
                        failed++;
                    }
                }));
                showSettingsFeedback(isEn
                    ? `Caching offline Tarot deck (${done} / ${urls.length})…`
                    : `正在預先快取塔羅離線圖庫（${done} / ${urls.length}）…`);
            }
            if (done === urls.length) {
                showSettingsFeedback(isEn
                    ? `All ${urls.length} Tarot card images cached for offline readings!`
                    : `已完成 ${urls.length} 張塔羅牌離線快取，飛航模式也能完整占卜！`);
            } else {
                showSettingsFeedback(isEn
                    ? `Cached ${done}/${urls.length} Tarot images (${failed} failed—please check connection and retry).`
                    : `已完成 ${done}/${urls.length} 張快取（有 ${failed} 張暫時離線無法下載，請於連網時重試）。`, true);
            }
        } catch (err) {
            showSettingsFeedback(isEn ? 'Could not complete offline Tarot cache.' : '塔羅離線快取未完成，請確認網路後再試。', true);
        } finally {
            btn.disabled = false;
        }
    };
}

function refreshPinStatusUI() {
    const lbl = document.getElementById('pin-lock-label');
    if (!lbl) return;
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    const on = Boolean(window.SafePrivacyLock && window.SafePrivacyLock.hasPin());
    const bio = Boolean(on && window.SafePrivacyLock && window.SafePrivacyLock.isBiometricEnabled && window.SafePrivacyLock.isBiometricEnabled());
    lbl.textContent = on
        ? (bio
            ? (isEn ? 'Privacy Lock: PIN + Biometrics ON' : '隱私鎖：已啟用（含指紋／臉部）')
            : (isEn ? 'Privacy PIN Lock: ON' : '隱私鎖：已啟用'))
        : (isEn ? 'Privacy Lock (PIN + Biometrics)' : '隱私鎖（4 位數＋指紋／臉部）');
}
window.refreshPinStatusUI = refreshPinStatusUI;

function promptSafePassphrase({ title, body, confirmLabel, showMediaOption = false }) {
    return new Promise((resolve) => {
        const existing = document.getElementById('safe-pass-modal');
        if (existing) existing.remove();
        const isEn = window.SafeI18n && window.SafeI18n.isEn();
        const ov = document.createElement('div');
        ov.id = 'safe-pass-modal';
        ov.className = 'safe-confirm-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.innerHTML = `
            <div class="safe-confirm-card">
                <h3 class="safe-confirm-title">${escapeHTML(title)}</h3>
                <p class="safe-confirm-body">${escapeHTML(body)}</p>
                <input type="password" id="safe-pass-inp" class="sh-input" placeholder="${isEn ? 'Enter passphrase (4+ chars)' : '請輸入自訂加密密碼（至少 4 字）'}" style="margin-bottom:10px;">
                ${showMediaOption ? `
                    <label class="sh-chk-pill" style="margin-bottom:12px;justify-content:flex-start;width:100%;box-sizing:border-box;">
                        <input type="checkbox" id="safe-pass-media" checked>
                        <span>${isEn ? 'Include full-res artwork & custom voice clips' : '一併封裝塗鴉無損原圖與自訂真人語音'}</span>
                    </label>
                ` : ''}
                <div class="safe-confirm-actions">
                    <button type="button" class="safe-confirm-btn cancel" id="sp-cancel">${isEn ? 'Cancel' : '取消'}</button>
                    <button type="button" class="safe-confirm-btn ok" id="sp-ok">${escapeHTML(confirmLabel)}</button>
                </div>
            </div>
        `;
        let releaseTrap = null;
        let settled = false;
        const finish = (v) => {
            if (settled) return;
            settled = true;
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (ov.parentNode) ov.remove();
            resolve(v);
        };
        ov._safeClose = () => finish(null);
        ov.querySelector('#sp-cancel').onclick = () => finish(null);
        ov.onclick = (e) => { if (e.target === ov) finish(null); };
        const inp = ov.querySelector('#safe-pass-inp');
        const submit = () => {
            const val = inp.value.trim();
            if (val.length < 4) {
                inp.style.borderColor = '#D67D68';
                inp.focus();
                return;
            }
            if (showMediaOption) {
                const inc = Boolean(ov.querySelector('#safe-pass-media')?.checked);
                finish({ passphrase: val, includeMedia: inc });
            } else {
                finish(val);
            }
        };
        ov.querySelector('#sp-ok').onclick = submit;
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov, () => finish(null)) : null;
        inp.focus();
    });
}

async function deliverBackupFile(text, filename, mime = 'application/json;charset=utf-8') {
    const ua = (navigator && navigator.userAgent) || '';
    const isIOSOrWebView = /iPad|iPhone|iPod/i.test(ua) || /(Line|Instagram|FBAN|FBAV|MicroMessenger)/i.test(ua);
    const blob = new Blob([text], { type: mime });
    if (isIOSOrWebView && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
        try {
            const f = new File([blob], filename, { type: mime });
            if (navigator.canShare({ files: [f] })) {
                await navigator.share({ files: [f], title: filename });
                return 'shared';
            }
        } catch (e) {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
}

function initBackupControls() {
    const exportBtn = document.getElementById('export-backup-btn');
    const exportEncBtn = document.getElementById('export-encrypted-btn');
    const importBtn = document.getElementById('import-backup-btn');
    const fileInput = document.getElementById('import-backup-file');

    if (exportBtn) {
        exportBtn.onclick = async () => {
            const isEn = window.SafeI18n && window.SafeI18n.isEn();
            const payload = SafeStorage.exportSafeSpaceBackup();
            const d = new Date();
            const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
            const fname = `safe-space-backup-${ymd}.json`;
            await deliverBackupFile(JSON.stringify(payload, null, 2), fname);
            showSettingsFeedback(isEn
                ? `Exported ${payload.keyCount} items (${fname}).`
                : `已匯出 ${payload.keyCount} 項資料備份檔（${fname}）。`);
        };
    }

    if (exportEncBtn) {
        exportEncBtn.onclick = async () => {
            const isEn = window.SafeI18n && window.SafeI18n.isEn();
            const hasStrong = Boolean(window.SafeCryptoBackup && window.SafeCryptoBackup.hasSubtle && window.SafeCryptoBackup.hasSubtle());
            const ans = await promptSafePassphrase({
                title: isEn ? 'Encrypt Backup (.safebox)' : '建立端對端加密備份 (.safebox)',
                body: hasStrong
                    ? (isEn
                        ? 'Set a passphrase to encrypt your backup locally with AES-256-GCM before saving to iCloud / Drive. Remember this passphrase—Safe Space cannot recover it.'
                        : '請設定一組專屬密碼，檔案將先於本機以 AES-256-GCM 加密後再匯出，可安心存到雲端硬碟。請務必牢記密碼！')
                    : (isEn
                        ? 'Notice: In offline file:// mode without HTTPS WebCrypto, this device uses lightweight local obfuscation (LOCAL-XOR-V1) instead of AES-256-GCM. Open via HTTPS for full AES-256-GCM.'
                        : '提醒：目前為非 HTTPS 本機檔案模式，瀏覽器停用 WebCrypto，將改採輕量本機混淆格式（LOCAL-XOR-V1，非正式 AES-256-GCM）。請於 HTTPS PWA 取得完整軍規加密。'),
                confirmLabel: isEn ? 'Encrypt & Save' : '加密並匯出',
                showMediaOption: true
            });
            if (!ans || !ans.passphrase) return;
            try {
                const payload = await SafeStorage.exportSafeSpaceBackupFull({ includeMedia: ans.includeMedia });
                const box = await window.SafeCryptoBackup.encryptPayload(payload, ans.passphrase);
                const d = new Date();
                const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
                const fname = `safe-space-encrypted-${ymd}.safebox`;
                await deliverBackupFile(JSON.stringify(box, null, 2), fname);
                const mediaNote = payload.mediaCount ? (isEn ? ` + ${payload.mediaCount} media` : ` + ${payload.mediaCount} 份原圖/錄音`) : '';
                showSettingsFeedback(isEn
                    ? `Encrypted ${payload.keyCount} items${mediaNote} (${box.alg}) -> ${fname}`
                    : `已完成本機加密（${box.alg}，共 ${payload.keyCount} 項${mediaNote}）並匯出 .safebox！`);
            } catch (err) {
                showSettingsFeedback(isEn ? 'Encryption failed.' : '加密匯出失敗，請再試一次。', true);
            }
        };
    }

    if (importBtn && fileInput) {
        importBtn.onclick = () => {
            fileInput.value = '';
            fileInput.click();
        };
        fileInput.onchange = (e) => {
            const isEn = window.SafeI18n && window.SafeI18n.isEn();
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async () => {
                let parsed;
                try {
                    parsed = JSON.parse(String(reader.result || ''));
                } catch (err) {
                    showSettingsFeedback(isEn ? 'Backup file is corrupted and cannot be parsed.' : '備份檔案格式損毀，無法解析。', true);
                    return;
                }
                if (parsed && parsed.format === 'safebox-e2ee') {
                    const pass = await promptSafePassphrase({
                        title: isEn ? 'Unlock Encrypted Backup' : '解密 .safebox 加密備份檔',
                        body: isEn
                            ? 'Enter the passphrase you used when creating this encrypted Safe Space backup.'
                            : '請輸入建立此加密備份檔時設定的密碼以於本機解密。',
                        confirmLabel: isEn ? 'Unlock' : '解密'
                    });
                    if (!pass) return;
                    try {
                        parsed = await window.SafeCryptoBackup.decryptPayload(parsed, pass);
                    } catch (err) {
                        showSettingsFeedback(isEn ? 'Wrong passphrase or unsupported encrypted file.' : '密碼錯誤或檔案無法解密，請再確認。', true);
                        return;
                    }
                }
                if (!parsed || parsed.app !== 'Safe Space' || !parsed.entries || typeof parsed.entries !== 'object') {
                    showSettingsFeedback(isEn ? 'This is not a valid Safe Space backup file.' : '這不是有效的平安空間備份檔。', true);
                    return;
                }
                const validCount = Object.keys(parsed.entries).filter((k) => SafeStorage.isSafeSpaceKey(k)).length;
                if (validCount === 0) {
                    showSettingsFeedback(isEn ? 'No restorable Safe Space entries found in this file.' : '備份檔案內沒有可還原的紀錄。', true);
                    return;
                }
                const dateLabel = parsed.exportedAt ? new Date(parsed.exportedAt).toLocaleDateString(isEn ? 'en-US' : 'zh-TW') : (isEn ? 'unknown date' : '未知日期');
                const ok = await window.SafeUI.confirm({
                    title: isEn ? 'Restore Backup?' : '還原平安空間備份？',
                    body: isEn
                        ? `Restore Safe Space backup from ${dateLabel} (${validCount} items)?\nThis will replace current settings and records on this device.`
                        : `確定要還原 ${dateLabel} 的平安空間備份（共 ${validCount} 項資料）嗎？\n這將覆蓋本裝置目前的設定與紀錄。`,
                    confirmLabel: isEn ? 'Restore' : '確認還原',
                    cancelLabel: isEn ? 'Cancel' : '取消'
                });
                if (!ok) return;

                const result = await SafeStorage.importSafeSpaceBackupFull(parsed);
                if (!result.ok) {
                    showSettingsFeedback(result.error || (isEn ? 'Restore failed. Please try again.' : '還原失敗，請稍後再試。'), true);
                    return;
                }
                const mNote = result.mediaRestored ? (isEn ? ` + ${result.mediaRestored} media` : ` + ${result.mediaRestored} 份原圖/錄音`) : '';
                showSettingsFeedback(isEn
                    ? `Restored ${result.restoredCount} items${mNote}! Reloading Safe Space…`
                    : `已成功還原 ${result.restoredCount} 項資料${mNote}，正在重新整理空間…`);
                setTimeout(() => location.reload(), 900);
            };
            reader.onerror = () => showSettingsFeedback(isEn ? 'Error reading the backup file.' : '讀取備份檔時發生錯誤。', true);
            reader.readAsText(file, 'utf-8');
        };
    }
}

function updateToggleUI(el, isActive) {
    el.classList.toggle('active', Boolean(isActive));
    el.setAttribute('aria-checked', String(Boolean(isActive)));
}

let settingsCloseTimer = null;
let releaseSettingsTrap = null;

function closeSettingsModalSafe() {
    clearTimeout(settingsCloseTimer);
    if (releaseSettingsTrap) { releaseSettingsTrap(); releaseSettingsTrap = null; }
    settingsModal.classList.remove('show');
    settingsCloseTimer = setTimeout(() => {
        if (!settingsModal.classList.contains('show')) settingsModal.style.display = 'none';
    }, 300);
}
window.closeSettingsModalSafe = closeSettingsModalSafe;

function openSettings() {
    if (window.SafePrivacyLock && typeof window.SafePrivacyLock.isSosOnlyLocked === 'function' && window.SafePrivacyLock.isSosOnlyLocked()) {
        window.SafePrivacyLock.showLockScreen();
        return;
    }
    clearTimeout(settingsCloseTimer);
    window.SafeOnboarding?.close(null, false);
    refreshBackupSummary();
    settingsModal.style.display = 'flex';
    void settingsModal.offsetWidth;
    settingsModal.classList.add('show');
    if (releaseSettingsTrap) releaseSettingsTrap();
    releaseSettingsTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(settingsModal) : null;
    // 推入歷史紀錄以支援返回鍵關閉（file:// 與 content:// 降級保護）
    try { history.pushState({ type: 'settings' }, null, '#settings'); } catch (e) {}
}

function closeSettings(e) {
    if(e.target === settingsModal) {
        if (history.state && history.state.type === 'settings') history.back();
        else closeSettingsModalSafe();
    }
}

function toggleSettings() {
    if(settingsModal.classList.contains('show')) {
        if (history.state && history.state.type === 'settings') history.back();
        else closeSettingsModalSafe();
    } else {
        openSettings();
    }
}

async function resetAppData() {
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    const ok = await window.SafeUI.confirm({
        title: isEn ? 'Reset All Local Data?' : '確定要重置所有資料嗎？',
        body: isEn
            ? 'This will permanently clear all Safe Space settings, favorites, journals, blooms, and pet progress on this device.\nTip: Export a JSON backup first if you want to keep a copy.'
            : '這將永久清除本裝置上的所有設定、收藏、塔羅日記、生態瓶花朵與麵糰養成紀錄。\n建議重置前先點上方「匯出備份」留存一份！',
        confirmLabel: isEn ? 'Reset Everything' : '確定清除',
        cancelLabel: isEn ? 'Keep My Data' : '保留資料',
        danger: true,
        delaySec: 2
    });
    if (ok) {
        SafeStorage.clearSafeSpace();
        if (window.SafeMediaDB) { try { await window.SafeMediaDB.clear(); } catch (e) {} }
        location.reload();
    }
}

// --- 核心互動邏輯 ---
function renderMoodButtons() {
    moodGrid.innerHTML = '';
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    moodOptions.forEach(mood => {
        const label = (isEn && mood.labelEn) ? mood.labelEn : mood.label;
        const btn = document.createElement('div');
        btn.className = 'mood-card';
        btn.dataset.id = mood.id;
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('aria-pressed', 'false');
        btn.onclick = () => toggleMood(mood.id);
        bindKeyboardActivate(btn, () => toggleMood(mood.id));
        btn.innerHTML = `
            ${getMoodIcon(mood.id)}
            <div class="mood-label">${label}</div>
        `;
        btn.style.setProperty('--mood-color', mood.color);
        moodGrid.appendChild(btn);
    });
}

function updateResults() {
    // 更新按鈕樣式
    document.querySelectorAll('.mood-card').forEach(btn => {
        const id = btn.dataset.id;
        const moodData = moodOptions.find(m => m.id === id);
        const isSelected = selectedMoods.has(id);
        btn.setAttribute('aria-pressed', String(isSelected));
        if(isSelected) {
            btn.classList.add('active');
            btn.style.borderColor = moodData.color;
        } else {
            btn.classList.remove('active');
            btn.style.borderColor = 'transparent';
        }
    });

    // 更新收藏按鈕
    favFabBtn.classList.toggle('active', isFavFilterActive);
    favFabBtn.setAttribute('aria-pressed', String(isFavFilterActive));
    syncHomeDockState();

    // 篩選邏輯（支援中英文、同義異體字、心情詞彙與多詞搜尋；搜尋時一併包含已隱藏空間並標示）
    const hiddenRooms = window.SafeSanctuary && typeof window.SafeSanctuary.getHiddenRooms === 'function'
        ? window.SafeSanctuary.getHiddenRooms()
        : [];
    const hiddenSet = new Set(hiddenRooms);
    const searchPool = searchKeyword === ''
        ? featuresDB.filter((item) => !hiddenSet.has(item.id) || item.id === 'sos')
        : featuresDB.slice();
    const keywordMatches = searchKeyword === ''
        ? searchPool
        : searchPool.filter((item) => featureMatchesQuery(item, searchKeyword));
    const filtered = keywordMatches.filter((item) => {
        const itemMoodsSet = new Set(item.moods);
        const hasMoodIntersection = [...selectedMoods].some(mood => itemMoodsSet.has(mood));
        const matchMood = selectedMoods.size === 0 || hasMoodIntersection;
        const matchFav = !isFavFilterActive || favorites.includes(item.id);
        return matchMood && matchFav;
    });
    renderSearchInstantResults(filtered, keywordMatches, hiddenSet);
    renderFeatures(filtered, hiddenRooms.length, hiddenSet);
}

const SEARCH_CHAR_MAP = {
    '糰': '團', '紓': '舒', '癒': '育', '臺': '台', '裏': '裡', '着': '著',
    '压': '壓', '虑': '慮', '气': '氣', '恼': '惱', '烦': '煩', '罗': '羅',
    '画': '畫', '猫': '貓', '疗': '療', '愈': '育', '缓': '緩', '静': '靜',
    '转': '轉', '弯': '彎', '话': '話', '爱': '愛', '宠': '寵', '练': '練',
    '习': '習', '护': '護', '顾': '顧', '绪': '緒', '觉': '覺', '帮': '幫',
    '欢': '歡', '乐': '樂', '书': '書', '问': '問', '动': '動', '难': '難',
    '过': '過', '累': '累', '脑': '腦', '涂': '塗', '鸦': '鴉', '运': '運'
};

function normalizeSearchText(str) {
    return String(str || '')
        .toLowerCase()
        .replace(/[\u3000\s,，、。．.\/\\\-_·・|()（）「」『』\[\]!?！？:：]+/g, ' ')
        .replace(/./g, (ch) => SEARCH_CHAR_MAP[ch] || ch)
        .trim();
}

function getFeatureSearchHaystack(item) {
    const moodLabels = (item.moods || []).map((mid) => {
        if (typeof moodOptions === 'undefined') return mid;
        const m = moodOptions.find((x) => x.id === mid);
        return m ? `${m.id} ${m.label} ${m.labelEn || ''}` : mid;
    }).join(' ');
    return normalizeSearchText([
        item.name,
        item.nameEn || '',
        item.tag,
        item.tagEn || '',
        item.keywords || '',
        moodLabels
    ].join(' '));
}

function featureMatchesQuery(item, rawQuery) {
    const normQ = normalizeSearchText(rawQuery);
    if (!normQ) return true;
    const hay = getFeatureSearchHaystack(item);
    const compactHay = hay.replace(/\s+/g, '');
    const tokens = normQ.split(' ').filter(Boolean);
    return tokens.every((tok) => {
        if (hay.includes(tok) || compactHay.includes(tok)) return true;
        // 支援中文複合詞前綴匹配（如「塔羅牌」命中「塔羅」、「深呼吸」命中「呼吸」）
        if (tok.length >= 2 && /[\u4e00-\u9fff]/.test(tok)) {
            for (let i = 0; i <= tok.length - 2; i++) {
                const sub = tok.slice(i, i + 2);
                if (compactHay.includes(sub)) return true;
            }
        }
        return false;
    });
}

function renderSearchInstantResults(filtered, keywordOnlyMatches, hiddenSet = new Set()) {
    const box = document.getElementById('search-instant-results');
    const clearBtn = document.getElementById('search-clear-btn');
    const countBadge = document.getElementById('search-count-badge');
    const hasText = Boolean(searchInput && searchInput.value.trim().length > 0);
    const isEn = window.SafeI18n && window.SafeI18n.isEn();

    if (searchInput) searchInput.classList.toggle('has-value', hasText);
    if (clearBtn) clearBtn.hidden = !hasText;
    if (countBadge) {
        if (searchKeyword) {
            countBadge.textContent = isEn ? `${filtered.length} found` : `${filtered.length} 個`;
            countBadge.hidden = false;
        } else {
            countBadge.hidden = true;
            countBadge.textContent = '';
        }
    }
    if (!box) return;
    if (!searchKeyword) {
        box.hidden = true;
        box.innerHTML = '';
        return;
    }

    if (filtered.length === 0) {
        const extra = keywordOnlyMatches.length > 0
            ? `<button type="button" class="sir-relax-btn" id="sir-relax-btn">${isEn ? `Show ${keywordOnlyMatches.length} match(es) across all rooms` : `顯示全部空間中符合的 ${keywordOnlyMatches.length} 個結果`}</button>`
            : '';
        box.innerHTML = `
            <div class="sir-empty">
                <span>${isEn ? `No matching rooms for "${escapeHTML(searchKeyword)}"` : `找不到符合「${escapeHTML(searchKeyword)}」的空間`}</span>
                ${extra}
            </div>`;
        box.hidden = false;
        const relaxBtn = box.querySelector('#sir-relax-btn');
        if (relaxBtn) {
            relaxBtn.onclick = () => {
                selectedMoods.clear();
                setFavFilterActive(false);
                updateResults();
            };
        }
        return;
    }

    box.innerHTML = `
        <div class="sir-list">
            ${filtered.slice(0, 8).map((f) => {
                const name = (isEn && f.nameEn) ? f.nameEn : f.name;
                const tag = (isEn && f.tagEn) ? f.tagEn : f.tag;
                const isHiddenRoom = hiddenSet.has(f.id) && f.id !== 'sos';
                const hiddenPill = isHiddenRoom
                    ? `<span class="sir-hidden-pill">${isEn ? 'Hidden' : '已隱藏'}</span>`
                    : '';
                return `<button type="button" class="sir-item ${isHiddenRoom ? 'is-hidden-room' : ''}" data-sir-id="${escapeHTML(f.id)}">
                    <span class="sir-ico">${getFeatureIcon(f.id)}</span>
                    <span class="sir-meta">
                        <span class="sir-name-row"><span class="sir-name">${escapeHTML(name)}</span>${hiddenPill}</span>
                        <span class="sir-tag">${escapeHTML(tag)}</span>
                    </span>
                </button>`;
            }).join('')}
        </div>`;
    box.hidden = false;
    box.querySelectorAll('[data-sir-id]').forEach((btn) => {
        btn.onclick = () => {
            const feat = featuresDB.find((x) => x.id === btn.dataset.sirId);
            if (feat) {
                if (searchInput) searchInput.blur();
                window.SafeFX?.ripple(btn, '#7A9F6E', 64);
                openFeature(feat);
            }
        };
    });
}

function renderFeatures(list, hiddenCount = 0, hiddenSet = new Set()) {
    toolboxEl.innerHTML = '';
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    if (list.length === 0) {
        toolboxEl.innerHTML = `
            <div style="grid-column:1 / -1; text-align:center; padding:30px 16px; color:var(--text-sub); font-weight:700; display:flex; flex-direction:column; align-items:center; gap:10px;">
                ${SafeIcons.svg('leaf', 32)}
                <span>${isEn ? 'Nothing matches right now' : '目前沒有符合條件的空間'}</span>
                <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                    ${(searchKeyword || selectedMoods.size > 0 || isFavFilterActive) ? `<button type="button" class="home-hidden-btn" id="home-empty-clear-btn">${isEn ? 'Clear Filters' : '清除篩選'}</button>` : ''}
                    ${hiddenCount > 0 ? `<button type="button" class="home-hidden-btn" id="home-empty-restore-btn">${isEn ? `Manage ${hiddenCount} Hidden Rooms` : `恢復已隱藏的 ${hiddenCount} 個空間`}</button>` : ''}
                </div>
            </div>`;
        const clr = toolboxEl.querySelector('#home-empty-clear-btn');
        if (clr) clr.onclick = () => {
            searchKeyword = '';
            if (searchInput) searchInput.value = '';
            selectedMoods.clear();
            setFavFilterActive(false);
            updateResults();
        };
        const rst = toolboxEl.querySelector('#home-empty-restore-btn');
        if (rst) rst.onclick = () => window.SafeSanctuary?.openRoomSafetyModal();
        return;
    }
    list.forEach((feature, idx) => {
        const isFav = favorites.includes(feature.id);
        const isHiddenRoom = hiddenSet.has(feature.id) && feature.id !== 'sos';
        const displayName = (isEn && feature.nameEn) ? feature.nameEn : feature.name;
        const displayTag = (isEn && feature.tagEn) ? feature.tagEn : feature.tag;
        const wrap = document.createElement('div');
        wrap.className = 'feature-card' + (isHiddenRoom ? ' is-hidden-match' : '');
        wrap.style.setProperty('--card-i', String(Math.min(idx, 14)));
        wrap.innerHTML = `
            <button type="button" class="feature-card-hit" aria-label="${escapeHTML(displayName)}: ${escapeHTML(displayTag)}">
                <div class="card-visual">${getFeatureIcon(feature.id)}</div>
                <div class="card-title">${displayName}</div>
                <div class="card-tag">${isHiddenRoom ? `<span class="sir-hidden-pill">${isEn ? 'Hidden' : '已隱藏'}</span> ` : ''}${displayTag}</div>
            </button>
            <button type="button" class="card-fav-btn ${isFav ? 'is-active' : ''}" aria-label="${isFav ? (isEn ? 'Unfavorite' : '取消收藏') : (isEn ? 'Favorite' : '加入收藏')} ${escapeHTML(displayName)}" aria-pressed="${isFav}">
                ${isFav ? SafeIcons.svg('heartFilled', 18) : SafeIcons.svg('heart', 18)}
            </button>
        `;
        const hitBtn = wrap.querySelector('.feature-card-hit');
        const favBtnEl = wrap.querySelector('.card-fav-btn');
        favBtnEl.addEventListener('click', (e) => toggleCardFav(e, feature.id));
        hitBtn.addEventListener('click', () => {
            window.SafeFX?.ripple(wrap, '#7A9F6E', 78);
            openFeature(feature);
        });
        if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
            window.SafeFX?.attachTilt(wrap, 4.5);
        }
        toolboxEl.appendChild(wrap);
    });
    if (hiddenCount > 0) {
        const note = document.createElement('div');
        note.className = 'home-hidden-note';
        note.innerHTML = `
            <span>${isEn ? `${hiddenCount} room(s) gently hidden for emotional comfort.` : `已為你溫柔隱藏 ${hiddenCount} 個空間（可隨時恢復顯示）。`}</span>
            <button type="button" class="home-hidden-btn" id="home-manage-hidden-btn">${isEn ? 'Manage Rooms' : '管理顯示空間'}</button>
        `;
        const manageBtn = note.querySelector('#home-manage-hidden-btn');
        if (manageBtn) manageBtn.onclick = () => window.SafeSanctuary?.openRoomSafetyModal();
        toolboxEl.appendChild(note);
    }
}

function toggleMood(moodId) {
    const added = !selectedMoods.has(moodId);
    const inHomeTour = Boolean(document.getElementById('safe-onboard-backdrop'));
    if (added) {
        selectedMoods.add(moodId);
        // Never pollute clinical mood weather log during interactive onboarding practice
        if (!inHomeTour) window.SafeSanctuary?.recordMood(moodId);
    } else {
        selectedMoods.delete(moodId);
    }
    const btn = document.querySelector(`.mood-card[data-id="${moodId}"]`);
    const md = moodOptions.find(m => m.id === moodId);
    if (added && btn && md) {
        window.SafeFX?.burst(btn, { count: 9, shape: ['star', 'petal'], colors: [md.color, '#F4DC9A', '#7A9F6E'], speed: 3.1, ringRadius: 40 });
    }
    ensureHistoryState();
    updateResults();
}

function setFavFilterActive(active) {
    isFavFilterActive = Boolean(active);
    SafeStorage.setJSON('safeSpaceFavFilterActive', isFavFilterActive);
}

function toggleFavFilter() {
    setFavFilterActive(!isFavFilterActive);
    if (isFavFilterActive && favFabBtn) {
        window.SafeFX?.burst(favFabBtn, { count: 10, shape: 'petal', colors: ['#D67D68', '#F4DC9A', '#F4C4B8'], speed: 3.2 });
    }
    ensureHistoryState();
    updateResults();
}

function toggleCardFav(event, id) {
    event.stopPropagation();
    if (favorites.includes(id)) favorites = favorites.filter(favId => favId !== id);
    else favorites.push(id);
    SafeStorage.setJSON('safeSpaceFavs', favorites);

    window.triggerHaptic?.(10);
    const isNowFav = favorites.includes(id);
    if (isNowFav && event.currentTarget) {
        window.SafeFX?.burst(event.currentTarget, { count: 10, shape: ['star', 'petal'], colors: ['#D67D68', '#F4DC9A', '#F4C4B8'], speed: 3.0, ringRadius: 34 });
    }

    if(isFavFilterActive) updateResults();
    else {
        const btn = event.currentTarget;
        btn.innerHTML = isNowFav ? SafeIcons.svg('heartFilled', 18) : SafeIcons.svg('heart', 18);
        btn.classList.toggle('is-active', isNowFav);
        btn.setAttribute('aria-pressed', String(isNowFav));
    }
}

let isSearchComposing = false;
const ZHUYIN_ONLY_RE = /^[\u3100-\u312F\u02D9\u02CA\u02C7\u02CB\s]+$/;

function scrollSearchBarToTop() {
    const sc = document.getElementById('search-container');
    if (!sc) return;
    const rect = sc.getBoundingClientRect();
    // 若搜尋列距離頂部超過 36px，平滑捲動至畫面最上方，讓鍵盤上方留出完整空間一眼看到結果
    if (rect.top > 36 || rect.top < 0) {
        const targetY = Math.max(0, (window.scrollY || window.pageYOffset || 0) + rect.top - 12);
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: targetY, behavior: reduced ? 'auto' : 'smooth' });
    }
}

function commitSearchInput(rawVal) {
    // 僅移除尚未選字的注音符號，保留已成形的中文字／英文／數字（修正 Samsung / Gboard 單字組字底線狀態下不觸發搜尋）
    const cleaned = String(rawVal || '').replace(/[\u3100-\u312F\u02D9\u02CA\u02C7\u02CB]/g, '').trim();
    searchKeyword = cleaned;
    updateResults();
    if (cleaned) scrollSearchBarToTop();
}

if (searchInput) {
    searchInput.addEventListener('focus', () => {
        setTimeout(scrollSearchBarToTop, 160);
    });
    searchInput.addEventListener('compositionstart', () => {
        isSearchComposing = true;
    });
    searchInput.addEventListener('compositionend', (e) => {
        isSearchComposing = false;
        commitSearchInput(e.target.value);
    });
    searchInput.addEventListener('input', (e) => {
        const val = e.target.value;
        const clearBtn = document.getElementById('search-clear-btn');
        const hasText = val.trim().length > 0;
        searchInput.classList.toggle('has-value', hasText);
        if (clearBtn) clearBtn.hidden = !hasText;
        // 若整個字串只是尚未選字的純注音（如 ㄎㄚˇ），先等待選字；若已出現中文字（如「卡」）即使仍在底線組字中仍立即搜尋
        if (hasText && ZHUYIN_ONLY_RE.test(val)) return;
        commitSearchInput(val);
    });
    searchInput.addEventListener('change', (e) => {
        isSearchComposing = false;
        commitSearchInput(e.target.value);
    });
    searchInput.addEventListener('search', (e) => {
        isSearchComposing = false;
        commitSearchInput(e.target.value);
    });
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !isSearchComposing && !e.isComposing) {
            e.preventDefault();
            commitSearchInput(searchInput.value);
            searchInput.blur();
            const instant = document.getElementById('search-instant-results');
            const target = (instant && !instant.hidden) ? instant : document.getElementById('toolbox');
            if (target && typeof target.scrollIntoView === 'function') {
                target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    });
}

const searchClearBtnEl = document.getElementById('search-clear-btn');
if (searchClearBtnEl) {
    searchClearBtnEl.addEventListener('click', () => {
        isSearchComposing = false;
        searchKeyword = '';
        if (searchInput) {
            searchInput.value = '';
            searchInput.focus();
        }
        updateResults();
    });
}

function resetAllFilters() {
    selectedMoods.clear();
    setFavFilterActive(false);
    searchKeyword = "";
    if (searchInput) searchInput.value = "";
    updateResults();
}

function ensureHistoryState() {
    const activeModal = document.getElementById('active-feature-container');
    const isModalOpen = activeModal && activeModal.style.display === 'flex';
    if (window.location.hash !== '#filter' && !isModalOpen) {
        try { history.pushState({ type: 'filter' }, null, '#filter'); } catch (e) {}
    }
}

// 啟動
initApp();
