/*
 * Safe Space - Feature Registry & Scoped Lifecycle Timer Pool
 * Feature modules register themselves here.
 */
var renderers = window.SafeSpaceRenderers = window.SafeSpaceRenderers || {};

renderers.renderDefault = (container) => {
    const spark = window.SafeIcons ? SafeIcons.svg('sparkles', 18) : '';
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    container.innerHTML = `
         <p style="font-size: 1.1rem; color: var(--text-sub); display:flex; align-items:center; gap:8px;">${spark} ${isEn ? 'Breathe in gently, breathe out slowly' : '輕輕地吸氣，慢慢地吐氣'} ${spark}</p>
         <p style="font-size: 0.9rem; color: var(--text-sub); opacity:0.65; margin-top:10px;">${isEn ? '(This room is being prepared)' : '(此功能建置中)'}</p>
    `;
};

function createScopedTimerPool() {
    let alive = true;
    const timeouts = new Set();
    const intervals = new Set();
    const rafs = new Set();

    return {
        isAlive() { return alive; },
        after(fn, ms) {
            if (!alive) return null;
            const id = setTimeout(() => {
                timeouts.delete(id);
                if (alive) fn();
            }, ms);
            timeouts.add(id);
            return id;
        },
        every(fn, ms) {
            if (!alive) return null;
            const id = setInterval(() => {
                if (alive) fn();
            }, ms);
            intervals.add(id);
            return id;
        },
        raf(fn) {
            if (!alive) return null;
            const id = requestAnimationFrame((ts) => {
                rafs.delete(id);
                if (alive) fn(ts);
            });
            rafs.add(id);
            return id;
        },
        clearTimeout(id) {
            if (id !== null && id !== undefined) {
                clearTimeout(id);
                timeouts.delete(id);
            }
        },
        clearInterval(id) {
            if (id !== null && id !== undefined) {
                clearInterval(id);
                intervals.delete(id);
            }
        },
        clearAll() {
            alive = false;
            timeouts.forEach((id) => clearTimeout(id));
            intervals.forEach((id) => clearInterval(id));
            rafs.forEach((id) => cancelAnimationFrame(id));
            timeouts.clear();
            intervals.clear();
            rafs.clear();
        }
    };
}

window.createScopedTimerPool = createScopedTimerPool;

/*
 * Shared SafeUI helpers (bilingual warm confirm modal, L(), ico(), safe pointer release, stacked focus trap)
 * Eliminates native browser confirm/alert/prompt calls and reduces per-feature boilerplate.
 */
const __safeFocusTrapStack = [];

