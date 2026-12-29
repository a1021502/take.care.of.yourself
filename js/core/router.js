/*
 * Safe Space - Feature Modal Router, Lazy Asset Loader & History Controller
 */

const FEATURE_ASSETS = Object.freeze({
    dbt_cards:   { css: './css/features/dbt-cards.css',   js: './js/features/dbt-cards.js',   data: './js/data/dbt-cards-bank.json' },
    answer_book: { css: './css/features/answer-book.css', js: './js/features/answer-book.js' },
    tarot:       { css: './css/features/tarot.css',       js: './js/features/tarot.js',       data: './js/data/tarot-deck.json' },
    quotes:      { css: './css/features/quotes.css',      js: './js/features/quotes.js',      data: './js/data/quotes-bank.json' },
    questions:   { css: './css/features/questions.css',   js: './js/features/questions.js',   data: './js/data/questions-routes-bank.json' },
    jokes:       {
        css: './css/features/jokes.css',
        js: ['./js/features/jokes/buddy-avatars.js', './js/features/jokes.js'],
        data: './js/data/jokes-bank.json'
    },
    animals:     {
        css: './css/features/animals.css',
        js: [
            './js/features/animals/nursery-svg.js',
            './js/features/animals/nursery-ui.js',
            './js/features/animals/gallery.js',
            './js/features/animals.js'
        ],
        data: './js/data/animals-sanctuary-bank.json',
        extraData: { animals_cdn: './js/data/animals-cdn-manifest.json' }
    },
    tasks:       { css: './css/features/tasks.css',       js: './js/features/tasks.js',       data: './js/data/tasks-flora-bank.json' },
    breathing:   {
        css: './css/features/breathing.css',
        js: './js/features/breathing.js',
        extraData: { voice_pack: './js/data/voice-pack-manifest.json' }
    },
    clicker:     {
        css: './css/features/clicker.css',
        js: [
            './js/features/clicker/toys-tactile.js',
            './js/features/clicker/toy-dough.js',
            './js/features/clicker/toy-zen.js',
            './js/features/clicker/toy-marbles.js',
            './js/features/clicker.js'
        ],
        data: './js/data/clicker-studio-bank.json'
    },
    whiteboard:  { css: './css/features/whiteboard.css',  js: './js/features/whiteboard.js' },
    conveyor:    { css: './css/features/conveyor.css',    js: './js/features/conveyor.js' },
    worry_jar:   { css: './css/features/worry-jar.css',   js: './js/features/worry-jar.js' },
    sos:         { css: './css/features/sos.css',         js: './js/features/sos.js' }
});

const modal = document.getElementById('active-feature-container');
const featureTitle = document.getElementById('feature-title-display');
const contentArea = document.getElementById('feature-content-area');
window.currentFeatureBack = null;
window.currentFeatureCleanup = null;
window.FEATURE_ASSETS = FEATURE_ASSETS;

let savedHomeScrollY = 0;
let activeLoadToken = 0;
let releaseFeatureTrap = null;
const loadedCssPromises = new Map();
const loadedJsPromises = new Map();
const settledCss = new Set();

function getRendererName(featureId) {
    const featureName = String(featureId || '')
        .toLowerCase()
        .replace(/_(\w)/g, (all, letter) => letter.toUpperCase())
        .replace(/^\w/, c => c.toUpperCase());
    return `render${featureName}`;
}

function loadStylesheetOnce(href) {
    if (!href) return Promise.resolve();
    if (loadedCssPromises.has(href)) return loadedCssPromises.get(href);
    const existing = document.querySelector(`link[rel="stylesheet"][href="${href}"]`);
    if (existing) {
        settledCss.add(href);
        const resolved = Promise.resolve();
        loadedCssPromises.set(href, resolved);
        return resolved;
    }
    const promise = new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = () => {
            settledCss.add(href);
            resolve();
        };
        link.onerror = () => {
            link.remove();
            loadedCssPromises.delete(href);
            reject(new Error(`Failed to load stylesheet: ${href}`));
        };
        document.head.appendChild(link);
    });
    loadedCssPromises.set(href, promise);
    return promise;
}

