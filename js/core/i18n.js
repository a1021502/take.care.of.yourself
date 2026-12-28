/*
 * Safe Space - Full-App Bilingual i18n Core (zh-TW / en)
 * Provides instant pick(zh, en), dictionary lookup t(), DOM syncing, and change listeners
 * so switching language updates home, settings, tutorials, speech guidance, and active features.
 */

window.SafeI18n = (() => {
    const LOCALE_KEY = 'safeSpaceLocale';
    const SUPPORTED = ['zh-TW', 'en'];
    const dictionaries = {};
    const listeners = new Set();
    let loadSeq = 0;

    // Support direct ?lang=en or ?lang=zh-TW links from landing.html
    let urlLang = '';
    try {
        if (typeof location !== 'undefined' && location.search) {
            const p = new URLSearchParams(location.search).get('lang');
            if (p && SUPPORTED.includes(p)) urlLang = p;
        }
    } catch (e) {}

    const stored = typeof SafeStorage !== 'undefined' ? SafeStorage.getText(LOCALE_KEY, '') : '';
    let currentLocale = urlLang || (SUPPORTED.includes(stored) ? stored : 'zh-TW');
    if (urlLang && typeof SafeStorage !== 'undefined') SafeStorage.setText(LOCALE_KEY, urlLang);

    const BOOT_EN_FALLBACK = {
        'splash.subtitle': 'Your Gentle Self-Care Sanctuary',
        'splash.enter': 'Enter Space',
        'splash.sos': 'Need Support Now? Open Quick SOS',
        'splash.skip': 'Skip intro next time',
        'home.subtitle': 'Here, you never have to force yourself.',
        'home.searchPlaceholder': 'Search: Tarot, Breath, Pets, SOS...',
        'home.triageTitle': 'What does your weather feel like today?',
        'home.showAll': 'Show All Tools',
        'home.fav': 'Saved',
        'home.quickSos': 'Quick SOS',
        'home.close': 'Close',
        'home.guide': 'Guide',
        'home.dewdrops': 'Dewdrops',
        'home.insights': 'Insights',
        'home.therapyPrep': 'Therapy Prep',
        'home.triageTight': 'Tight · Breathe',
        'home.triageRacing': 'Racing · Stream',
        'home.triageRelease': 'Store · Worry Jar',
        'home.triageCompany': 'Cozy · Dough Pet',
        'settings.title': 'Settings'
    };
    dictionaries['en'] = { ...BOOT_EN_FALLBACK };

    // Immediately sync document lang & title on script load to prevent English cold-boot flash
    if (typeof document !== 'undefined') {
        document.documentElement.lang = currentLocale;
        if (currentLocale === 'en') document.title = 'Safe Space — Gentle Self-Care Sanctuary';
    }

    const captureDefaultZhSnapshot = () => {
        if (typeof document === 'undefined' || dictionaries['zh-TW']) return;
        const snap = {};
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const k = el.getAttribute('data-i18n');
            if (k && !snap[k]) snap[k] = el.textContent;
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            const k = el.getAttribute('data-i18n-placeholder');
            if (k && !snap[k]) snap[k] = el.getAttribute('placeholder') || '';
        });
        document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
            const k = el.getAttribute('data-i18n-aria');
            if (k && !snap[k]) snap[k] = el.getAttribute('aria-label') || '';
        });
        if (Object.keys(snap).length > 0) dictionaries['zh-TW'] = snap;
    };

    const interpolate = (template, params = {}) => {
        if (typeof template !== 'string') return '';
        return template.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : ''));
    };

    const isEn = () => currentLocale === 'en';
    const pick = (zh, en) => (currentLocale === 'en' ? (en !== undefined ? en : zh) : zh);

    const t = (key, fallback = '', params = {}) => {
        const dict = dictionaries[currentLocale];
        const raw = (dict && Object.prototype.hasOwnProperty.call(dict, key)) ? dict[key] : fallback;
        return interpolate(raw || fallback || key, params);
    };

    const applyDOM = () => {
        if (typeof document === 'undefined') return;
        captureDefaultZhSnapshot();
        document.documentElement.lang = currentLocale;
        document.title = currentLocale === 'en' ? 'Safe Space — Gentle Self-Care Sanctuary' : '平安空間 Safe Space';
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (!key) return;
            const translated = t(key, el.textContent);
            if (translated) el.textContent = translated;
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (!key) return;
            const translated = t(key, el.getAttribute('placeholder') || '');
            if (translated) el.setAttribute('placeholder', translated);
        });
        document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
            const key = el.getAttribute('data-i18n-aria');
            if (!key) return;
            const translated = t(key, el.getAttribute('aria-label') || '');
            if (translated) el.setAttribute('aria-label', translated);
        });
    };

    const onChange = (fn) => {
        if (typeof fn === 'function') listeners.add(fn);
        return () => listeners.delete(fn);
    };

    const loadedJsonLocales = new Set();

    const loadLocale = async (locale) => {
        captureDefaultZhSnapshot();
        const mySeq = ++loadSeq;
        const target = SUPPORTED.includes(locale) ? locale : 'zh-TW';
        // Apply immediately from preloaded/embedded dict so English UI paints with zero Chinese flash
        currentLocale = target;
        if (typeof SafeStorage !== 'undefined') SafeStorage.setText(LOCALE_KEY, target);
        applyDOM();
        if (!loadedJsonLocales.has(target)) {
            try {
                const localeUrl = `./js/data/locales/${target}.json`;
                let parsed = null;
                if (window.SafeData && typeof window.SafeData.load === 'function') {
                    parsed = await window.SafeData.load(`locale_${target}`, localeUrl);
                } else {
                    const res = await fetch(localeUrl);
                    if (res.ok) parsed = await res.json();
                }
                if (parsed && typeof parsed === 'object') {
                    dictionaries[target] = { ...(dictionaries[target] || {}), ...parsed };
                    loadedJsonLocales.add(target);
                }
            } catch (err) {
                console.warn('SafeI18n failed to load locale:', target, err);
            }
        }
        if (mySeq !== loadSeq) return currentLocale;
        currentLocale = target;
        applyDOM();
        listeners.forEach((fn) => {
            try { fn(target); } catch (e) {}
        });
        return target;
    };

    const getLocale = () => currentLocale;
    const getSupportedLocales = () => [...SUPPORTED];

    return Object.freeze({ t, pick, isEn, loadLocale, applyDOM, onChange, getLocale, getSupportedLocales });
})();
