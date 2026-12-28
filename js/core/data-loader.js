/*
 * Safe Space - Lazy JSON Data Bank Loader (HTTP/PWA + Local file:// Seamless Fallback)
 * Fetches external feature datasets in parallel on HTTP/HTTPS/Capacitor;
 * when opened directly via file:// (where browser CORS blocks fetch()), lazily injects
 * js/data/local-banks-fallback.js via <script> so all 14 rooms, 15 tutorials, and locales work 100%.
 */

window.SafeData = (() => {
    const cache = new Map();
    const pending = new Map();
    let localBundlePromise = null;

    const normalizeUrl = (url) => {
        let s = String(url || '').trim().split('?')[0].split('#')[0];
        if (s.startsWith('js/')) s = './' + s;
        return s;
    };

    const isFileProtocol = () => {
        try {
            return typeof location !== 'undefined' && location.protocol === 'file:';
        } catch (e) {
            return false;
        }
    };

    const ensureLocalBundle = () => {
        if (typeof window !== 'undefined' && window.__SAFE_LOCAL_JSON__) {
            return Promise.resolve(window.__SAFE_LOCAL_JSON__);
        }
        if (localBundlePromise) return localBundlePromise;
        if (typeof document === 'undefined' || !document.head) {
            return Promise.resolve(null);
        }
        localBundlePromise = new Promise((resolve) => {
            const existing = document.querySelector('script[data-safe-local-fallback="1"]');
            if (existing) {
                if (window.__SAFE_LOCAL_JSON__) { resolve(window.__SAFE_LOCAL_JSON__); return; }
                existing.addEventListener('load', () => resolve(window.__SAFE_LOCAL_JSON__ || null), { once: true });
                existing.addEventListener('error', () => { localBundlePromise = null; resolve(null); }, { once: true });
                return;
            }
            const script = document.createElement('script');
            script.src = './js/data/local-banks-fallback.js';
            script.async = false;
            script.dataset.safeLocalFallback = '1';
            script.onload = () => resolve(window.__SAFE_LOCAL_JSON__ || null);
            script.onerror = () => {
                script.remove();
                localBundlePromise = null;
                resolve(null);
            };
            document.head.appendChild(script);
        });
        return localBundlePromise;
    };

    const readFromLocalBundle = async (url) => {
        const bundle = await ensureLocalBundle();
        const norm = normalizeUrl(url);
        if (bundle && Object.prototype.hasOwnProperty.call(bundle, norm)) {
            return JSON.parse(JSON.stringify(bundle[norm]));
        }
        return null;
    };

    const load = (key, url) => {
        if (cache.has(key)) return Promise.resolve(cache.get(key));
        if (pending.has(key)) return pending.get(key);

        const norm = normalizeUrl(url);
        const runner = async () => {
            // In standalone build, window.fetch is intercepted synchronously with EMBEDDED_JSON
            const preferLocalScript = isFileProtocol() && !(typeof window !== 'undefined' && window.__SAFE_STANDALONE__);
            if (preferLocalScript) {
                const localHit = await readFromLocalBundle(norm);
                if (localHit !== null) return localHit;
            }
            try {
                const res = await fetch(url);
                if (!res.ok) throw new Error(`Failed to load data bank ${key}: HTTP ${res.status}`);
                return await res.json();
            } catch (fetchErr) {
                const localHit = await readFromLocalBundle(norm);
                if (localHit !== null) return localHit;
                throw fetchErr;
            }
        };

        const promise = runner()
            .then((json) => {
                cache.set(key, json);
                pending.delete(key);
                return json;
            })
            .catch((err) => {
                pending.delete(key);
                throw err;
            });

        pending.set(key, promise);
        return promise;
    };

    const get = (key, fallback = null) => (cache.has(key) ? cache.get(key) : fallback);
    const has = (key) => cache.has(key);
    const set = (key, value) => { cache.set(key, value); };

    return Object.freeze({ load, get, has, set });
})();