function loadScriptOnce(src) {
    if (!src) return Promise.resolve();
    if (loadedJsPromises.has(src)) return loadedJsPromises.get(src);
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
        const resolved = Promise.resolve();
        loadedJsPromises.set(src, resolved);
        return resolved;
    }
    const promise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = () => resolve();
        script.onerror = () => {
            script.remove();
            loadedJsPromises.delete(src);
            reject(new Error(`Failed to load script: ${src}`));
        };
        document.body.appendChild(script);
    });
    loadedJsPromises.set(src, promise);
    return promise;
}

function loadScriptsOrdered(jsSpec) {
    if (!jsSpec) return Promise.resolve();
    const list = Array.isArray(jsSpec) ? jsSpec : [jsSpec];
    return list.reduce((chain, src) => chain.then(() => loadScriptOnce(src)), Promise.resolve());
}

function ensureFeatureLoaded(featureId) {
    const assets = FEATURE_ASSETS[featureId];
    if (!assets) return Promise.resolve();
    const tasks = [
        loadStylesheetOnce(assets.css),
        loadScriptsOrdered(assets.js)
    ];
    if (assets.data && window.SafeData) {
        tasks.push(window.SafeData.load(featureId, assets.data));
    }
    if (assets.extraData && window.SafeData) {
        Object.entries(assets.extraData).forEach(([key, url]) => {
            tasks.push(window.SafeData.load(key, url).catch(() => null));
        });
    }
    return Promise.all(tasks);
}

function prefetchFeatureAssets(featureId) {
    ensureFeatureLoaded(featureId).catch(() => {});
}

function getLocalizedFeatureName(feature) {
    if (!feature) return '';
    if (window.SafeI18n && window.SafeI18n.isEn() && feature.nameEn) {
        return feature.nameEn;
    }
    return feature.name || '';
}

function renderLoadingPlaceholder(featureName) {
    const safeName = typeof escapeHTML === 'function' ? escapeHTML(featureName) : featureName;
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    const loadingMsg = isEn ? `Preparing "${safeName}" for you…` : `正在為你佈置「${safeName}」…`;
    contentArea.innerHTML = `
        <div class="feature-loading-state">
            <svg class="feature-loading-dough" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                <path d="M50 15C30 15 10 30 10 60C10 85 25 95 50 95C75 95 90 85 90 60C90 30 70 15 50 15Z" fill="#FFFFFF" stroke="#7A9F6E" stroke-width="2.6"/>
                <circle cx="28" cy="62" r="3.5" fill="#FFD1DC" opacity="0.8"/>
                <circle cx="72" cy="62" r="3.5" fill="#FFD1DC" opacity="0.8"/>
                <path d="M30 55 Q35 58 40 55 M60 55 Q65 58 70 55" stroke="#5C5552" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M45 68 Q50 71 55 68" stroke="#5C5552" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <div class="feature-loading-text">${loadingMsg}</div>
        </div>
    `;
}

function renderLoadErrorState(feature) {
    const label = getLocalizedFeatureName(feature);
    const safeName = typeof escapeHTML === 'function' ? escapeHTML(label) : label;
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    const titleMsg = isEn ? `Unable to load "${safeName}" right now` : `目前無法載入「${safeName}」`;
    const bodyMsg = isEn
        ? 'You may be temporarily offline and this room is not cached yet. Please check your connection and try again.'
        : '可能暫時沒有網路連線，且這個角落尚未快取完成。請確認連線後再試一次。';
    const retryMsg = isEn ? 'Try Again' : '重新嘗試';
    contentArea.innerHTML = `
        <div class="feature-loading-state">
            <div class="feature-loading-text">${titleMsg}</div>
            <div style="font-size:0.84rem; max-width:280px; line-height:1.5;">
                ${bodyMsg}
            </div>
            <button type="button" class="feature-loading-retry" id="feature-retry-load-btn">${retryMsg}</button>
        </div>
    `;
    const retryBtn = contentArea.querySelector('#feature-retry-load-btn');
    if (retryBtn) {
        retryBtn.onclick = () => mountFeatureModule(feature, ++activeLoadToken);
    }
}