window.SafeUI = Object.freeze({
    L(zh, en) {
        return window.SafeI18n ? window.SafeI18n.pick(zh, en) : zh;
    },
    ico(name, size = 14, cls = '') {
        return window.SafeIcons ? window.SafeIcons.svg(name, size, cls) : '';
    },
    safeReleasePointer(el, pointerId) {
        if (!el || pointerId === undefined || pointerId === null) return;
        try {
            if (typeof el.releasePointerCapture === 'function') {
                if (typeof el.hasPointerCapture !== 'function' || el.hasPointerCapture(pointerId)) {
                    el.releasePointerCapture(pointerId);
                }
            }
        } catch (e) {}
    },
    trapFocus(container, onEscape = null) {
        if (!container || typeof document === 'undefined') return () => {};
        const prevFocus = (document.activeElement && typeof document.activeElement.focus === 'function') ? document.activeElement : null;
        const trapToken = { container };
        __safeFocusTrapStack.push(trapToken);
        const focusableSel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const getList = () => {
            if (typeof container.querySelectorAll !== 'function') return [];
            return Array.from(container.querySelectorAll(focusableSel)).filter((el) => el.offsetParent !== null || el === document.activeElement);
        };
        const initial = getList();
        if (initial.length > 0 && typeof initial[0].focus === 'function') {
            try { initial[0].focus({ preventScroll: true }); } catch (e) {}
        }
        const inDoc = (node) => Boolean(node && document.body && (typeof document.body.contains === 'function' ? document.body.contains(node) : true));
        const inBox = (node) => Boolean(node && (typeof container.contains === 'function' ? container.contains(node) : true));
        const isTopTrap = () => {
            while (__safeFocusTrapStack.length > 0) {
                const top = __safeFocusTrapStack[__safeFocusTrapStack.length - 1];
                if (!inDoc(top.container) || (top.container.style && top.container.style.display === 'none')) {
                    __safeFocusTrapStack.pop();
                } else {
                    break;
                }
            }
            return __safeFocusTrapStack.length > 0 && __safeFocusTrapStack[__safeFocusTrapStack.length - 1] === trapToken;
        };
        const onKey = (e) => {
            if (!inDoc(container)) {
                const idx = __safeFocusTrapStack.indexOf(trapToken);
                if (idx >= 0) __safeFocusTrapStack.splice(idx, 1);
                document.removeEventListener('keydown', onKey, true);
                return;
            }
            if (!isTopTrap()) return;
            if (e.key === 'Escape' && typeof onEscape === 'function') {
                e.preventDefault();
                e.stopPropagation();
                onEscape();
                return;
            }
            if (e.key !== 'Tab') return;
            const list = getList();
            if (!list.length) return;
            const first = list[0];
            const last = list[list.length - 1];
            if (e.shiftKey) {
                if (document.activeElement === first || !inBox(document.activeElement)) {
                    e.preventDefault();
                    last.focus?.();
                }
            } else if (document.activeElement === last || !inBox(document.activeElement)) {
                e.preventDefault();
                first.focus?.();
            }
        };
        document.addEventListener('keydown', onKey, true);
        return () => {
            const idx = __safeFocusTrapStack.indexOf(trapToken);
            if (idx >= 0) __safeFocusTrapStack.splice(idx, 1);
            document.removeEventListener('keydown', onKey, true);
            if (prevFocus && inDoc(prevFocus)) {
                try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
            }
        };
    },
    confirm: (optsOrMsg = {}, extraOpts = {}) => {
        const opts = typeof optsOrMsg === 'string'
            ? { ...(extraOpts || {}), body: optsOrMsg }
            : (optsOrMsg || {});
        const { title = '', body = '', confirmLabel = '', cancelLabel = '', danger = false, delaySec = 0 } = opts;
        return new Promise((resolve) => {
            if (typeof document === 'undefined' || !document.body) { resolve(false); return; }
            const existing = document.getElementById('safe-confirm-modal');
            if (existing) {
                if (typeof existing._safeFinish === 'function') existing._safeFinish(false);
                else existing.remove();
            }
            const isEn = window.SafeI18n && window.SafeI18n.isEn();
            const rawTitle = title || (isEn ? 'Please Confirm' : '溫柔確認');
            const safeTitle = typeof escapeHTML === 'function' ? escapeHTML(rawTitle) : rawTitle;
            const safeBody = typeof escapeHTML === 'function' ? escapeHTML(body) : body;
            const okBase = confirmLabel || (isEn ? 'Confirm' : '確認');
            const cancelTxt = cancelLabel || (isEn ? 'Cancel' : '先不要');

            const ov = document.createElement('div');
            ov.id = 'safe-confirm-modal';
            ov.className = 'safe-confirm-overlay';
            ov.setAttribute('role', 'alertdialog');
            ov.setAttribute('aria-modal', 'true');
            ov.setAttribute('aria-label', rawTitle);
            ov.innerHTML = `
                <div class="safe-confirm-card ${danger ? 'is-danger' : ''}">
                    <h3 class="safe-confirm-title">${safeTitle}</h3>
                    <p class="safe-confirm-body">${safeBody}</p>
                    <div class="safe-confirm-actions">
                        <button type="button" class="safe-confirm-btn cancel" id="safe-cf-cancel">${typeof escapeHTML === 'function' ? escapeHTML(cancelTxt) : cancelTxt}</button>
                        <button type="button" class="safe-confirm-btn ok ${danger ? 'danger' : ''}" id="safe-cf-ok" ${delaySec > 0 ? 'disabled' : ''}>${typeof escapeHTML === 'function' ? escapeHTML(okBase) : okBase}</button>
                    </div>
                </div>
            `;

            let cdTimer = null;
            let settled = false;
            let releaseTrap = null;
            const finish = (val) => {
                if (settled) return;
                settled = true;
                if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
                if (releaseTrap) { releaseTrap(); releaseTrap = null; }
                window.removeEventListener('keydown', onKey);
                if (ov.parentNode) ov.remove();
                resolve(val);
            };
            ov._safeFinish = finish;
            const onKey = (e) => {
                if (e.key === 'Escape') { e.preventDefault(); finish(false); }
            };
            window.addEventListener('keydown', onKey);

            const okBtn = ov.querySelector('#safe-cf-ok');
            ov.querySelector('#safe-cf-cancel').onclick = () => finish(false);
            ov.onclick = (e) => { if (e.target === ov) finish(false); };
            okBtn.onclick = () => { if (!okBtn.disabled) finish(true); };

            if (delaySec > 0) {
                let left = Math.ceil(delaySec);
                okBtn.textContent = `${okBase} (${left}s)`;
                cdTimer = setInterval(() => {
                    left--;
                    if (left <= 0) {
                        clearInterval(cdTimer); cdTimer = null;
                        okBtn.disabled = false;
                        okBtn.textContent = okBase;
                    } else {
                        okBtn.textContent = `${okBase} (${left}s)`;
                    }
                }, 1000);
            }

            document.body.appendChild(ov);
            releaseTrap = window.SafeUI.trapFocus(ov, () => finish(false));
        });
    }
});
