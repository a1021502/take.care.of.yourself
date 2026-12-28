/*
 * Safe Space - Feature: Stress Relief Clicker (v3.0 Artisanal 6-in-1 Tactile Physics Museum)
 * 1) Botanical Bubble Wrap 3.0 (Sculpted warm Matcha/Ivory/Honey/Peach domes + 30s Combo + Cross-Pop)
 * 2) 9-Key Mechanical Keypad 2.0 (QWE/ASD/ZXC, 4 switches, 4 themes, 3 melody modes)
 * 3) Wooden Sensory Board 2.0 (6 mechanical tactile widgets)
 * 4) Spring-Mass Squishy Dough 3.0 (Authentic Dough Spirit face + 6 richly detailed flavors + matching baby doughlings)
 * 5) 10x Kyoto Zen Sand Garden (Cedar tray, mossy faceted stones, stone lantern, bamboo rake, embossed sand)
 * 6) 10x Magnetic Celadon Marble Tray (Flux field lines, hand-blown glass & porcelain swirled marbles, caustic glints)
 * 100% Bilingual (zh-TW / en). Zero color emoji.
 */

renderers.renderClicker = (container) => {
    const COUNT_KEY = 'safeSpaceClickerCount';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const L = window.SafeUI.L;

    let state = {
        tab: 'bubbles',
        totalPops: SafeStorage.getJSON(COUNT_KEY, 0),
        zenHideCount: false,
        // Toy 1
        bubbleSize: 5,
        bubbleChallenge: false,
        challengeLeft: 30,
        challengeScore: 0,
        // Toy 2
        switchType: 'thock',
        kbTheme: 'matcha',
        songMode: 'pentatonic',
        songStep: 0,
        // Toy 4
        mochiFlavor: 'plain', // plain | matcha | berry | pudding | sesame | honey
        // Toy 5
        rakeProngs: 3, // 3 | 5 | 0
        sandPreset: 'ripples', // ripples | waves | smooth
        // Toy 6
        magnetOn: true
    };

    const activeRafs = new Set();
    let challengeTimer = null;
    let sandAudio = null;
    let kbKeyDownHandler = null;
    let kbKeyUpHandler = null;
    let subTimers = [];
    let subWinListeners = [];
    let subVisHandler = null;

    const getTitle = (n) => {
        if (n >= 1000) return L('解壓傳奇職人', 'Tactile Legend');
        if (n >= 500) return L('感官藝術家', 'Sensory Artist');
        if (n >= 220) return L('揉麵糰大師', 'Dough Master');
        if (n >= 100) return L('軸體職人', 'Switch Crafter');
        if (n >= 35) return L('泡泡終結者', 'Bubble Popper');
        return L('解壓見習生', 'Calm Apprentice');
    };

    const bumpCount = (delta = 1) => {
        const prev = state.totalPops;
        state.totalPops += delta;
        SafeStorage.setJSON(COUNT_KEY, state.totalPops);
        if (Math.floor(prev / 25) < Math.floor(state.totalPops / 25)) {
            window.SafeSanctuary?.recordActivity({ featureId: 'clicker', labelZh: '紓壓手感釋放', labelEn: 'Tactile Stress Release', dewdrops: 1 });
        }
        const num = container.querySelector('#cl-count-num');
        const tag = container.querySelector('#cl-title-tag');
        if (num) num.textContent = state.totalPops;
        if (tag) tag.textContent = getTitle(state.totalPops);
    };

    // Procedural Tactile SFX Library
    const playBubblePop = (sizeGrid, kind) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const baseFreq = sizeGrid === 3 ? 210 : sizeGrid === 5 ? 360 : 530;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(baseFreq * (0.92 + Math.random() * 0.16), now);
        o.frequency.exponentialRampToValueAtTime(baseFreq * 2.15, now + 0.045);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.08);

        if (kind === 'gold' || kind === 'cross') {
            const notes = kind === 'gold' ? [523.25, 659.25, 783.99, 1046.5] : [392.00, 493.88, 587.33];
            notes.forEach((f, i) => {
                const ho = ctx.createOscillator();
                const hg = ctx.createGain();
                ho.type = 'triangle';
                ho.frequency.setValueAtTime(f, now + i * 0.04);
                hg.gain.setValueAtTime(0.08, now + i * 0.04);
                hg.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.3);
                ho.connect(hg); hg.connect(ctx.destination);
                ho.start(now + i * 0.04); ho.stop(now + i * 0.04 + 0.34);
            });
            window.triggerHaptic?.([14, 22, 16]);
        } else {
            window.triggerHaptic?.(9);
        }
    };

    // Lazy-loaded static data bank (./js/data/clicker-studio-bank.json)
    const CL_BANK = (window.SafeData && window.SafeData.get('clicker')) || {};
    const SONGS = CL_BANK.songs || { pentatonic: [261.63, 293.66, 329.63, 392.00, 440.00] };

    const playKeySwitch = (switchType, keyIdx) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = window.getSharedNoiseBuffer(0.25);

        if (switchType === 'clicky') {
            const hp = ctx.createBiquadFilter();
            hp.type = 'bandpass'; hp.frequency.value = 3400; hp.Q.value = 3;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.2, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
            src.connect(hp); hp.connect(g); g.connect(ctx.destination);
            src.start(now); src.stop(now + 0.03);
        } else if (switchType === 'tactile') {
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 1.6;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.15, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
            src.connect(bp); bp.connect(g); g.connect(ctx.destination);
            src.start(now); src.stop(now + 0.045);
        } else if (switchType === 'water') {
            const o = ctx.createOscillator();
            const og = ctx.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(340 + keyIdx * 18, now);
            o.frequency.exponentialRampToValueAtTime(520 + keyIdx * 20, now + 0.045);
            og.gain.setValueAtTime(0.14, now);
            og.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            o.connect(og); og.connect(ctx.destination);
            o.start(now); o.stop(now + 0.065);
        } else {
            const o = ctx.createOscillator();
            const og = ctx.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(195 + keyIdx * 7, now);
            o.frequency.exponentialRampToValueAtTime(78, now + 0.055);
            og.gain.setValueAtTime(0.2, now);
            og.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
            o.connect(og); og.connect(ctx.destination);
            o.start(now); o.stop(now + 0.07);

            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass'; lp.frequency.value = 780;
            const ng = ctx.createGain();
            ng.gain.setValueAtTime(0.1, now);
            ng.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
            src.connect(lp); lp.connect(ng); ng.connect(ctx.destination);
            src.start(now); src.stop(now + 0.05);
        }

        if (state.songMode !== 'off') {
            const notes = SONGS[state.songMode] || SONGS.pentatonic;
            const freq = state.songMode === 'pentatonic'
                ? notes[keyIdx % notes.length]
                : notes[state.songStep++ % notes.length];
            const mo = ctx.createOscillator();
            const mg = ctx.createGain();
            mo.type = 'sine';
            mo.frequency.setValueAtTime(freq, now);
            mg.gain.setValueAtTime(0.09, now);
            mg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            mo.connect(mg); mg.connect(ctx.destination);
            mo.start(now); mo.stop(now + 0.48);
        }
        window.triggerHaptic?.(8);
    };

    const playMechTick = (freq = 720, dur = 0.025, vol = 0.09) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now);
        o.frequency.exponentialRampToValueAtTime(freq * 0.35, now + dur);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.005);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + dur + 0.01);
        window.triggerHaptic?.(5);
    };

    const playSquishBoing = (strength = 1) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        const base = 175 + Math.min(180, strength * 55);
        o.frequency.setValueAtTime(base, now);
        o.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.08);
        o.frequency.exponentialRampToValueAtTime(base * 0.9, now + 0.22);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.27);
        window.triggerHaptic?.(10);
    };

    const playCeramicClink = (speed, idx = 0) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const pent = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.5, 1174.66];
        const f = pent[idx % pent.length] * (0.98 + Math.random() * 0.04);
        const vol = Math.min(0.14, 0.025 + speed * 0.014);
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.0007, now + 0.36);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.38);
    };

    const stopSandAudio = () => {
        if (!sandAudio) return;
        try {
            sandAudio.g.gain.setTargetAtTime(0, sandAudio.ctx.currentTime, 0.04);
            sandAudio.src.stop(sandAudio.ctx.currentTime + 0.09);
        } catch (e) {}
        sandAudio = null;
    };

    const startSandAudio = () => {
        if (sandAudio || !window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        const buf = window.getSharedNoiseBuffer(2.0);
        if (!ctx || !buf) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1550; bp.Q.value = 0.9;
        const g = ctx.createGain();
        g.gain.value = 0;
        src.connect(bp); bp.connect(g); g.connect(ctx.destination);
        src.start();
        sandAudio = { ctx, src, bp, g };
    };

    const cleanupSubStage = () => {
        activeRafs.forEach(id => cancelAnimationFrame(id));
        activeRafs.clear();
        clearInterval(challengeTimer);
        challengeTimer = null;
        subTimers.forEach(t => clearTimeout(t));
        subTimers = [];
        subWinListeners.forEach(([type, fn]) => window.removeEventListener(type, fn));
        subWinListeners = [];
        if (subVisHandler) { document.removeEventListener('visibilitychange', subVisHandler); subVisHandler = null; }
        stopSandAudio();
        if (kbKeyDownHandler) { window.removeEventListener('keydown', kbKeyDownHandler); kbKeyDownHandler = null; }
        if (kbKeyUpHandler) { window.removeEventListener('keyup', kbKeyUpHandler); kbKeyUpHandler = null; }
    };

    const buildShell = () => {
        const tabSvg = {
            bubbles: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="8" cy="8" r="3.5" fill="#E7F0E2" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="8" r="3.5" fill="#F5CEC4" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="16" r="3.5" fill="#F7F2E8" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="16" r="3.5" fill="#F6E3B8" stroke="currentColor" stroke-width="1.6"/><circle cx="7" cy="7" r="0.9" fill="#FFFFFF"/><circle cx="15" cy="15" r="0.9" fill="#FFFFFF"/></svg>`,
            keypad: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="3" fill="#EFE7DA" stroke="currentColor" stroke-width="1.6"/><rect x="6" y="8" width="3" height="2.6" rx="0.6" fill="currentColor"/><rect x="10.5" y="8" width="3" height="2.6" rx="0.6" fill="currentColor"/><rect x="15" y="8" width="3" height="2.6" rx="0.6" fill="currentColor"/><rect x="6" y="13" width="12" height="2.6" rx="0.6" fill="currentColor"/></svg>`,
            board: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="#EFE7DA" stroke="currentColor" stroke-width="1.6"/><rect x="6.5" y="8" width="6" height="3.2" rx="1.6" stroke="currentColor" stroke-width="1.5"/><circle cx="15.8" cy="14" r="2.6" stroke="currentColor" stroke-width="1.6"/></svg>`,
            dough: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 4.5C7 4.5 3.5 8 3.5 14c0 4.2 3 6 8.5 6s8.5-1.8 8.5-6c0-6-3.5-9.5-8.5-9.5Z" fill="#FFFDF9" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="12.5" r="1.3" fill="currentColor"/><circle cx="15" cy="12.5" r="1.3" fill="currentColor"/><ellipse cx="6.8" cy="14.5" rx="1.6" ry="0.9" fill="#F2B8C6"/><ellipse cx="17.2" cy="14.5" rx="1.6" ry="0.9" fill="#F2B8C6"/></svg>`,
            sand: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="3" fill="#EFE4D1" stroke="currentColor" stroke-width="1.6"/><path d="M5 10 Q12 8 19 10 M5 14 Q12 12 19 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="15.5" cy="11.5" rx="2.4" ry="1.8" fill="#7A9F6E" stroke="currentColor" stroke-width="1.2"/></svg>`,
            marbles: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="10" r="4.5" fill="#CFE3C8" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="14.5" r="4" fill="#F5E6C8" stroke="currentColor" stroke-width="1.6"/><circle cx="14.5" cy="7" r="2.6" fill="#F4C4B8" stroke="currentColor" stroke-width="1.5"/><circle cx="7.8" cy="8.5" r="1" fill="#FFFFFF"/></svg>`
        };

        container.innerHTML = `
            <div class="cl-app">
                <div class="cl-header">
                    <div class="cl-stat-pill" id="cl-stat-pill" aria-hidden="${state.zenHideCount ? 'true' : 'false'}" style="${state.zenHideCount ? 'opacity:0;' : ''}">
                        <span>${L('已釋放', 'Released')}</span>
                        <span class="cl-stat-num" id="cl-count-num">${state.totalPops}</span>
                        <span class="cl-title-tag" id="cl-title-tag">${getTitle(state.totalPops)}</span>
                    </div>
                    <button class="cl-mini-btn ${state.zenHideCount ? 'active' : ''}" id="cl-zen-toggle">
                        ${state.zenHideCount ? L('顯示計數', 'Show Count') : L('純粹放空', 'Zen Mode')}
                    </button>
                </div>

                <div class="cl-stage" id="cl-stage"></div>

                <div class="cl-tabs">
                    <button class="cl-tab-btn ${state.tab === 'bubbles' ? 'active' : ''}" data-tab="bubbles">${tabSvg.bubbles}<span>${L('氣泡紙', 'Bubbles')}</span></button>
                    <button class="cl-tab-btn ${state.tab === 'keypad' ? 'active' : ''}" data-tab="keypad">${tabSvg.keypad}<span>${L('機械鍵盤', 'Keypad')}</span></button>
                    <button class="cl-tab-btn ${state.tab === 'board' ? 'active' : ''}" data-tab="board">${tabSvg.board}<span>${L('機關板', 'Board')}</span></button>
                    <button class="cl-tab-btn ${state.tab === 'dough' ? 'active' : ''}" data-tab="dough">${tabSvg.dough}<span>${L('Q 麵糰', 'Dough')}</span></button>
                    <button class="cl-tab-btn ${state.tab === 'sand' ? 'active' : ''}" data-tab="sand">${tabSvg.sand}<span>${L('枯山水', 'Zen Sand')}</span></button>
                    <button class="cl-tab-btn ${state.tab === 'marbles' ? 'active' : ''}" data-tab="marbles">${tabSvg.marbles}<span>${L('磁力珠', 'Marbles')}</span></button>
                </div>
            </div>
        `;

        container.querySelector('#cl-zen-toggle').onclick = () => {
            state.zenHideCount = !state.zenHideCount;
            const pill = container.querySelector('#cl-stat-pill');
            const btn = container.querySelector('#cl-zen-toggle');
            pill.style.opacity = state.zenHideCount ? '0' : '1';
            pill.setAttribute('aria-hidden', state.zenHideCount ? 'true' : 'false');
            btn.classList.toggle('active', state.zenHideCount);
            btn.textContent = state.zenHideCount ? L('顯示計數', 'Show Count') : L('純粹放空', 'Zen Mode');
        };

        container.querySelectorAll('.cl-tab-btn').forEach(btn => {
            btn.onclick = () => {
                state.tab = btn.dataset.tab;
                container.querySelectorAll('.cl-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
                renderActiveToy();
            };
        });
    };

    const rt = {
        state, ico, L, CL_BANK, bumpCount,
        playBubblePop, playKeySwitch, playMechTick, playSquishBoing, playCeramicClink,
        startSandAudio, stopSandAudio,
        getSandAudio: () => sandAudio,
        setRaf: (id) => { activeRafs.add(id); return id; },
        cancelRaf: (id) => { cancelAnimationFrame(id); activeRafs.delete(id); },
        addTimer: (fn, ms) => {
            const id = setTimeout(() => {
                subTimers = subTimers.filter(t => t !== id);
                fn();
            }, ms);
            subTimers.push(id);
            return id;
        },
        addWindowListener: (type, fn) => {
            window.addEventListener(type, fn);
            subWinListeners.push([type, fn]);
        },
        clearWindowListeners: () => {
            subWinListeners.forEach(([type, fn]) => window.removeEventListener(type, fn));
            subWinListeners = [];
        },
        registerVisHandler: (fn) => {
            if (subVisHandler) document.removeEventListener('visibilitychange', subVisHandler);
            subVisHandler = fn;
            document.addEventListener('visibilitychange', fn);
        },
        hasChallengeTimer: () => Boolean(challengeTimer),
        setChallengeTimer: (id) => { clearInterval(challengeTimer); challengeTimer = id; },
        clearChallengeTimer: () => { clearInterval(challengeTimer); challengeTimer = null; },
        registerKbHandlers: (kd, ku) => {
            if (kbKeyDownHandler) window.removeEventListener('keydown', kbKeyDownHandler);
            if (kbKeyUpHandler) window.removeEventListener('keyup', kbKeyUpHandler);
            kbKeyDownHandler = kd; kbKeyUpHandler = ku;
            window.addEventListener('keydown', kd);
            window.addEventListener('keyup', ku);
        }
    };

    const tactile = window.SafeClickerToys && window.SafeClickerToys.mountTactile ? window.SafeClickerToys.mountTactile(rt) : {};

    const renderActiveToy = () => {
        cleanupSubStage();
        const stage = container.querySelector('#cl-stage');
        if (!stage) return;
        if (state.tab === 'bubbles' && tactile.renderBubbles) tactile.renderBubbles(stage);
        else if (state.tab === 'keypad' && tactile.renderKeypad) tactile.renderKeypad(stage);
        else if (state.tab === 'board' && tactile.renderBoard) tactile.renderBoard(stage);
        else if (state.tab === 'dough' && window.SafeClickerToys?.renderSquishyDough) window.SafeClickerToys.renderSquishyDough(stage, rt);
        else if (state.tab === 'sand' && window.SafeClickerToys?.renderZenSand) window.SafeClickerToys.renderZenSand(stage, rt);
        else if (window.SafeClickerToys?.renderMarbleTray) window.SafeClickerToys.renderMarbleTray(stage, rt);
    };

    window.currentFeatureBack = () => false;
    window.currentFeatureCleanup = () => { cleanupSubStage(); };

    buildShell();
    renderActiveToy();
};
