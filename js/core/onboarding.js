/*
 * Safe Space - Game-Style Interactive Coachmark Walkthrough Engine (v3.3)
 * Anti-flicker layout stabilizer, unhurried tap-to-pause feedback pacing,
 * complete sub-feature coverage across all 15 views, and celebratory completion rewards.
 */
window.SafeOnboarding = (() => {
    const SEEN_KEY = 'safeSpaceOnboardingV2';
    const DONE_KEY = 'safeSpaceOnboardingDoneV2';
    const L = (zh, en) => (window.SafeUI ? window.SafeUI.L(zh, en) : zh);

    let activeSession = null;

    // --- Hand-Drawn SVG Assets (Zero Color Emoji) ---
    const coachDoughSvg = (accent, happy = false, size = 36) => `
        <svg width="${size}" height="${size}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
            <path d="M40 12 C37 5 44 3 47 10 C44 13 41 13 40 12 Z" fill="${happy ? '#9BC58B' : accent}" stroke="#58754F" stroke-width="1.6"/>
            <path d="M40 12 C23 12 9 25 9 48 C9 66 21 73 40 73 C59 73 71 66 71 48 C71 25 57 12 40 12 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.5"/>
            <path d="M23 26 Q31 19 41 19" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>
            <ellipse cx="22" cy="49" rx="5.2" ry="3.2" fill="#FFD1DC" opacity="0.92"/>
            <ellipse cx="58" cy="49" rx="5.2" ry="3.2" fill="#FFD1DC" opacity="0.92"/>
            ${happy ? `
                <path d="M25 42 Q30 36 35 42 M45 42 Q50 36 55 42" stroke="#5C5552" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M34 52 Q40 59 46 52" stroke="#5C5552" stroke-width="2.4" stroke-linecap="round"/>
                <path d="M64 16 L66 21 L71 23 L66 25 L64 30 L62 25 L57 23 L62 21 Z" fill="#F4DC9A" stroke="#C9A24B" stroke-width="1"/>
                <path d="M14 19 L15.5 22.5 L19 24 L15.5 25.5 L14 29 L12.5 25.5 L9 24 L12.5 22.5 Z" fill="#9BC58B" stroke="#58754F" stroke-width="0.9"/>
            ` : `
                <circle cx="30" cy="42" r="3.4" fill="#5C5552"/><circle cx="31.2" cy="40.8" r="1.2" fill="#FFFFFF"/>
                <circle cx="50" cy="42" r="3.4" fill="#5C5552"/><circle cx="51.2" cy="40.8" r="1.2" fill="#FFFFFF"/>
                <path d="M35 53 Q40 57 45 53" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>
            `}
        </svg>
    `;

    const checkSvg = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;margin-top:2px;" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#7A9F6E"/>
            <path d="M7.5 12.2 L10.6 15.2 L16.8 8.8" stroke="#FFFDF9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `;

    const closeSvg = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
        </svg>
    `;

    const gestureSvg = (type, accent) => {
        if (type === 'drag' || type === 'input') {
            return `
                <svg class="safe-tour-g-drag" width="76" height="52" viewBox="0 0 76 52" fill="none" aria-hidden="true">
                    <path d="M12 20 Q38 11 64 20" stroke="#FFFDF9" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round" opacity="0.9"/>
                    <path d="M58 14 L66 20 L58 25" stroke="#F4DC9A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M18 14 L10 20 L18 25" stroke="#F4DC9A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                    <g class="st-drag-hand">
                        <circle cx="38" cy="21" r="8" fill="${accent}" fill-opacity="0.32" stroke="#FFFDF9" stroke-width="2"/>
                        <path d="M35 20 C35 17 41 17 41 20 V30 C44 30 47 32 47 35 V41 C47 45 44 48 39 48 H35 C31 48 29 45 29 41 V33 C29 30 32 29 35 30 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.2" stroke-linejoin="round"/>
                    </g>
                </svg>
            `;
        }
        if (type === 'hold') {
            return `
                <svg class="safe-tour-g-hold" width="60" height="60" viewBox="0 0 60 60" fill="none" aria-hidden="true">
                    <circle cx="28" cy="24" r="14" stroke="rgba(255,253,249,0.5)" stroke-width="3.2"/>
                    <circle class="st-hold-arc" cx="28" cy="24" r="14" stroke="#F4DC9A" stroke-width="3.6" stroke-linecap="round" transform="rotate(-90 28 24)"/>
                    <g class="st-hold-hand">
                        <path d="M25 22 C25 19 31 19 31 22 V33 C34 33 37 35 37 38 V44 C37 48 34 51 29 51 H25 C21 51 19 48 19 44 V36 C19 33 22 32 25 33 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.2" stroke-linejoin="round"/>
                    </g>
                </svg>
            `;
        }
        if (type === 'type') {
            return `
                <svg class="safe-tour-g-type" width="56" height="52" viewBox="0 0 56 52" fill="none" aria-hidden="true">
                    <g class="st-type-pen">
                        <path d="M14 40 L21 38 L42 17 C45 14 42 9 38 11 L17 32 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.2" stroke-linejoin="round"/>
                        <path d="M34 15 L40 21" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/>
                        <circle cx="13" cy="41" r="2.6" fill="#D4A373"/>
                    </g>
                    <path d="M12 46 H42" stroke="#F4DC9A" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 4"/>
                </svg>
            `;
        }
        if (type === 'observe') {
            return `
                <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
                    <path d="M23 5 L26.5 16.5 L38 20 L26.5 23.5 L23 35 L19.5 23.5 L8 20 L19.5 16.5 Z" fill="#F4DC9A" stroke="#5C5552" stroke-width="1.8" stroke-linejoin="round"/>
                </svg>
            `;
        }
        return `
            <svg class="safe-tour-g-tap" width="58" height="58" viewBox="0 0 58 58" fill="none" aria-hidden="true">
                <circle class="st-tap-ripple" cx="20" cy="14" r="9" stroke="#F4DC9A" stroke-width="2.6"/>
                <circle class="st-tap-ripple-2" cx="20" cy="14" r="9" stroke="${accent}" stroke-width="2.2"/>
                <g class="st-tap-hand">
                    <path d="M17 16 C17 12.5 23 12.5 23 16 V28 C26.5 28 30 30 30 33.5 V41 C30 46 26.5 49 21 49 H17 C12.5 49 10 45.5 10 41 V32 C10 29 13.5 27.5 17 28.5 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.3" stroke-linejoin="round"/>
                    <circle cx="20" cy="16" r="2.2" fill="${accent}"/>
                </g>
            </svg>
        `;
    };

    const actionBadgeText = (action, celebrated) => {
        if (celebrated) return L('完成回饋！', 'Nice Job!');
        if (action === 'drag') return L('滑動／拖曳試試', 'Drag / Stroke');
        if (action === 'input') return L('拖動滑桿試試', 'Slide to Try');
        if (action === 'hold') return L('長按 1 秒試試', 'Press & Hold');
        if (action === 'type') return L('輸入試試看', 'Type or Auto-Fill');
        if (action === 'observe') return L('認識亮點', 'Highlight');
        return L('點這裡試試看', 'Tap Here');
    };

    // --- 15 Comprehensive Bilingual Hands-On Interactive Walkthrough Guides ---
    const GUIDES_URL = './js/data/onboarding-guides.json';
    const getGuides = () => (window.SafeData && window.SafeData.get('onboarding_guides')) || {};
    const loadGuides = () => (window.SafeData ? window.SafeData.load('onboarding_guides', GUIDES_URL) : Promise.resolve({}));

    const getSeenMap = () => (typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON(SEEN_KEY, {}) : {});
    const getDoneMap = () => (typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON(DONE_KEY, {}) : {});
    const markSeen = (featureId) => {
        if (!featureId) return;
        const map = getSeenMap();
        map[featureId] = true;
        if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON(SEEN_KEY, map);
    };
    const markCompleted = (featureId) => {
        if (!featureId) return 1;
        const map = getDoneMap();
        map[featureId] = true;
        if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON(DONE_KEY, map);
        return Object.keys(map).filter((k) => Boolean(getGuides()[k])).length;
    };
    const isSeen = (featureId) => Boolean(getSeenMap()[featureId]);
    const resetAll = () => {
        if (typeof SafeStorage !== 'undefined') {
            SafeStorage.remove(SEEN_KEY);
            SafeStorage.remove(DONE_KEY);
        }
    };

    const isElementVisible = (el) => {
        if (!el || !el.isConnected) return false;
        let cur = el;
        while (cur && cur !== document.body && cur !== document.documentElement) {
            if (cur.classList && cur.classList.contains('hidden')) return false;
            if (cur.style && cur.style.display === 'none') return false;
            if (typeof window.getComputedStyle === 'function') {
                const cs = window.getComputedStyle(cur);
                if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) return false;
            }
            cur = cur.parentElement;
        }
        return true;
    };

    const resolveTarget = (featureId, selector) => {
        if (!selector) return null;
        const scope = featureId === 'home'
            ? document
            : (document.getElementById('feature-content-area') || document);
        const parts = String(selector).split(',').map(s => s.trim()).filter(Boolean);
        for (const sel of parts) {
            try {
                const list = scope.querySelectorAll(sel);
                for (const el of list) {
                    if (isElementVisible(el)) return el;
                }
            } catch (e) {}
            if (scope !== document) {
                try {
                    const list = document.querySelectorAll(sel);
                    for (const el of list) {
                        if (isElementVisible(el)) return el;
                    }
                } catch (e) {}
            }
        }
        return null;
    };

    const getViewport = () => ({
        w: Math.max(320, window.innerWidth || document.documentElement.clientWidth || 390),
        h: Math.max(480, window.innerHeight || document.documentElement.clientHeight || 844)
    });

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const playTourChime = (kind = 'ok') => {
        if (window.SafeAudio && typeof window.SafeAudio.tone === 'function') {
            if (kind === 'complete') {
                window.SafeAudio.chord?.([523.25, 659.25, 783.99, 1046.5], { type: 'sine', dur: 0.42, vol: 0.08, stagger: 0.075 });
            } else if (kind === 'ok') {
                window.SafeAudio.chord?.([523.25, 659.25, 783.99], { type: 'sine', dur: 0.28, vol: 0.065, stagger: 0.05 });
            } else if (kind === 'nudge') {
                window.SafeAudio.tone({ freq: 290, endFreq: 240, type: 'sine', dur: 0.12, vol: 0.055 });
            }
        }
        if (kind === 'complete') window.triggerHaptic?.([16, 40, 22]);
        else if (kind === 'ok') window.triggerHaptic?.(14);
    };

    // Joyful positive visual reward shown whenever a user completes a tour!
    const showCompletionReward = (featureId) => {
        const guide = getGuides()[featureId];
        if (!guide || typeof document === 'undefined' || !document.body) return;
        const doneCount = markCompleted(featureId);
        const totalGuides = Object.keys(getGuides()).length || 15;
        const pct = Math.min(100, Math.round((doneCount / totalGuides) * 100));
        const label = guide.label ? L(guide.label[0], guide.label[1]) : featureId;

        playTourChime('complete');
        if (window.SafeFX) {
            const vp = getViewport();
            const cols = [guide.accent || '#7A9F6E', '#F4DC9A', '#9BC58B', '#EBA695', '#D4A373'];
            window.SafeFX.burst({ x: vp.w * 0.5, y: vp.h * 0.44 }, { count: 24, shape: ['star', 'petal', 'leaf'], colors: cols, speed: 5.2, ringRadius: 88 });
            setTimeout(() => {
                window.SafeFX?.burst({ x: vp.w * 0.26, y: vp.h * 0.36 }, { count: 14, shape: ['star', 'leaf'], colors: cols, speed: 4.0, ringRadius: 56 });
                window.SafeFX?.burst({ x: vp.w * 0.74, y: vp.h * 0.36 }, { count: 14, shape: ['star', 'petal'], colors: cols, speed: 4.0, ringRadius: 56 });
            }, 180);
        }

        const prev = document.getElementById('safe-tour-celebrate');
        if (prev) prev.remove();

        const ov = document.createElement('div');
        ov.id = 'safe-tour-celebrate';
        ov.className = 'safe-tour-celebrate-overlay';
        ov.setAttribute('role', 'status');
        ov.setAttribute('aria-live', 'polite');
        ov.innerHTML = `
            <div class="safe-tour-celebrate-card">
                <div class="safe-tour-wreath">${coachDoughSvg(guide.accent || '#7A9F6E', true, 60)}</div>
                <span class="safe-tour-mastery-pill">
                    ${checkSvg}
                    <span>${L(`已完成教學 · 探索進度 ${doneCount} / ${totalGuides}`, `Guide Complete · ${doneCount} / ${totalGuides} Mastered`)}</span>
                </span>
                <h3 style="margin:2px 0 0;font-size:1.08rem;font-weight:900;color:var(--text-main);">
                    ${L(`太棒了！你已上手【${label}】`, `Awesome! You mastered ${label}`)}
                </h3>
                <p style="margin:0;font-size:0.83rem;line-height:1.58;color:var(--text-sub);">
                    ${L('願意慢慢認識並照顧自己的心，這本身就是非常溫柔又了不起的練習喔 (❁´◡`❁)', 'Taking time to explore ways to care for yourself is already a wonderful act of kindness (❁´◡`❁)')}
                </p>
                <div class="safe-tour-mastery-track"><div class="safe-tour-mastery-fill" style="width:${pct}%;"></div></div>
                <button type="button" class="safe-tour-btn primary" style="margin-top:4px;padding:8px 22px;font-size:0.84rem;" id="safe-tour-cel-ok">
                    ${L('開始自由探索！', 'Start Exploring!')}
                </button>
            </div>
        `;
        let timer = null;
        const dismiss = () => {
            if (timer) clearTimeout(timer);
            if (ov.parentNode) ov.remove();
        };
        ov.onclick = dismiss;
        ov.querySelector('#safe-tour-cel-ok').onclick = (e) => { e.stopPropagation(); dismiss(); };
        document.body.appendChild(ov);
        timer = setTimeout(dismiss, 3600);
    };

    const close = (featureId = null, markDone = true, { completed = false } = {}) => {
        if (!activeSession) {
            if (markDone && featureId) markSeen(featureId);
            return;
        }
        const sess = activeSession;
        activeSession = null;
        sess.destroyed = true;
        if (sess.rafId) cancelAnimationFrame(sess.rafId);
        if (sess.pollTimer) clearInterval(sess.pollTimer);
        if (sess.advanceTimer) clearTimeout(sess.advanceTimer);
        if (sess.debounceTimer) clearTimeout(sess.debounceTimer);
        if (sess.holdTimer) clearTimeout(sess.holdTimer);
        sess.detachListeners();
        if (sess.root && sess.root.parentNode) sess.root.remove();
        if (typeof document !== 'undefined' && document.body) {
            document.body.classList.remove('safe-tour-active', 'safe-tour-pet-target');
        }
        const targetFeatureId = featureId || sess.featureId;
        if (markDone && targetFeatureId) markSeen(targetFeatureId);
        if (completed && targetFeatureId) showCompletionReward(targetFeatureId);
    };

    const isOpen = () => Boolean(activeSession);
    const getActiveFeature = () => (activeSession ? activeSession.featureId : null);

    const show = (featureId, { force = false } = {}) => {
        if (!force && isSeen(featureId)) return false;
        if (typeof document !== 'undefined' && (document.getElementById('safe-lock-overlay') || window.SafePrivacyLock?.isLocked?.())) {
            return false;
        }
        let guide = getGuides()[featureId];
        if (!guide) {
            if (window.SafeData && !window.SafeData.has('onboarding_guides')) {
                loadGuides().then(() => {
                    if (!getGuides()[featureId]) return;
                    // Async race guard: ensure the target context is still active before mounting spotlight
                    const modalEl = document.getElementById('active-feature-container');
                    const settingsEl = document.getElementById('settings-modal');
                    const featureOpen = Boolean(modalEl && modalEl.style.display === 'flex');
                    const settingsOpen = Boolean(settingsEl && settingsEl.classList.contains('show'));
                    if (document.getElementById('safe-lock-overlay')) return;
                    if (featureId === 'home') {
                        if (featureOpen || settingsOpen) return;
                    } else {
                        if (!featureOpen || modalEl.dataset.featureId !== featureId || settingsOpen) return;
                    }
                    show(featureId, { force });
                }).catch(() => {});
            }
            return false;
        }
        if (!guide.steps || !guide.steps.length) return false;

        close(null, false);

        const maskId = `safeTourMask_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
        const root = document.createElement('div');
        root.className = 'safe-tour-root';
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'false');
        root.setAttribute('aria-label', L('互動新手教學', 'Interactive Guided Tour'));
        root.style.setProperty('--tour-accent', guide.accent || '#7A9F6E');

        root.innerHTML = `
            <svg class="safe-tour-mask-svg" aria-hidden="true">
                <defs>
                    <mask id="${maskId}">
                        <rect x="0" y="0" width="100%" height="100%" fill="white"/>
                        <rect class="safe-tour-mask-rect" id="safe-tour-cutout" x="0" y="0" width="0" height="0" rx="16" ry="16" fill="black"/>
                    </mask>
                </defs>
                <rect x="0" y="0" width="100%" height="100%" fill="rgba(26, 22, 19, 0.62)" mask="url(#${maskId})"/>
            </svg>
            <div class="safe-tour-block" data-blk="t"></div>
            <div class="safe-tour-block" data-blk="b"></div>
            <div class="safe-tour-block" data-blk="l"></div>
            <div class="safe-tour-block" data-blk="r"></div>
            <div class="safe-tour-ring hidden" id="safe-tour-ring"></div>
            <div class="safe-tour-gesture hidden" id="safe-tour-gesture"></div>
            <div class="safe-tour-top-controls">
                <button type="button" class="safe-tour-exit-pill" id="safe-tour-exit">
                    ${closeSvg}
                    <span>${L('略過教學', 'Skip Tour')}</span>
                </button>
            </div>
            <div class="safe-tour-bubble is-switching" id="safe-tour-bubble">
                <div class="safe-tour-arrow hidden" id="safe-tour-arrow"></div>
                <div class="safe-tour-head">
                    <div class="safe-tour-dough" id="safe-tour-dough">${coachDoughSvg(guide.accent, false)}</div>
                    <div class="safe-tour-meta">
                        <div class="safe-tour-badges">
                            <span class="safe-tour-step-pill" id="safe-tour-step-pill"></span>
                            <span class="safe-tour-action-chip" id="safe-tour-action-chip"></span>
                        </div>
                        <h3 class="safe-tour-title" id="safe-tour-title"></h3>
                    </div>
                </div>
                <p class="safe-tour-body" id="safe-tour-body"></p>
                <div class="safe-tour-feedback-box" id="safe-tour-feedback" style="display:none;"></div>
                <div class="safe-tour-pause-tip" id="safe-tour-pause-tip" style="display:none;"></div>
                <div class="safe-tour-nudge-note" id="safe-tour-nudge"></div>
                <div class="safe-tour-auto-bar" id="safe-tour-auto-bar" style="display:none;"><div class="safe-tour-auto-fill" id="safe-tour-auto-fill"></div></div>
                <div class="safe-tour-foot">
                    <div class="safe-tour-dots" id="safe-tour-dots"></div>
                    <div class="safe-tour-btns" id="safe-tour-btns"></div>
                </div>
            </div>
        `;

        document.body.appendChild(root);
        document.body.classList.add('safe-tour-active');

        const cutout = root.querySelector('#safe-tour-cutout');
        const ring = root.querySelector('#safe-tour-ring');
        const gesture = root.querySelector('#safe-tour-gesture');
        const bubble = root.querySelector('#safe-tour-bubble');
        const arrow = root.querySelector('#safe-tour-arrow');
        const doughEl = root.querySelector('#safe-tour-dough');
        const stepPill = root.querySelector('#safe-tour-step-pill');
        const actionChip = root.querySelector('#safe-tour-action-chip');
        const titleEl = root.querySelector('#safe-tour-title');
        const bodyEl = root.querySelector('#safe-tour-body');
        const feedbackEl = root.querySelector('#safe-tour-feedback');
        const pauseTipEl = root.querySelector('#safe-tour-pause-tip');
        const nudgeEl = root.querySelector('#safe-tour-nudge');
        const autoBar = root.querySelector('#safe-tour-auto-bar');
        const autoFill = root.querySelector('#safe-tour-auto-fill');
        const dotsEl = root.querySelector('#safe-tour-dots');
        const btnsEl = root.querySelector('#safe-tour-btns');
        const blkT = root.querySelector('[data-blk="t"]');
        const blkB = root.querySelector('[data-blk="b"]');
        const blkL = root.querySelector('[data-blk="l"]');
        const blkR = root.querySelector('[data-blk="r"]');

        const sess = {
            featureId,
            guide,
            root,
            stepIdx: 0,
            targetEl: null,
            celebrating: false,
            pausedAdvance: false,
            destroyed: false,
            rafId: null,
            pollTimer: null,
            advanceTimer: null,
            debounceTimer: null,
            holdTimer: null,
            // Anti-flicker layout state
            lockedPlace: null,
            lastGoodRect: null,
            missingSince: 0,
            lastCutKey: '',
            lastBubbleKey: '',
            listeners: [],
            detachListeners() {
                this.listeners.forEach(([el, evt, fn, opt]) => {
                    try { el.removeEventListener(evt, fn, opt); } catch (e) {}
                });
                this.listeners = [];
            }
        };
        activeSession = sess;

        const addListener = (el, evt, fn, opt) => {
            el.addEventListener(evt, fn, opt);
            sess.listeners.push([el, evt, fn, opt]);
        };

        const setBlockers = (rect, allowClickThrough) => {
            const vp = getViewport();
            const blocks = [blkT, blkB, blkL, blkR];
            if (!rect || allowClickThrough) {
                blocks.forEach(b => {
                    b.classList.toggle('passthrough', Boolean(allowClickThrough));
                    b.style.left = '0px'; b.style.top = '0px'; b.style.width = '0px'; b.style.height = '0px';
                });
                if (!rect && !allowClickThrough) {
                    blkT.classList.remove('passthrough');
                    blkT.style.left = '0px'; blkT.style.top = '0px';
                    blkT.style.width = vp.w + 'px'; blkT.style.height = vp.h + 'px';
                }
                return;
            }
            blocks.forEach(b => b.classList.remove('passthrough'));
            blkT.style.left = '0px'; blkT.style.top = '0px'; blkT.style.width = vp.w + 'px'; blkT.style.height = Math.max(0, rect.top) + 'px';
            blkB.style.left = '0px'; blkB.style.top = rect.bottom + 'px'; blkB.style.width = vp.w + 'px'; blkB.style.height = Math.max(0, vp.h - rect.bottom) + 'px';
            blkL.style.left = '0px'; blkL.style.top = rect.top + 'px'; blkL.style.width = Math.max(0, rect.left) + 'px'; blkL.style.height = Math.max(0, rect.height) + 'px';
            blkR.style.left = rect.right + 'px'; blkR.style.top = rect.top + 'px'; blkR.style.width = Math.max(0, vp.w - rect.right) + 'px'; blkR.style.height = Math.max(0, rect.height) + 'px';
        };

        const triggerNudge = () => {
            if (sess.celebrating) return;
            playTourChime('nudge');
            ring.classList.remove('is-nudge');
            bubble.classList.remove('is-nudge');
            void ring.offsetWidth;
            ring.classList.add('is-nudge');
            bubble.classList.add('is-nudge');
            nudgeEl.textContent = L('點選發亮框框裡的地方試試看，或按「跳過此步」繼續喔！', 'Try interacting inside the glowing spotlight, or tap "Skip Step"!');
            nudgeEl.classList.add('show');
        };

        [blkT, blkB, blkL, blkR].forEach(blk => {
            blk.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                triggerNudge();
            });
        });

        // Pressing Skip closes quietly without triggering completion reward
        root.querySelector('#safe-tour-exit').onclick = () => close(featureId, true, { completed: false });

        // Tap feedback box to pause auto-advance so slower readers never feel rushed
        feedbackEl.onclick = () => {
            if (!sess.celebrating || sess.pausedAdvance) return;
            sess.pausedAdvance = true;
            clearTimeout(sess.advanceTimer);
            autoFill.classList.add('paused');
            pauseTipEl.textContent = L('已暫停倒數，慢慢看完後再點下方「下一步」喔', 'Timer paused — read comfortably and tap Next whenever ready');
            pauseTipEl.style.display = 'block';
        };

        const applySpotlightRect = (rect, step) => {
            const vp = getViewport();
            const ck = `${rect.left}|${rect.top}|${rect.width}|${rect.height}|${sess.celebrating ? 1 : 0}`;
            if (ck !== sess.lastCutKey) {
                sess.lastCutKey = ck;
                cutout.setAttribute('x', String(rect.left));
                cutout.setAttribute('y', String(rect.top));
                cutout.setAttribute('width', String(rect.width));
                cutout.setAttribute('height', String(rect.height));

                ring.classList.remove('hidden');
                ring.style.left = rect.left + 'px';
                ring.style.top = rect.top + 'px';
                ring.style.width = rect.width + 'px';
                ring.style.height = rect.height + 'px';

                setBlockers(rect, step.action === 'observe' || sess.celebrating);
            }

            if (sess.celebrating || step.action === 'observe') {
                gesture.classList.add('hidden');
            } else {
                gesture.classList.remove('hidden');
                const gx = Math.round(clamp(rect.left + rect.width * (step.action === 'drag' ? 0.5 : 0.62), 30, vp.w - 30));
                const gy = Math.round(clamp(rect.top + rect.height * 0.58, 36, vp.h - 36));
                gesture.style.left = gx + 'px';
                gesture.style.top = gy + 'px';
            }

            // Anti-flicker bubble positioning with placement hysteresis
            bubble.classList.remove('is-centered');
            const bRect = bubble.getBoundingClientRect();
            const bw = Math.round(bRect.width > 40 ? bRect.width : Math.min(vp.w * 0.92, 356));
            const bh = Math.round(bRect.height > 40 ? bRect.height : 190);
            const safeTopMin = vp.h < 500 ? 44 : 56;
            const spaceBelow = vp.h - rect.bottom - 14;
            const spaceAbove = rect.top - safeTopMin - 12;
            const spaceRight = vp.w - rect.right - 14;
            const spaceLeft = rect.left - 14;

            let place = sess.lockedPlace;
            if (!place) {
                if (spaceBelow >= bh) place = 'below';
                else if (spaceAbove >= bh) place = 'above';
                else if (vp.h < 500 && vp.w >= 620 && Math.max(spaceRight, spaceLeft) >= Math.min(bw, 280)) {
                    place = spaceRight >= spaceLeft ? 'right' : 'left';
                } else {
                    place = spaceBelow >= spaceAbove ? 'below' : 'above';
                }
                sess.lockedPlace = place;
            } else {
                // Only re-flip if locked side genuinely lost too much space (>48px deficit)
                if (place === 'below' && spaceBelow < bh - 48 && spaceAbove > spaceBelow + 40) {
                    place = 'above';
                    sess.lockedPlace = place;
                } else if (place === 'above' && spaceAbove < bh - 48 && spaceBelow > spaceAbove + 40) {
                    place = 'below';
                    sess.lockedPlace = place;
                }
            }

            let bLeft;
            let bTop;
            const targetCenterX = rect.left + rect.width / 2;
            const targetCenterY = rect.top + rect.height / 2;
            if (place === 'right' || place === 'left') {
                bLeft = place === 'right'
                    ? clamp(rect.right + 14, 12, Math.max(12, vp.w - bw - 12))
                    : clamp(rect.left - bw - 14, 12, Math.max(12, vp.w - bw - 12));
                bTop = clamp(targetCenterY - bh / 2, safeTopMin, Math.max(safeTopMin, vp.h - bh - 10));
            } else {
                bTop = place === 'below'
                    ? clamp(rect.bottom + 14, safeTopMin, Math.max(safeTopMin, vp.h - bh - 12))
                    : clamp(rect.top - bh - 14, safeTopMin, Math.max(safeTopMin, vp.h - bh - 12));
                bLeft = clamp(targetCenterX - bw / 2, 12, Math.max(12, vp.w - bw - 12));
            }
            bLeft = Math.round(bLeft);
            bTop = Math.round(bTop);

            const bk = `${bLeft}|${bTop}|${place}`;
            if (bk !== sess.lastBubbleKey) {
                sess.lastBubbleKey = bk;
                bubble.style.left = bLeft + 'px';
                bubble.style.top = bTop + 'px';

                const overlapsTarget = !(bTop + bh <= rect.top - 4 || bTop >= rect.bottom + 4 || bLeft + bw <= rect.left - 4 || bLeft >= rect.right + 4);
                if (overlapsTarget || place === 'left' || place === 'right') {
                    arrow.classList.add('hidden');
                } else {
                    arrow.classList.remove('hidden');
                    arrow.classList.toggle('dir-up', place === 'below');
                    arrow.classList.toggle('dir-down', place === 'above');
                    arrow.style.left = Math.round(clamp(targetCenterX - bLeft, 24, bw - 24)) + 'px';
                }
            }
        };

        const syncLayout = () => {
            if (sess.destroyed) return;
            const step = guide.steps[sess.stepIdx];
            if (!step) return;
            const vp = getViewport();

            if (!sess.targetEl || !sess.targetEl.isConnected) {
                sess.targetEl = resolveTarget(featureId, step.target);
            }

            const el = sess.targetEl;
            let raw = null;
            if (el && typeof el.getBoundingClientRect === 'function') {
                const candidate = el.getBoundingClientRect();
                if (candidate.width > 0 || candidate.height > 0) raw = candidate;
            }

            if (!raw) {
                // Freeze at lastGoodRect briefly during transient DOM re-renders so the bubble NEVER flashes to center!
                const now = Date.now();
                if (!sess.missingSince) sess.missingSince = now;
                if (sess.lastGoodRect && (now - sess.missingSince) < 480) {
                    applySpotlightRect(sess.lastGoodRect, step);
                    return;
                }
                cutout.setAttribute('width', '0');
                cutout.setAttribute('height', '0');
                ring.classList.add('hidden');
                gesture.classList.add('hidden');
                bubble.classList.add('is-centered');
                arrow.classList.add('hidden');
                setBlockers(null, false);
                return;
            }

            sess.missingSince = 0;
            const pad = step.pad != null ? step.pad : 8;
            const left = Math.round(clamp(raw.left - pad, 4, vp.w - 28));
            const top = Math.round(clamp(raw.top - pad, 4, vp.h - 28));
            const right = Math.round(clamp(raw.right + pad, left + 24, vp.w - 4));
            const bottom = Math.round(clamp(raw.bottom + pad, top + 24, vp.h - 4));
            const rect = { left, top, right, bottom, width: right - left, height: bottom - top };
            sess.lastGoodRect = rect;
            applySpotlightRect(rect, step);
        };

        const advanceTo = (nextIdx) => {
            if (sess.destroyed) return;
            clearTimeout(sess.advanceTimer);
            clearTimeout(sess.debounceTimer);
            clearTimeout(sess.holdTimer);
            clearInterval(sess.pollTimer);
            if (nextIdx >= guide.steps.length) {
                close(featureId, true, { completed: true });
                return;
            }
            sess.stepIdx = nextIdx;
            enterStep();
        };
        sess.advanceTo = advanceTo;

        const celebrateStep = () => {
            if (sess.destroyed || sess.celebrating) return;
            const step = guide.steps[sess.stepIdx];
            const isLast = sess.stepIdx === guide.steps.length - 1;
            sess.celebrating = true;
            sess.pausedAdvance = false;
            sess.detachListeners();
            clearTimeout(sess.debounceTimer);
            clearTimeout(sess.holdTimer);

            playTourChime('ok');
            ring.classList.add('is-celebrate');
            bubble.classList.add('is-celebrating');
            gesture.classList.add('hidden');
            nudgeEl.classList.remove('show');
            doughEl.innerHTML = coachDoughSvg(guide.accent, true);
            actionChip.textContent = actionBadgeText(step.action, true);

            if (window.SafeFX && sess.targetEl && sess.targetEl.isConnected) {
                window.SafeFX.burst(sess.targetEl, { count: 14, shape: ['star', 'petal', 'leaf'], colors: [guide.accent || '#7A9F6E', '#F4DC9A', '#FFFFFF'], speed: 3.6 });
            }

            if (step.after) {
                feedbackEl.innerHTML = `${checkSvg}<span>${L(step.after[0], step.after[1])}</span>`;
                feedbackEl.style.display = 'flex';
                pauseTipEl.textContent = L('輕點綠色回饋框可暫停倒數慢慢看', 'Tap the green feedback box to pause');
                pauseTipEl.style.display = 'block';
            }

            // Generous 5.2s reading window so feedback NEVER vanishes too fast!
            const autoMs = isLast ? 5600 : 5200;
            autoBar.style.display = 'block';
            autoFill.classList.remove('running', 'paused');
            autoFill.style.setProperty('--auto-ms', `${autoMs}ms`);
            void autoFill.offsetWidth;
            autoFill.classList.add('running');

            btnsEl.innerHTML = `
                <button type="button" class="safe-tour-btn primary" id="safe-tour-next-now">
                    ${isLast ? L('領取完成徽章！', 'Finish & Celebrate!') : L('下一步 →', 'Next →')}
                </button>
            `;
            btnsEl.querySelector('#safe-tour-next-now').onclick = () => advanceTo(sess.stepIdx + 1);

            sess.lastBubbleKey = '';
            syncLayout();
            sess.advanceTimer = setTimeout(() => {
                if (!sess.pausedAdvance) advanceTo(sess.stepIdx + 1);
            }, autoMs);
        };

        const armInteraction = (step) => {
            sess.detachListeners();
            const action = step.action || 'tap';
            if (action === 'observe') return;

            const isHit = (evTarget) => {
                if (!evTarget) return false;
                let withinTarget = false;
                if (sess.targetEl && (sess.targetEl === evTarget || sess.targetEl.contains(evTarget))) withinTarget = true;
                else {
                    const live = resolveTarget(featureId, step.target);
                    if (live && (live === evTarget || live.contains(evTarget))) {
                        sess.targetEl = live;
                        withinTarget = true;
                    }
                }
                if (!withinTarget) return false;
                if (step.hitSelector && typeof evTarget.closest === 'function') {
                    return Boolean(evTarget.closest(step.hitSelector));
                }
                return true;
            };

            const hasCompleteCond = () => Boolean(typeof step.completeWhen === 'function' || step.completeWhenExists);
            const checkCompleteWhen = () => {
                const scope = featureId === 'home' ? document : (document.getElementById('feature-content-area') || document);
                if (step.completeWhenExists) {
                    try { return Boolean(scope.querySelector(step.completeWhenExists)); } catch (e) { return true; }
                }
                if (typeof step.completeWhen !== 'function') return true;
                try { return Boolean(step.completeWhen(scope)); } catch (e) { return true; }
            };

            const myStepIdx = sess.stepIdx;
            if (action === 'tap') {
                const onTap = (e) => {
                    if (sess.celebrating || sess.stepIdx !== myStepIdx || !isHit(e.target)) return;
                    setTimeout(() => {
                        if (!sess.destroyed && !sess.celebrating && sess.stepIdx === myStepIdx && checkCompleteWhen()) celebrateStep();
                    }, 120);
                };
                addListener(document, 'click', onTap, true);
                if (hasCompleteCond()) {
                    addListener(document, 'pointerup', onTap, true);
                }
            } else if (action === 'input') {
                const onInput = (e) => {
                    if (sess.celebrating || sess.stepIdx !== myStepIdx || !isHit(e.target)) return;
                    clearTimeout(sess.debounceTimer);
                    sess.debounceTimer = setTimeout(() => {
                        if (!sess.destroyed && !sess.celebrating && sess.stepIdx === myStepIdx) celebrateStep();
                    }, 340);
                };
                addListener(document, 'input', onInput, true);
                addListener(document, 'change', onInput, true);
            } else if (action === 'type') {
                const onType = (e) => {
                    if (sess.celebrating || sess.stepIdx !== myStepIdx || !isHit(e.target)) return;
                    const val = (e.target && typeof e.target.value === 'string') ? e.target.value.trim() : '';
                    if (!val) return;
                    clearTimeout(sess.debounceTimer);
                    sess.debounceTimer = setTimeout(() => {
                        if (!sess.destroyed && !sess.celebrating && sess.stepIdx === myStepIdx) celebrateStep();
                    }, 480);
                };
                addListener(document, 'input', onType, true);
                addListener(document, 'change', onType, true);
            } else if (action === 'drag') {
                let activeDrag = false;
                let sx = 0, sy = 0;
                const onDown = (e) => {
                    if (sess.celebrating || sess.stepIdx !== myStepIdx || !isHit(e.target)) return;
                    activeDrag = true;
                    sx = e.clientX || 0; sy = e.clientY || 0;
                    gesture.classList.add('hidden');
                };
                const onMove = (e) => {
                    if (!activeDrag || sess.celebrating || sess.stepIdx !== myStepIdx) return;
                    const dist = Math.hypot((e.clientX || 0) - sx, (e.clientY || 0) - sy);
                    if (dist >= 14) {
                        clearTimeout(sess.debounceTimer);
                        sess.debounceTimer = setTimeout(() => {
                            if (!sess.destroyed && !sess.celebrating && sess.stepIdx === myStepIdx) celebrateStep();
                        }, 360);
                    }
                };
                const onUp = () => {
                    if (!activeDrag || sess.celebrating || sess.stepIdx !== myStepIdx) return;
                    activeDrag = false;
                    clearTimeout(sess.debounceTimer);
                    setTimeout(() => { if (!sess.destroyed && !sess.celebrating && sess.stepIdx === myStepIdx) celebrateStep(); }, 180);
                };
                addListener(document, 'pointerdown', onDown, true);
                addListener(document, 'pointermove', onMove, true);
                addListener(document, 'pointerup', onUp, true);
                addListener(document, 'click', (e) => {
                    if (!sess.celebrating && sess.stepIdx === myStepIdx && isHit(e.target)) {
                        setTimeout(() => { if (!sess.destroyed && !sess.celebrating && sess.stepIdx === myStepIdx) celebrateStep(); }, 150);
                    }
                }, true);
            } else if (action === 'hold') {
                let holding = false;
                let downAt = 0;
                const onDown = (e) => {
                    if (sess.celebrating || sess.stepIdx !== myStepIdx || !isHit(e.target)) return;
                    holding = true;
                    downAt = Date.now();
                    gesture.classList.add('hidden');
                    nudgeEl.classList.remove('show');
                    clearTimeout(sess.holdTimer);
                    sess.holdTimer = setTimeout(() => {
                        if (holding && !sess.destroyed && !sess.celebrating && sess.stepIdx === myStepIdx) {
                            holding = false;
                            celebrateStep();
                        }
                    }, 920);
                };
                const onUp = () => {
                    if (!holding) return;
                    const heldMs = Date.now() - downAt;
                    holding = false;
                    clearTimeout(sess.holdTimer);
                    if (!sess.celebrating && heldMs < 820) {
                        gesture.classList.remove('hidden');
                        nudgeEl.textContent = L('要按住圓環不要放開約 1 秒，等綠圈轉滿就會開花了喔！', 'Keep holding the ring for ~1 full second until the green circle fills!');
                        nudgeEl.classList.add('show');
                    }
                };
                addListener(document, 'pointerdown', onDown, true);
                addListener(document, 'pointerup', onUp, true);
                addListener(document, 'pointercancel', onUp, true);
            }
        };

        const renderBubbleForStep = (step) => {
            const total = guide.steps.length;
            const isLast = sess.stepIdx === total - 1;
            const isObserve = (step.action || 'tap') === 'observe';

            ring.classList.remove('is-celebrate', 'is-nudge');
            bubble.classList.remove('is-celebrating', 'is-nudge');
            doughEl.innerHTML = coachDoughSvg(guide.accent, false);
            stepPill.textContent = `${L('新手引導', 'Tour')} ${sess.stepIdx + 1} / ${total}`;
            actionChip.textContent = actionBadgeText(step.action, false);
            titleEl.textContent = L(step.title[0], step.title[1]);
            bodyEl.textContent = L(step.body[0], step.body[1]);
            feedbackEl.style.display = 'none';
            pauseTipEl.style.display = 'none';
            nudgeEl.classList.remove('show');
            autoBar.style.display = 'none';
            autoFill.classList.remove('running', 'paused');
            gesture.innerHTML = gestureSvg(step.action || 'tap', guide.accent || '#7A9F6E');

            dotsEl.innerHTML = guide.steps.map((_, i) =>
                `<span class="safe-tour-dot ${i === sess.stepIdx ? 'active' : i < sess.stepIdx ? 'done' : ''}"></span>`
            ).join('');

            if (isObserve) {
                btnsEl.innerHTML = `
                    <button type="button" class="safe-tour-btn primary" id="safe-tour-obs-next">
                        ${isLast ? L('完成教學領取鼓勵！', 'Finish & Celebrate!') : L('我知道了，下一步', 'Got It, Next')}
                    </button>
                `;
                btnsEl.querySelector('#safe-tour-obs-next').onclick = () => advanceTo(sess.stepIdx + 1);
            } else {
                const sampleBtnHtml = step.action === 'type' && step.sampleText
                    ? `<button type="button" class="safe-tour-btn primary" id="safe-tour-autofill">${L('幫我填入範例', 'Fill Example')}</button>`
                    : '';
                btnsEl.innerHTML = `
                    ${sampleBtnHtml}
                    <button type="button" class="safe-tour-btn ghost" id="safe-tour-skip-step">${L('跳過此步', 'Skip Step')}</button>
                `;
                const autoFillBtn = btnsEl.querySelector('#safe-tour-autofill');
                if (autoFillBtn) {
                    autoFillBtn.onclick = () => {
                        const el = sess.targetEl || resolveTarget(featureId, step.target);
                        if (el && 'value' in el) {
                            el.value = L(step.sampleText[0], step.sampleText[1]);
                            el.dispatchEvent(new Event('input', { bubbles: true }));
                        } else {
                            celebrateStep();
                        }
                    };
                }
                btnsEl.querySelector('#safe-tour-skip-step').onclick = () => advanceTo(sess.stepIdx + 1);
            }
        };

        const enterStep = () => {
            if (sess.destroyed) return;
            const step = guide.steps[sess.stepIdx];
            if (!step) { close(featureId, true, { completed: true }); return; }
            if (document.body) {
                document.body.classList.toggle('safe-tour-pet-target', step.target === '#spirit-pet');
            }
            sess.celebrating = false;
            sess.pausedAdvance = false;
            sess.targetEl = null;
            sess.lockedPlace = null;
            sess.lastCutKey = '';
            sess.lastBubbleKey = '';
            sess.missingSince = 0;
            clearInterval(sess.pollTimer);

            bubble.classList.add('is-switching');
            renderBubbleForStep(step);

            const lockTarget = (el) => {
                sess.targetEl = el;
                if (el && typeof el.scrollIntoView === 'function') {
                    try {
                        const r = el.getBoundingClientRect();
                        const vp = getViewport();
                        if (r.top < 64 || r.bottom > vp.h - 140) {
                            // Instant center alignment before showing bubble prevents smooth-scroll jump flicker!
                            el.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' });
                        }
                    } catch (e) {}
                }
                armInteraction(step);
                syncLayout();
                requestAnimationFrame(() => {
                    if (!sess.destroyed) bubble.classList.remove('is-switching');
                });
            };

            const initial = resolveTarget(featureId, step.target);
            if (initial) {
                lockTarget(initial);
                return;
            }

            let attempts = 0;
            sess.pollTimer = setInterval(() => {
                if (sess.destroyed) { clearInterval(sess.pollTimer); return; }
                attempts++;
                const found = resolveTarget(featureId, step.target);
                if (found) {
                    clearInterval(sess.pollTimer);
                    sess.pollTimer = null;
                    lockTarget(found);
                } else if (attempts >= 16) {
                    clearInterval(sess.pollTimer);
                    sess.pollTimer = null;
                    sess.lastGoodRect = null;
                    sess.missingSince = Date.now() - 1000;
                    armInteraction(step);
                    syncLayout();
                    bubble.classList.remove('is-switching');
                }
            }, 60);
        };

        let lastTrackMs = 0;
        const trackLoop = (ts = 0) => {
            if (sess.destroyed) return;
            if (!document.hidden && (!lastTrackMs || ts - lastTrackMs >= 80)) {
                lastTrackMs = ts;
                syncLayout();
            }
            sess.rafId = requestAnimationFrame(trackLoop);
        };

        enterStep();
        sess.rafId = requestAnimationFrame(trackLoop);
        return true;
    };

    const nextStep = () => {
        if (activeSession && typeof activeSession.advanceTo === 'function') {
            activeSession.advanceTo(activeSession.stepIdx + 1);
            return true;
        }
        return false;
    };

    return Object.freeze({
        show,
        close,
        isOpen,
        isSeen,
        resetAll,
        getActiveFeature,
        nextStep,
        loadGuides,
        get guides() { return getGuides(); }
    });
})();