function triggerFeatureOnboarding(featureId, force) {
    if (!window.SafeOnboarding) return;
    if (force) {
        // Show onboarding directly over the live room so unsaved drawings/worries/journals are NEVER wiped!
        setTimeout(() => {
            if (modal.style.display === 'flex' && modal.dataset.featureId === featureId) {
                window.SafeOnboarding.show(featureId, { force: true });
            }
        }, 80);
    } else {
        setTimeout(() => {
            if (modal.style.display === 'flex' && modal.dataset.featureId === featureId) {
                window.SafeOnboarding.show(featureId, { force: false });
            }
        }, 220);
    }
}

function mountFeatureModule(feature, token, opts) {
    const skipOnboarding = Boolean(opts && opts.skipOnboarding);
    const targetRendererName = getRendererName(feature.id);
    const assets = FEATURE_ASSETS[feature.id];
    const cssReady = !assets || settledCss.has(assets.css);
    const dataReady = !assets || !assets.data || (window.SafeData && window.SafeData.has(feature.id));
    const extraReady = !assets || !assets.extraData || Object.keys(assets.extraData).every((k) => window.SafeData && window.SafeData.has(k));

    if (typeof renderers[targetRendererName] === 'function' && cssReady && dataReady && extraReady) {
        contentArea.innerHTML = '';
        renderers[targetRendererName](contentArea);
        if (!skipOnboarding) triggerFeatureOnboarding(feature.id, false);
        return;
    }

    renderLoadingPlaceholder(getLocalizedFeatureName(feature));
    ensureFeatureLoaded(feature.id)
        .then(() => {
            if (token !== activeLoadToken || modal.style.display !== 'flex') return;
            contentArea.innerHTML = '';
            if (typeof renderers[targetRendererName] === 'function') {
                renderers[targetRendererName](contentArea);
                if (!skipOnboarding) triggerFeatureOnboarding(feature.id, false);
            } else {
                renderers.renderDefault(contentArea);
            }
        })
        .catch((err) => {
            console.warn('Lazy feature load failed:', feature.id, err);
            if (token !== activeLoadToken || modal.style.display !== 'flex') return;
            renderLoadErrorState(feature);
        });
}

function openFeature(feature) {
    const alreadyOpen = modal.style.display === 'flex';
    const jumpSubBranch = Boolean(
        (feature && feature.id === 'animals' && window.__animalsInitialBranch && window.__animalsInitialBranch !== 'gallery') ||
        (feature && feature.id === 'sos' && window.__sosInitialTab && window.__sosInitialTab !== 'ground')
    );
    if (window.SafeOnboarding) window.SafeOnboarding.close();
    if (!alreadyOpen) {
        savedHomeScrollY = window.scrollY || window.pageYOffset || 0;
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.top = `-${savedHomeScrollY}px`;
        document.body.style.width = '100%';
        if (window.SafeUI && typeof window.SafeUI.trapFocus === 'function') {
            if (releaseFeatureTrap) { releaseFeatureTrap(); releaseFeatureTrap = null; }
            releaseFeatureTrap = window.SafeUI.trapFocus(modal);
        }
    }

    featureTitle.innerText = getLocalizedFeatureName(feature);
    modal.dataset.featureId = feature.id;
    if (typeof window.syncHomeScrollExplore === 'function') window.syncHomeScrollExplore();

    // 清理上一個功能留下的生命週期資源
    if (typeof window.currentFeatureCleanup === 'function') {
        try { window.currentFeatureCleanup(); } catch (error) { console.warn('Feature cleanup failed:', error); }
    }
    window.currentFeatureBack = null;
    window.currentFeatureCleanup = null;
    if (typeof window.setBgmDucked === 'function') window.setBgmDucked(false);

    // 按需載入並掛載功能模組（若由捷徑直達次分頁如養麵糰／未來信，避免首次教學誤指隱藏的首分頁元件）
    mountFeatureModule(feature, ++activeLoadToken, { skipOnboarding: jumpSubBranch });

    // 寫入歷史紀錄（避免已在開啟狀態重複堆疊）
    try {
        if (!alreadyOpen) {
            history.pushState({ type: 'feature_modal', featureId: feature.id }, null, `#${feature.id}`);
        } else {
            history.replaceState({ type: 'feature_modal', featureId: feature.id }, null, `#${feature.id}`);
        }
    } catch (e) {}
}

function remountActiveFeature() {
    if (!modal || modal.style.display !== 'flex') return;
    const fid = modal.dataset.featureId;
    if (!fid) return;
    const feature = (typeof featuresDB !== 'undefined' && featuresDB.find(f => f.id === fid))
        || { id: fid, name: featureTitle.innerText };
    featureTitle.innerText = getLocalizedFeatureName(feature);
    if (window.SafeOnboarding) window.SafeOnboarding.close();
    if (typeof window.currentFeatureCleanup === 'function') {
        try { window.currentFeatureCleanup(); } catch (error) {}
    }
    window.currentFeatureBack = null;
    window.currentFeatureCleanup = null;
    if (typeof window.setBgmDucked === 'function') window.setBgmDucked(false);
    mountFeatureModule(feature, ++activeLoadToken, { skipOnboarding: true });
}

function openQuickSos() {
    if (typeof window.dismissSplashImmediately === 'function') {
        window.dismissSplashImmediately();
    }
    const settingsModalEl = document.getElementById('settings-modal');
    if (settingsModalEl && (settingsModalEl.classList.contains('show') || settingsModalEl.style.display === 'flex')) {
        settingsModalEl.classList.remove('show');
        settingsModalEl.style.display = 'none';
    }
    if (typeof resumeAudioContext === 'function') resumeAudioContext();
    const sosFeature = (typeof featuresDB !== 'undefined' && featuresDB.find(f => f.id === 'sos'))
        || { id: 'sos', name: '安全網 SOS', nameEn: 'Safety Net SOS', tag: '危機求助' };
    openFeature(sosFeature);
}

function handleSafeSpaceBack() {
    for (const id of ['safe-tour-celebrate', 'safe-export-modal', 'safe-bug-report-modal', 'safe-pass-modal', 'safe-pin-mgr', 'safe-room-safety-modal', 'safe-charter-modal', 'safe-sync-modal', 'safe-membership-modal', 'safe-sanctuary-modal']) {
        const el = document.getElementById(id);
        if (el) {
            if (typeof el._safeClose === 'function') el._safeClose();
            else el.remove();
            return true;
        }
    }
    if (window.SafeOnboarding && window.SafeOnboarding.isOpen()) {
        window.SafeOnboarding.close();
        return true;
    }
    const activeModal = document.getElementById('active-feature-container');
    const settingsModalEl = document.getElementById('settings-modal');

    // 1. 如果設定頁面開著，優先關閉
    if (settingsModalEl && settingsModalEl.classList.contains('show')) {
        if (typeof window.closeSettingsModalSafe === 'function') window.closeSettingsModalSafe();
        else {
            settingsModalEl.classList.remove('show');
            settingsModalEl.style.display = 'none';
        }
        return true;
    }

    // 2. 如果功能視窗開著
    if (activeModal && activeModal.style.display === 'flex') {
        if (window.currentFeatureBack && window.currentFeatureBack()) {
            return true;
        }
        closeFeatureModal();
        return true;
    }

    // 3. 若無任何彈窗且套用了篩選，自動還原所有篩選
    if (typeof resetAllFilters === 'function') {
        const hasFilters = (typeof selectedMoods !== 'undefined' && selectedMoods.size > 0)
            || (typeof isFavFilterActive !== 'undefined' && isFavFilterActive)
            || (typeof searchKeyword !== 'undefined' && searchKeyword !== '');
        if (hasFilters) {
            resetAllFilters();
            return true;
        }
    }
    return false;
}

/* --- popstate 監聽器 --- */
window.addEventListener('popstate', function() {
    const activeModal = document.getElementById('active-feature-container');
    if (activeModal && activeModal.style.display === 'flex' && window.currentFeatureBack && window.currentFeatureBack()) {
        history.pushState({ type: 'feature_modal', featureId: activeModal.dataset.featureId || '' }, null, location.hash);
        return;
    }
    handleSafeSpaceBack();
});

/* --- 桌面鍵盤 Escape 支援 --- */
window.addEventListener('keydown', function(event) {
    if (event.key !== 'Escape') return;
    if (document.getElementById('safe-confirm-modal') || document.getElementById('safe-lock-overlay')) return;
    for (const id of ['safe-tour-celebrate', 'safe-export-modal', 'safe-bug-report-modal', 'safe-pass-modal', 'safe-pin-mgr', 'safe-room-safety-modal', 'safe-charter-modal', 'safe-sync-modal', 'safe-membership-modal', 'safe-sanctuary-modal']) {
        const el = document.getElementById(id);
        if (el) {
            if (typeof el._safeClose === 'function') el._safeClose();
            else el.remove();
            return;
        }
    }
    if (window.SafeOnboarding && window.SafeOnboarding.isOpen()) {
        window.SafeOnboarding.close();
        return;
    }
    const settingsModalEl = document.getElementById('settings-modal');
    if (settingsModalEl && settingsModalEl.classList.contains('show')) {
        if (typeof toggleSettings === 'function') toggleSettings();
        return;
    }
    const activeModal = document.getElementById('active-feature-container');
    if (activeModal && activeModal.style.display === 'flex') {
        if (window.currentFeatureBack && window.currentFeatureBack()) return;
        const closeBtn = document.getElementById('feature-close-btn') || document.getElementById('close-feature-btn');
        if (closeBtn) closeBtn.click();
        else closeFeatureModal();
    }
});

/* === 關閉函式（完整還原主頁捲動位置與生命週期清理） === */
function closeFeatureModal() {
    activeLoadToken++;
    if (window.SafeOnboarding) window.SafeOnboarding.close();
    const activeModal = document.getElementById('active-feature-container');
    const activeContentArea = document.getElementById('feature-content-area');

    activeModal.style.display = 'none';
    activeContentArea.innerHTML = '';
    if (releaseFeatureTrap) { releaseFeatureTrap(); releaseFeatureTrap = null; }

    if (typeof window.currentFeatureCleanup === 'function') {
        try { window.currentFeatureCleanup(); } catch (error) { console.warn('Feature cleanup failed:', error); }
    }
    window.currentFeatureBack = null;
    window.currentFeatureCleanup = null;
    if (typeof window.setBgmDucked === 'function') window.setBgmDucked(false);

    document.body.style.overflow = 'auto';
    document.body.style.position = 'static';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.height = '';
    document.body.style.touchAction = 'auto';
    window.scrollTo(0, savedHomeScrollY);
    if (typeof window.syncHomeScrollExplore === 'function') requestAnimationFrame(() => window.syncHomeScrollExplore());
    if (typeof window.updateDueFutureLettersBanner === 'function') window.updateDueFutureLettersBanner();
    if (window.SafeSanctuary && typeof window.SafeSanctuary.renderHomePulse === 'function') window.SafeSanctuary.renderHomePulse();
    if (window.SafePrivacyLock && typeof window.SafePrivacyLock.enforceLockAfterSos === 'function') {
        window.SafePrivacyLock.enforceLockAfterSos();
    }
}

// --- 綁定 UI 上的「關閉按鈕 (X)」與「教學按鈕 (?)」邏輯 ---
const uiCloseBtn = document.getElementById('feature-close-btn') || document.getElementById('close-feature-btn');
const uiTutorialBtn = document.getElementById('feature-tutorial-btn');

if (uiCloseBtn) {
    uiCloseBtn.onclick = function() {
        window.currentFeatureBack = null;
        if (history.state && history.state.type === 'feature_modal') {
            history.back();
        } else {
            closeFeatureModal();
        }
    };
}

if (uiTutorialBtn) {
    uiTutorialBtn.onclick = function() {
        const fid = modal ? modal.dataset.featureId : '';
        if (fid) triggerFeatureOnboarding(fid, true);
    };
}

window.ensureFeatureLoaded = ensureFeatureLoaded;
window.prefetchFeatureAssets = prefetchFeatureAssets;
window.openQuickSos = openQuickSos;
window.remountActiveFeature = remountActiveFeature;
window.handleSafeSpaceBack = handleSafeSpaceBack;

