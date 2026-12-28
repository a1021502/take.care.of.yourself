/*
 * Safe Space - Feature: Healing Quotes (10x Edition)
 * Antique Hand-Crank Paper-Tape Music Box & Botanical Wax-Seal Bookplate Atelier:
 * - Circular brass crank with real-time Tempo Sweet-Spot resonance (harmony boost!)
 * - 8 vibrating steel comb teeth + rotating mainspring + 4 expressive Dough Listener moods
 * - 3 Web Audio timbres (Celesta / Warm Marimba / Ethereal Wind Chime)
 * - Interactive 8x5 Punched-Tape Melody Sequencer (compose/edit each quote's own song!)
 * - Drag-to-cut Brass Guillotine + 8 Botanical Flowers x 4 Paper Stocks x 3 Wax Seals
 * - Full Herbarium Playlist continuous autoplay + High-Res Illustrated PNG Bookplate Export
 */

renderers.renderQuotes = (container) => {
    const dataBank = window.SafeData && window.SafeData.get('quotes');
    if (!dataBank) {
        if (window.SafeData) {
            window.SafeData.load('quotes', './js/data/quotes-bank.json')
                .then(() => renderers.renderQuotes(container))
                .catch(() => {});
        }
        return;
    }

    const STORAGE_KEY = 'safeSpaceQuotesHerbarium';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;
    const cName = (c) => (isEn() && c && c.nameEn ? c.nameEn : (c ? c.name : ''));
    const tName = (t) => (isEn() && t && t.nameEn ? t.nameEn : (t ? t.name : ''));
    const pName = (p) => (isEn() && p && p.nameEn ? p.nameEn : (p ? p.name : ''));
    const qText = (q) => (isEn() && q && q.textEn ? q.textEn : (q ? q.text : ''));
    const qKw = (q) => (isEn() && q && q.keywordEn ? q.keywordEn : (q ? q.keyword : ''));
    const qNote = (q) => (isEn() && q && q.noteEn ? q.noteEn : (q ? q.note : ''));

    // Pentatonic C4..E5 (8 comb teeth)
    const SCALE = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
    const PUNCH_PITCHES = [7, 5, 4, 2, 0]; // top row high -> bottom row low

    const CARTRIDGES = dataBank.cartridges;
    const TIMBRES = dataBank.timbres;
    const PAPERS = dataBank.papers;
    const QUOTES_DB = dataBank.quotes;

    const SEALS = [
        { id: 'leaf', name: '抹茶嫩芽章', nameEn: 'Matcha Sprout Seal', color: '#7A9F6E', svg: `<svg width="28" height="28" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="15" fill="#7A9F6E" stroke="#58754F" stroke-width="2"/><circle cx="18" cy="18" r="11" stroke="#EBF2EA" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M18 24v-9M18 17c-4-.5-6-3.5-5-7 3.5.5 5 3 5 7Zm0-1c4-.5 6-3.5 5-7-3.5.5-5 3-5 7Z" stroke="#FFFDF9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
        { id: 'moon', name: '彎月星辰章', nameEn: 'Crescent Moon Seal', color: '#C9A24B', svg: `<svg width="28" height="28" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="15" fill="#C9A24B" stroke="#8C6D32" stroke-width="2"/><circle cx="18" cy="18" r="11" stroke="#FFF6DC" stroke-width="1.2"/><path d="M21 22a6 6 0 0 1-7-7 6.2 6.2 0 1 0 7 7Z" fill="#FFFDF9"/></svg>` },
        { id: 'dough', name: '麵團微笑章', nameEn: 'Dough Smile Seal', color: '#D67D68', svg: `<svg width="28" height="28" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="15" fill="#D67D68" stroke="#A65A49" stroke-width="2"/><circle cx="18" cy="18" r="11" stroke="#FCEAE6" stroke-width="1.2"/><circle cx="14.5" cy="16.5" r="1.4" fill="#FFFDF9"/><circle cx="21.5" cy="16.5" r="1.4" fill="#FFFDF9"/><path d="M15 21q3 2.5 6 0" stroke="#FFFDF9" stroke-width="1.7" stroke-linecap="round"/></svg>` }
    ];

    const FLOWERS = [
        { id: 'matcha', name: '抹茶嫩芽', nameEn: 'Matcha Sprout', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M24 41V20" stroke="#58754F" stroke-width="2.2" stroke-linecap="round"/><path d="M24 26C16 25 11 19 12 12c7 0 12 5 12 14Z" fill="#CFE3C8" stroke="#58754F" stroke-width="1.9"/><path d="M24 22c7-1 12-6 12-13-6.5.5-11.5 5-12 13Z" fill="#A9C99E" stroke="#58754F" stroke-width="1.9"/></svg>` },
        { id: 'chamomile', name: '洋甘菊', nameEn: 'Chamomile', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M24 42V25" stroke="#6E8B63" stroke-width="2" stroke-linecap="round"/><g stroke="#5C5552" stroke-width="1.5" fill="#FFFDF9"><ellipse cx="24" cy="11" rx="3" ry="6"/><ellipse cx="24" cy="27" rx="3" ry="6"/><ellipse cx="16" cy="19" rx="6" ry="3"/><ellipse cx="32" cy="19" rx="6" ry="3"/></g><circle cx="24" cy="19" r="5" fill="#F0C975" stroke="#5C5552" stroke-width="1.5"/></svg>` },
        { id: 'eucalyptus', name: '尤加利葉', nameEn: 'Eucalyptus', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M24 43C23 30 24 18 25 7" stroke="#5E7C88" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="31" r="5" fill="#C7DCE0" stroke="#5E7C88" stroke-width="1.7"/><circle cx="31" cy="26" r="4.8" fill="#D6E6E9" stroke="#5E7C88" stroke-width="1.7"/><circle cx="18" cy="18" r="4.4" fill="#D6E6E9" stroke="#5E7C88" stroke-width="1.7"/><circle cx="30" cy="13" r="4" fill="#C7DCE0" stroke="#5E7C88" stroke-width="1.7"/></svg>` },
        { id: 'ginkgo', name: '銀杏葉', nameEn: 'Ginkgo Leaf', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M24 42V27" stroke="#8C6D32" stroke-width="2" stroke-linecap="round"/><path d="M24 28C14 27 8 20 10 12c5 1 9 2 12 6 1-4 2-6 2-8 0 2 1 4 2 8 3-4 7-5 12-6 2 8-4 15-14 16Z" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.8"/></svg>` },
        { id: 'lavender', name: '薰衣草', nameEn: 'Lavender', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M24 43V11" stroke="#6F5B78" stroke-width="2" stroke-linecap="round"/><g fill="#D7BFE0" stroke="#6F5B78" stroke-width="1.4"><ellipse cx="20" cy="28" rx="3.4" ry="2.1"/><ellipse cx="28" cy="25" rx="3.4" ry="2.1"/><ellipse cx="20" cy="20" rx="3.4" ry="2.1"/><ellipse cx="28" cy="17" rx="3.4" ry="2.1"/><ellipse cx="24" cy="10" rx="2.4" ry="3.2"/></g></svg>` },
        { id: 'statice', name: '星辰花', nameEn: 'Statice', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M24 42V22M24 30l-8-9M24 27l9-8" stroke="#7A8A6E" stroke-width="1.8" stroke-linecap="round"/><g fill="#F4C7BC" stroke="#A65A49" stroke-width="1.4"><path d="M16 14l1.5 3.5L21 19l-3.5 1.5L16 24l-1.5-3.5L11 19l3.5-1.5Z"/><path d="M33 12l1.4 3.2L37.5 16.5l-3.1 1.3L33 21l-1.4-3.2-3.1-1.3 3.1-1.3Z"/><path d="M24 7l1.6 3.8L29.5 12.5l-3.9 1.6L24 18l-1.6-3.9-3.9-1.6 3.9-1.7Z"/></g></svg>` },
        { id: 'sakura', name: '粉櫻花', nameEn: 'Sakura', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><g fill="#FADADD" stroke="#B87A84" stroke-width="1.5"><path d="M24 24C18 14 20 8 24 11C28 8 30 14 24 24Z"/><path d="M24 24C34 18 40 20 37 24C40 28 34 30 24 24Z"/><path d="M24 24C30 34 28 40 24 37C20 40 18 34 24 24Z"/><path d="M24 24C14 30 8 28 11 24C8 20 14 18 24 24Z"/></g><circle cx="24" cy="24" r="3.2" fill="#F2C879"/></svg>` },
        { id: 'clover', name: '幸運四葉草', nameEn: 'Four-Leaf Clover', svg: `<svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M24 42V24" stroke="#58754F" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="18" r="6" fill="#A9C99E" stroke="#58754F" stroke-width="1.6"/><circle cx="30" cy="18" r="6" fill="#BFE0B4" stroke="#58754F" stroke-width="1.6"/><circle cx="18" cy="28" r="5.5" fill="#BFE0B4" stroke="#58754F" stroke-width="1.6"/><circle cx="30" cy="28" r="5.5" fill="#A9C99E" stroke="#58754F" stroke-width="1.6"/></svg>` }
    ];

    let state = {
        cartId: 'dew',
        timbre: 'celesta',
        quoteIndex: 0,
        progress: 0,
        crankAngle: 0,
        lastSoundAngle: 0,
        completedCount: 0,
        isGold: false,
        sweetResonance: false,
        currentQuote: null,
        punchGrid: Array.from({ length: 8 }, () => new Set()), // custom editable 8-step punched melody
        sequencerOpen: false,
        autoCranking: false,
        selectedFlower: 'matcha',
        selectedPaper: 'ivory',
        selectedSeal: 'leaf',
        herbarium: SafeStorage.getJSON(STORAGE_KEY, []),
        herbFilter: 'all',
        playlistPlaying: false
    };

    let rafId = null;
    let ambientRaf = null;
    let ambientDust = [];
    let acousticBursts = [];
    let tiltCleanup = null;
    let isDraggingCrank = false;
    let prevPointerAngle = 0;
    let lastCrankTs = 0;
    let angularSpeed = 0;
    let replayTimers = [];
    let renderedCompleteQuote = null;
    let quotesDestroyed = false;
    let wakeAmbient = () => {};

    // 3 Procedural Web Audio Timbres
    const playTone = (scaleIdx, vol = 0.13, harmony = false) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const freq = SCALE[((scaleIdx % SCALE.length) + SCALE.length) % SCALE.length];

        const strike = (f, v) => {
            const o1 = ctx.createOscillator();
            const o2 = ctx.createOscillator();
            const g = ctx.createGain();
            const g2 = ctx.createGain();

            if (state.timbre === 'marimba') {
                o1.type = 'sine'; o2.type = 'sine';
                o1.frequency.setValueAtTime(f * 0.5, now);
                o2.frequency.setValueAtTime(f * 2.0, now);
                g2.gain.setValueAtTime(0.18, now);
                g2.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                g.gain.setValueAtTime(0.0001, now);
                g.gain.linearRampToValueAtTime(v * 1.25, now + 0.008);
                g.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
            } else if (state.timbre === 'chime') {
                o1.type = 'sine'; o2.type = 'sine';
                o1.frequency.setValueAtTime(f * 2, now);
                o2.frequency.setValueAtTime(f * 5.42, now);
                g2.gain.setValueAtTime(0.14, now);
                g2.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
                g.gain.setValueAtTime(0.0001, now);
                g.gain.linearRampToValueAtTime(v * 0.72, now + 0.015);
                g.gain.exponentialRampToValueAtTime(0.0006, now + 2.1);
            } else {
                o1.type = 'sine'; o2.type = 'triangle';
                o1.frequency.setValueAtTime(f, now);
                o2.frequency.setValueAtTime(f * 2.998, now);
                g2.gain.setValueAtTime(0.15, now);
                g2.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                g.gain.setValueAtTime(0.0001, now);
                g.gain.linearRampToValueAtTime(v, now + 0.012);
                g.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);
            }
            o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(ctx.destination);
            o1.start(now); o2.start(now);
            o1.stop(now + 2.2); o2.stop(now + 0.7);
        };

        strike(freq, vol);
        if (harmony) strike(SCALE[(scaleIdx + 2) % SCALE.length], vol * 0.45);

        // Animate corresponding steel comb tooth + acoustic canvas spark!
        const toothIdx = ((scaleIdx % 8) + 8) % 8;
        const tooth = container.querySelector(`#qt-tooth-${toothIdx}`);
        if (tooth) {
            tooth.classList.add('plucked');
            setTimeout(() => tooth.classList.remove('plucked'), 160);
        }
        if (!window.SafeFX?.prefersReducedMotion?.() && acousticBursts.length < 36) {
            acousticBursts.push({
                xRatio: 0.25 + toothIdx * 0.055,
                yRatio: 0.72,
                vx: (Math.random() - 0.5) * 0.9,
                vy: -(1.4 + Math.random() * 1.4),
                size: harmony ? 7 : 5,
                life: 1,
                gold: harmony || state.isGold
            });
        }
    };

    const playGearClick = () => {
        window.SafeAudio?.tone({ freq: 520, endFreq: 140, type: 'triangle', dur: 0.026, vol: 0.04, attack: 0.002 });
    };

    const playScissorSnip = () => {
        window.SafeAudio?.noise({ dur: 0.18, vol: 0.14, filterType: 'bandpass', freq: 2600, endFreq: 850, q: 3.2, attack: 0.004 });
    };

    const initPunchFromMelody = (melody) => {
        state.punchGrid = Array.from({ length: 8 }, (_, col) => {
            const set = new Set();
            const raw = melody[col % melody.length];
            // Snap raw pitch index to closest punch row
            let bestRow = 2, bestDiff = 99;
            PUNCH_PITCHES.forEach((p, rIdx) => {
                const d = Math.abs(p - (raw % 8));
                if (d < bestDiff) { bestDiff = d; bestRow = rIdx; }
            });
            set.add(bestRow);
            return set;
        });
    };

    const serializePunch = () => state.punchGrid.map(s => Array.from(s));

    const resetResonanceState = () => {
        state.sweetResonance = false;
        angularSpeed = 0;
        const tempoPill = container.querySelector('#qt-tempo-pill');
        const tempoTxt = container.querySelector('#qt-tempo-txt');
        if (tempoPill) tempoPill.className = 'qt-tempo-pill';
        if (tempoTxt) tempoTxt.textContent = L('溫柔轉動中…', 'Ready to turn gently…');
        if (typeof updateDoughMood === 'function') updateDoughMood('calm');
    };

    const pickNextQuote = () => {
        clearReplayTimers();
        resetResonanceState();
        const list = QUOTES_DB[state.cartId] || QUOTES_DB.dew;
        let nextIdx = Math.floor(Math.random() * list.length);
        if (list.length > 1 && nextIdx === state.quoteIndex) nextIdx = (nextIdx + 1) % list.length;
        state.quoteIndex = nextIdx;
        state.currentQuote = list[state.quoteIndex];
        state.progress = 0;
        renderedCompleteQuote = null;
        state.sequencerOpen = false;
        initPunchFromMelody(state.currentQuote.melody);
        const hour = new Date().getHours();
        state.isGold = (state.completedCount > 0 && state.completedCount % 4 === 0) || (hour >= 23 || hour < 5 ? Math.random() < 0.35 : false);
        state.selectedPaper = state.isGold ? 'gold' : 'ivory';
        container.querySelectorAll('[data-paper]').forEach(x => x.classList.toggle('active', x.dataset.paper === state.selectedPaper));
    };

    const clearReplayTimers = (opts = {}) => {
        replayTimers.forEach(t => clearTimeout(t));
        replayTimers = [];
        if (!opts.keepPlaylist) {
            state.playlistPlaying = false;
            const playAllBtn = container.querySelector('#qt-herb-playall');
            if (playAllBtn) playAllBtn.innerHTML = `${ico('music', 12)}<span>${L('整本輪播', 'Play All')}</span>`;
        }
        container.querySelectorAll('.qt-punch-col.playing').forEach(c => c.classList.remove('playing'));
    };

    const playPunchGrid = (gridArr, cartId, isGold, onDone = null, opts = {}) => {
        clearReplayTimers(opts);
        const cart = CARTRIDGES.find(c => c.id === cartId) || CARTRIDGES[0];
        const cols = gridArr || serializePunch();
        cols.forEach((rows, cIdx) => {
            const t = setTimeout(() => {
                container.querySelectorAll('.qt-punch-col').forEach((el, idx) => el.classList.toggle('playing', idx === cIdx));
                rows.forEach(r => {
                    const pitch = PUNCH_PITCHES[r] !== undefined ? PUNCH_PITCHES[r] : 2;
                    playTone(pitch + cart.shift, 0.12, isGold || state.sweetResonance);
                });
                if (cIdx === cols.length - 1) {
                    const tEnd = setTimeout(() => {
                        container.querySelectorAll('.qt-punch-col.playing').forEach(el => el.classList.remove('playing'));
                        if (onDone) onDone();
                    }, 300);
                    replayTimers.push(tEnd);
                }
            }, cIdx * 230);
            replayTimers.push(t);
        });
    };

    const renderPunchSequencer = () => {
        const panel = container.querySelector('#qt-punch-panel');
        if (!panel) return;
        panel.classList.toggle('open', state.sequencerOpen);
        const gridEl = panel.querySelector('#qt-punch-grid');
        gridEl.innerHTML = state.punchGrid.map((rowSet, col) => `
            <div class="qt-punch-col" data-pcol="${col}">
                ${PUNCH_PITCHES.map((p, rIdx) => `
                    <button type="button" class="qt-punch-dot ${rowSet.has(rIdx) ? 'punched' : ''}" data-c="${col}" data-r="${rIdx}" aria-pressed="${rowSet.has(rIdx)}" aria-label="${L(`第 ${col + 1} 拍音高 ${rIdx + 1}`, `Beat ${col + 1} Pitch ${rIdx + 1}`)}"></button>
                `).join('')}
            </div>
        `).join('');

        gridEl.querySelectorAll('.qt-punch-dot').forEach(dot => {
            dot.onclick = () => {
                const c = parseInt(dot.dataset.c, 10);
                const r = parseInt(dot.dataset.r, 10);
                if (state.punchGrid[c].has(r)) state.punchGrid[c].delete(r);
                else {
                    state.punchGrid[c].add(r);
                    const cart = CARTRIDGES.find(x => x.id === state.cartId) || CARTRIDGES[0];
                    playTone(PUNCH_PITCHES[r] + cart.shift, 0.11, false);
                }
                dot.classList.toggle('punched', state.punchGrid[c].has(r));
            };
        });
    };

    const buildHTML = () => {
        const holes = Array.from({ length: 7 }, (_, i) => `<div class="qt-hole" data-h="${i}"></div>`).join('');
        const combTeeth = Array.from({ length: 8 }, (_, i) =>
            `<g class="qt-tooth-hit" data-tooth="${i}" style="cursor:pointer;">
                <rect x="${91 + i * 8}" y="96" width="8" height="34" fill="transparent"/>
                <line id="qt-tooth-${i}" class="qt-comb-tooth" x1="${95 + i * 8}" y1="127" x2="${95 + i * 8}" y2="${100 + i * 2}" stroke="var(--qt-brass)" stroke-width="2.5" stroke-linecap="round"/>
            </g>`
        ).join('');

        container.innerHTML = `
            <div class="qt-app" id="qt-app">
                <div class="qt-topbar">
                    <div class="qt-cartridges">
                        ${CARTRIDGES.map(c => `
                            <button class="qt-cart-btn ${c.id === state.cartId ? 'active' : ''}" data-cart="${c.id}" style="--cart-color:${c.color};--cart-bg:${c.bg};">
                                <span class="qt-cart-dot"></span><span>${cName(c)}</span>
                            </button>
                        `).join('')}
                    </div>
                    <button class="qt-herb-btn" id="qt-open-herb">
                        ${ico('book', 13)}<span>${L('標本冊', 'Herbarium')}</span>
                        <span class="qt-herb-badge" id="qt-herb-count">${state.herbarium.length}</span>
                    </button>
                </div>

                <div class="qt-substrip">
                    <div class="qt-timbre-pills">
                        ${TIMBRES.map(t => `<button class="qt-tiny-pill ${t.id === state.timbre ? 'active' : ''}" data-timbre="${t.id}">${tName(t)}</button>`).join('')}
                    </div>
                    <div class="qt-tempo-pill" id="qt-tempo-pill"><span class="qt-tempo-dot"></span><span id="qt-tempo-txt">${L('待機中 · 緩慢轉動開啟共鳴', 'Ready · Turn slowly for harmony')}</span></div>
                </div>

                <div class="qt-stage" id="qt-stage">
                    <canvas class="qt-stage-canvas" id="qt-stage-canvas"></canvas>
                    <div class="qt-tape-zone">
                        <div class="qt-tape-slip" id="qt-tape-slip">
                            <div class="qt-perf qt-perf-left">${holes}</div>
                            <div class="qt-perf qt-perf-right">${holes}</div>
                            <div class="qt-slip-header">
                                <span class="qt-slip-tag" id="qt-slip-tag"></span>
                                <span id="qt-slip-pct">${L('順時針畫圓轉動曲柄', 'Turn the brass crank clockwise')}</span>
                            </div>
                            <div class="qt-quote-text" id="qt-quote-text"></div>
                            <div class="qt-slip-whisper" id="qt-slip-whisper"></div>

                            <!-- Interactive Punched-Score Editor -->
                            <div class="qt-punch-panel" id="qt-punch-panel">
                                <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.68rem;color:var(--qt-sub);">
                                    <span>${L('點按圓孔，親自幫這句話打孔編曲', 'Tap holes to compose your own music-box melody')}</span>
                                    <button class="qt-tiny-pill" id="qt-seq-play">${ico('music', 11)} ${L('試聽', 'Play')}</button>
                                </div>
                                <div class="qt-punch-grid" id="qt-punch-grid"></div>
                            </div>

                            <div class="qt-slip-actions" id="qt-slip-actions">
                                <button class="qt-mini-btn" id="qt-btn-replay">${ico('music', 12)}<span>${L('重聽', 'Replay')}</span></button>
                                <button class="qt-mini-btn" id="qt-btn-compose">${ico('sparkles', 12)}<span>${L('改編打孔譜', 'Edit Score')}</span></button>
                                <button class="qt-mini-btn primary" id="qt-btn-press">${ico('leaf', 12)}<span>${L('壓花封存', 'Press & Keep')}</span></button>
                                <button class="qt-mini-btn" id="qt-btn-next">${ico('refresh', 12)}<span>${L('下一箋', 'Next')}</span></button>
                            </div>

                            <!-- Drag-to-cut Brass Guillotine Rail -->
                            <div class="qt-cut-rail" id="qt-cut-rail">
                                <div class="qt-cut-slider" id="qt-cut-slider">${ico('arrowRight', 13)}</div>
                                <span class="qt-cut-hint">${L('向右滑動黃銅裁紙刀 · 剪下這張紙箋', 'Slide brass cutter right to trim this slip')}</span>
                            </div>
                        </div>
                    </div>

                    <div class="qt-box-zone">
                        <div class="qt-box-svg-wrap">
                            <svg class="qt-box-svg" viewBox="0 0 390 176" fill="none">
                                <ellipse cx="192" cy="166" rx="152" ry="8" fill="rgba(92,85,82,0.12)"/>
                                <!-- Brass Output Slot -->
                                <rect x="78" y="10" width="208" height="14" rx="5" fill="var(--qt-brass)" stroke="var(--qt-ink)" stroke-width="2"/>
                                <rect x="88" y="15" width="188" height="4" rx="2" fill="var(--qt-ink)" opacity="0.55"/>
                                <!-- Wooden Body -->
                                <rect x="64" y="20" width="236" height="134" rx="18" fill="var(--qt-wood)" stroke="var(--qt-ink)" stroke-width="2.4"/>
                                <rect x="74" y="30" width="216" height="114" rx="12" fill="var(--qt-surface)" opacity="0.58" stroke="var(--qt-wood-dark)" stroke-width="1.5"/>

                                <!-- Glass Window revealing Brass Mechanism -->
                                <rect x="86" y="42" width="138" height="92" rx="10" fill="var(--qt-paper)" stroke="var(--qt-ink)" stroke-width="2"/>
                                <!-- Vibrating Steel Comb -->
                                <g>${combTeeth}</g>
                                <rect x="91" y="125" width="70" height="6" rx="3" fill="var(--qt-brass)" stroke="var(--qt-ink)" stroke-width="1.4"/>
                                <!-- Mainspring Spiral + Dual Gears -->
                                <g id="qt-gear-1" transform="translate(124 74)">
                                    <circle r="19" fill="var(--qt-brass-light)" stroke="var(--qt-ink)" stroke-width="2" stroke-dasharray="6 4"/>
                                    <circle r="12" fill="var(--qt-brass)" stroke="var(--qt-ink)" stroke-width="1.7"/>
                                    <circle r="4.5" fill="var(--qt-paper)" stroke="var(--qt-ink)" stroke-width="1.5"/>
                                    <line x1="-11" y1="0" x2="11" y2="0" stroke="var(--qt-ink)" stroke-width="1.5"/>
                                    <line x1="0" y1="-11" x2="0" y2="11" stroke="var(--qt-ink)" stroke-width="1.5"/>
                                </g>
                                <g id="qt-gear-2" transform="translate(174 92)">
                                    <circle r="24" fill="var(--qt-accent-soft)" stroke="var(--qt-ink)" stroke-width="2" stroke-dasharray="7 5"/>
                                    <circle r="17" fill="var(--qt-accent)" opacity="0.38" stroke="var(--qt-ink)" stroke-width="1.7"/>
                                    <path d="M0 -9 A9 9 0 1 1 -8 4 A5 5 0 1 1 3 1" stroke="var(--qt-ink)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
                                </g>
                                <!-- Micro Flywheel Governor + Oscillating Brass Escapement -->
                                <g id="qt-gear-3" transform="translate(205 62)">
                                    <circle r="11" fill="var(--qt-brass-light)" stroke="var(--qt-ink)" stroke-width="1.5" stroke-dasharray="4 3"/>
                                    <line x1="-8" y1="0" x2="8" y2="0" stroke="var(--qt-ink)" stroke-width="1.4"/>
                                    <line x1="0" y1="-8" x2="0" y2="8" stroke="var(--qt-ink)" stroke-width="1.4"/>
                                    <circle r="3" fill="var(--qt-accent)"/>
                                </g>
                                <g id="qt-pendulum" transform="translate(205 94)">
                                    <line x1="0" y1="0" x2="0" y2="26" stroke="var(--qt-brass)" stroke-width="2" stroke-linecap="round"/>
                                    <circle cx="0" cy="27" r="5" fill="var(--qt-brass-light)" stroke="var(--qt-ink)" stroke-width="1.4"/>
                                </g>
                                <!-- Glass Reflection -->
                                <line x1="94" y1="48" x2="116" y2="48" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.55"/>

                                <!-- Expressive Canon Dough Listener (porcelain warmth & peach cheeks) -->
                                <g id="qt-dough-listener" transform="translate(6 86) scale(0.76)">
                                    <path d="M50 15C30 15 10 30 10 60C10 85 25 95 50 95C75 95 90 85 90 60C90 30 70 15 50 15Z" fill="var(--dough-hi, #FFFDF9)" stroke="var(--dough-stroke, #5C5552)" stroke-width="2.6"/>
                                    <path d="M26 35 Q36 24 50 23" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
                                    <ellipse cx="26" cy="63" rx="5.5" ry="3.3" fill="var(--dough-blush, #F5BDB2)" opacity="0.86"/>
                                    <ellipse cx="74" cy="63" rx="5.5" ry="3.3" fill="var(--dough-blush, #F5BDB2)" opacity="0.86"/>
                                    <g id="qt-dough-face">
                                        <path d="M31 54 Q36 50 41 54 M59 54 Q64 50 69 54" stroke="#5C5552" stroke-width="2.6" stroke-linecap="round"/>
                                        <path d="M45 66 Q50 71 55 66" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>
                                    </g>
                                </g>

                                <!-- Brass Crank with Sweet-Spot Halo -->
                                <g id="qt-crank-center" transform="translate(284 88)">
                                    <circle id="qt-sweet-halo" r="56" stroke="var(--qt-brass)" stroke-width="3" opacity="0.22"/>
                                    <circle r="50" stroke="var(--qt-brass)" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.7"/>
                                    <circle r="15" fill="var(--qt-brass)" stroke="var(--qt-ink)" stroke-width="2.2"/>
                                    <circle r="6" fill="var(--qt-brass-light)" stroke="var(--qt-ink)" stroke-width="1.6"/>
                                    <g id="qt-crank-arm">
                                        <rect x="-5" y="-48" width="10" height="50" rx="5" fill="var(--qt-brass-light)" stroke="var(--qt-ink)" stroke-width="2"/>
                                        <circle cx="0" cy="-44" r="14.5" fill="var(--qt-accent)" stroke="var(--qt-ink)" stroke-width="2.2"/>
                                        <circle cx="-4" cy="-48" r="3.2" fill="#FFFFFF" opacity="0.55"/>
                                    </g>
                                    <circle class="qt-crank-hitbox" id="qt-crank-hitbox" r="64" fill="transparent"/>
                                </g>
                            </svg>
                        </div>

                        <div class="qt-progress-track"><div class="qt-progress-fill" id="qt-progress-fill"></div></div>
                        <div class="qt-controls-row">
                            <span class="qt-hint-text">${L('溫柔勻速轉動右側搖桿可觸發「黃金和聲共鳴」', 'Turn the crank gently at a steady pace for Golden Harmony')}</span>
                            <button class="qt-auto-btn" id="qt-auto-btn">${ico('music', 12)}<span>${L('自動輕搖', 'Auto Crank')}</span></button>
                        </div>
                    </div>
                </div>

                <!-- Botanical Bookplate Craft Atelier Overlay -->
                <div class="qt-overlay" id="qt-press-overlay">
                    <div class="qt-ov-header">
                        <div class="qt-ov-title">${ico('leaf', 16)}<span>${L('溫室藏書票壓花工坊', 'Pressed-Flower Bookplate Studio')}</span></div>
                        <button class="qt-icon-pill" id="qt-close-press">${ico('close', 12)}<span>${L('返回', 'Back')}</span></button>
                    </div>
                    <div class="qt-ov-scroll">
                        <div class="qt-preview-card" id="qt-press-preview">
                            <div id="qt-preview-flower"></div>
                            <div class="qt-preview-quote" id="qt-preview-quote"></div>
                            <div class="qt-preview-seal" id="qt-preview-seal"></div>
                        </div>

                        <div class="qt-craft-label">${L('1. 挑選壓花標本（8 款手繪乾燥花）', '1. Pick a Pressed Botanical (8 Hand-Drawn Florals)')}</div>
                        <div class="qt-flower-grid">
                            ${FLOWERS.map(f => `<div class="qt-flower-card ${f.id === state.selectedFlower ? 'selected' : ''}" data-flower="${f.id}" role="button" tabindex="0" aria-pressed="${f.id === state.selectedFlower}">${f.svg}<span class="qt-flower-name">${L(f.name, f.nameEn)}</span></div>`).join('')}
                        </div>

                        <div class="qt-craft-label">${L('2. 選擇紙箋材質', '2. Choose Cotton Paper Stock')}</div>
                        <div class="qt-row-opts">
                            ${PAPERS.map(p => `<button class="qt-tiny-pill ${p.id === state.selectedPaper ? 'active' : ''}" data-paper="${p.id}">${pName(p)}</button>`).join('')}
                        </div>

                        <div class="qt-craft-label">${L('3. 壓上專屬火漆蠟封', '3. Stamp a Wax Seal')}</div>
                        <div class="qt-row-opts">
                            ${SEALS.map(s => `<button class="qt-tiny-pill ${s.id === state.selectedSeal ? 'active' : ''}" data-seal="${s.id}">${L(s.name, s.nameEn)}</button>`).join('')}
                        </div>

                        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px;padding-bottom:10px;">
                            <button class="qt-mini-btn primary" id="qt-confirm-save" style="padding:9px 18px;font-size:0.82rem;">${ico('check', 14)}<span>${L('收入溫室標本冊', 'Save to Herbarium')}</span></button>
                            <button class="qt-mini-btn" id="qt-export-png" style="padding:9px 14px;font-size:0.82rem;">${ico('download', 14)}<span>${L('匯出插畫明信片 PNG', 'Export Keepsake PNG')}</span></button>
                        </div>
                    </div>
                </div>

                <!-- Herbarium Playlist & Archive Overlay -->
                <div class="qt-overlay" id="qt-herb-overlay">
                    <div class="qt-ov-header">
                        <div class="qt-ov-title">${ico('book', 16)}<span>${L('紙箋標本冊', 'Botanical Herbarium')}</span></div>
                        <div style="display:flex;gap:6px;">
                            <button class="qt-icon-pill" id="qt-herb-playall">${ico('music', 12)}<span>${L('整本輪播', 'Play All')}</span></button>
                            <button class="qt-icon-pill" id="qt-close-herb">${ico('close', 12)}<span>${L('返回', 'Back')}</span></button>
                        </div>
                    </div>
                    <div style="display:flex;gap:5px;margin-bottom:8px;overflow-x:auto;scrollbar-width:none;">
                        <button class="qt-tiny-pill active" data-hfilt="all">${L('全部', 'All')}</button>
                        ${CARTRIDGES.map(c => `<button class="qt-tiny-pill" data-hfilt="${c.id}">${cName(c)}</button>`).join('')}
                    </div>
                    <div class="qt-ov-scroll"><div class="qt-herb-list" id="qt-herb-list"></div></div>
                </div>
            </div>
        `;
    };

    const spawnNoteParticle = (isGolden) => {
        const stage = container.querySelector('#qt-stage');
        if (!stage) return;
        const p = document.createElement('div');
        p.className = 'qt-note-float';
        p.innerHTML = ico(isGolden ? 'sparkles' : 'music', isGolden ? 17 : 14);
        p.style.left = (32 + Math.random() * 40) + '%';
        p.style.bottom = '112px';
        p.style.setProperty('--nx', ((Math.random() - 0.5) * 50) + 'px');
        stage.appendChild(p);
        setTimeout(() => p.remove(), 1350);
    };

    const updateDoughMood = (mode) => {
        const face = container.querySelector('#qt-dough-face');
        if (!face) return;
        if (mode === 'fast') {
            face.innerHTML = `<circle cx="36" cy="54" r="4" stroke="#5C5552" stroke-width="2" fill="none"/><circle cx="64" cy="54" r="4" stroke="#5C5552" stroke-width="2" fill="none"/><ellipse cx="50" cy="69" rx="4.5" ry="6" fill="#5C5552"/>`;
        } else if (mode === 'sweet') {
            face.innerHTML = `<path d="M30 55 Q36 48 42 55 M58 55 Q64 48 70 55" stroke="#5C5552" stroke-width="2.6" stroke-linecap="round"/><path d="M43 65 Q50 74 57 65" stroke="#5C5552" stroke-width="2.4" stroke-linecap="round"/>`;
        } else {
            face.innerHTML = `<path d="M31 54 Q36 50 41 54 M59 54 Q64 50 69 54" stroke="#5C5552" stroke-width="2.6" stroke-linecap="round"/><path d="M45 66 Q50 71 55 66" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>`;
        }
    };

    const updateVisuals = () => {
        const slip = container.querySelector('#qt-tape-slip');
        const quoteEl = container.querySelector('#qt-quote-text');
        const tagEl = container.querySelector('#qt-slip-tag');
        const pctEl = container.querySelector('#qt-slip-pct');
        const fillEl = container.querySelector('#qt-progress-fill');
        const actionsEl = container.querySelector('#qt-slip-actions');
        const cutRail = container.querySelector('#qt-cut-rail');
        const whisperEl = container.querySelector('#qt-slip-whisper');
        const gear1 = container.querySelector('#qt-gear-1');
        const gear2 = container.querySelector('#qt-gear-2');
        const crankArm = container.querySelector('#qt-crank-arm');
        const dough = container.querySelector('#qt-dough-listener');
        const halo = container.querySelector('#qt-sweet-halo');
        if (!slip || !state.currentQuote) return;

        const cart = CARTRIDGES.find(c => c.id === state.cartId) || CARTRIDGES[0];
        slip.classList.toggle('is-gold', state.isGold);
        tagEl.innerHTML = state.isGold
            ? `${ico('sparkles', 12)} <span style="color:var(--qt-brass)">${L('深夜微光燙金限定箋', 'Limited Midnight Gold Foil')}</span>`
            : `<span class="qt-cart-dot" style="background:${cart.color}"></span><span>${cName(cart)}</span>`;

        const fullText = qText(state.currentQuote);
        const visibleCount = Math.floor(fullText.length * state.progress);

        if (state.progress >= 1) {
            if (renderedCompleteQuote !== fullText) {
                renderedCompleteQuote = fullText;
                const kw = qKw(state.currentQuote);
                if (kw && fullText.includes(kw)) {
                    const idxKw = fullText.indexOf(kw);
                    const before = escapeHTML(fullText.slice(0, idxKw));
                    const after = escapeHTML(fullText.slice(idxKw + kw.length));
                    quoteEl.innerHTML = `${before}<span class="qt-keyword" id="qt-kw-trigger" role="button" tabindex="0">${escapeHTML(kw)}</span>${after}`;
                } else {
                    quoteEl.innerHTML = escapeHTML(fullText);
                }
                const kwEl = quoteEl.querySelector('#qt-kw-trigger');
                if (kwEl) {
                    const toggleWhisper = () => {
                        whisperEl.innerHTML = `<strong>${L('麵糰悄悄話：', 'Dough Whisper: ')}</strong>${escapeHTML(qNote(state.currentQuote))}`;
                        whisperEl.classList.toggle('show');
                        playTone(6, 0.09, true);
                    };
                    kwEl.onclick = toggleWhisper;
                    kwEl.addEventListener('keydown', (ev) => {
                        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggleWhisper(); }
                    });
                }
            }
            pctEl.textContent = L('點發光詞看悄悄話 · 或改編打孔樂譜', 'Tap highlighted phrase for a note · or edit melody');
            actionsEl.classList.add('ready');
            cutRail.classList.add('ready');
        } else {
            renderedCompleteQuote = null;
            quoteEl.textContent = fullText.slice(0, visibleCount) || '……';
            whisperEl.classList.remove('show');
            actionsEl.classList.remove('ready');
            cutRail.classList.remove('ready');
            pctEl.textContent = state.progress === 0
                ? L('順時針畫圓轉動曲柄', 'Turn the brass crank clockwise')
                : L(`紙帶捲出 ${Math.round(state.progress * 100)}%`, `Unrolling ${Math.round(state.progress * 100)}%`);
        }

        const emergeScale = 0.62 + 0.38 * state.progress;
        slip.style.transform = `translateY(${(1 - state.progress) * 20}px) scaleY(${emergeScale})`;
        fillEl.style.width = `${Math.round(state.progress * 100)}%`;

        const litCount = Math.round(state.progress * 7);
        slip.querySelectorAll('.qt-hole').forEach(h => h.classList.toggle('lit', parseInt(h.dataset.h, 10) < litCount));

        crankArm.setAttribute('transform', `rotate(${state.crankAngle})`);
        gear1.setAttribute('transform', `translate(124 74) rotate(${state.crankAngle * 1.45})`);
        gear2.setAttribute('transform', `translate(174 92) rotate(${-state.crankAngle * 0.95})`);
        const gear3 = container.querySelector('#qt-gear-3');
        const pend = container.querySelector('#qt-pendulum');
        if (gear3) gear3.setAttribute('transform', `translate(205 62) rotate(${state.crankAngle * 2.8})`);
        if (pend) pend.setAttribute('transform', `translate(205 94) rotate(${(Math.sin(state.crankAngle * 0.14) * 18).toFixed(1)})`);
        const nod = Math.sin(state.crankAngle * 0.05) * 4.5;
        dough.setAttribute('transform', `translate(6 ${86 + Math.abs(nod) * 0.5}) rotate(${nod} 38 58) scale(0.76)`);
        if (halo) halo.setAttribute('opacity', state.sweetResonance ? '0.92' : '0.22');
    };

    const startAmbientCanvas = () => {
        const cv = container.querySelector('#qt-stage-canvas');
        if (!cv) return;
        const c2d = cv.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const resize = () => {
            const r = cv.getBoundingClientRect();
            const w = Math.max(260, r.width || 400), h = Math.max(240, r.height || 360);
            cv.width = w * dpr; cv.height = h * dpr;
            c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
            return { w, h };
        };
        let dim = resize();
        ambientDust = Array.from({ length: 26 }, () => ({
            x: Math.random() * dim.w, y: Math.random() * dim.h,
            r: 1.2 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 0.25, vy: -(0.15 + Math.random() * 0.35),
            ph: Math.random() * Math.PI * 2
        }));

        let lastAmbTs = 0;
        const frame = (now = performance.now()) => {
            if (quotesDestroyed || document.hidden) { ambientRaf = null; lastAmbTs = 0; return; }
            const ovOpen = container.querySelector('.qt-overlay.open');
            if (ovOpen) { ambientRaf = null; lastAmbTs = 0; return; }
            const dtScale = lastAmbTs ? Math.min(2.5, Math.max(0.2, (now - lastAmbTs) / 16.667)) : 1;
            lastAmbTs = now;
            const cw = cv.clientWidth || dim.w, ch = cv.clientHeight || dim.h;
            if (Math.abs(cw - dim.w) > 8 || Math.abs(ch - dim.h) > 8) dim = resize();
            c2d.clearRect(0, 0, dim.w, dim.h);

            // Golden harmony aura behind music box during Sweet-Spot resonance
            if (state.sweetResonance || state.isGold) {
                const gr = c2d.createRadialGradient(dim.w * 0.45, dim.h * 0.72, 10, dim.w * 0.45, dim.h * 0.72, dim.w * 0.46);
                gr.addColorStop(0, 'rgba(237, 212, 148, 0.24)');
                gr.addColorStop(1, 'rgba(237, 212, 148, 0)');
                c2d.fillStyle = gr;
                c2d.fillRect(0, 0, dim.w, dim.h);
            }

            // Warm sunlit studio dust motes (dt-normalized for 120Hz displays)
            ambientDust.forEach(p => {
                p.x += (p.vx + Math.sin(now * 0.001 + p.ph) * 0.18) * dtScale;
                p.y += p.vy * (state.sweetResonance ? 2.1 : 1) * dtScale;
                if (p.y < -8) { p.y = dim.h + 8; p.x = Math.random() * dim.w; }
                const a = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(now * 0.002 + p.ph));
                c2d.fillStyle = state.sweetResonance ? `rgba(218, 178, 86, ${a * 1.4})` : `rgba(198, 168, 118, ${a})`;
                c2d.beginPath(); c2d.arc(p.x, p.y, p.r, 0, Math.PI * 2); c2d.fill();
            });

            // Floating acoustic notes & golden sparks from plucked steel teeth
            for (let i = acousticBursts.length - 1; i >= 0; i--) {
                const b = acousticBursts[i];
                if (b.px === undefined) { b.px = b.xRatio * dim.w; b.py = b.yRatio * dim.h; }
                b.px += (b.vx + Math.sin(now * 0.006 + i) * 0.45) * dtScale;
                b.py += b.vy * dtScale;
                b.life -= 0.016 * dtScale;
                if (b.life <= 0) { acousticBursts.splice(i, 1); continue; }
                c2d.save();
                c2d.globalAlpha = b.life;
                c2d.fillStyle = b.gold ? '#D4A373' : '#7A9F6E';
                c2d.strokeStyle = b.gold ? '#D4A373' : '#7A9F6E';
                c2d.lineWidth = 1.6;
                c2d.beginPath(); c2d.ellipse(b.px, b.py, b.size * 0.65, b.size * 0.48, -0.3, 0, Math.PI * 2); c2d.fill();
                c2d.beginPath(); c2d.moveTo(b.px + b.size * 0.5, b.py); c2d.lineTo(b.px + b.size * 0.5, b.py - b.size * 1.8); c2d.lineTo(b.px + b.size * 1.4, b.py - b.size * 1.3); c2d.stroke();
                c2d.restore();
            }

            if (!window.SafeFX?.prefersReducedMotion?.()) ambientRaf = requestAnimationFrame(frame);
            else { ambientRaf = null; lastAmbTs = 0; }
        };
        wakeAmbient = () => {
            if (!quotesDestroyed && !ambientRaf && !document.hidden && !container.querySelector('.qt-overlay.open') && !window.SafeFX?.prefersReducedMotion?.()) {
                lastAmbTs = 0;
                ambientRaf = requestAnimationFrame(frame);
            }
        };
        if (!document.hidden) ambientRaf = requestAnimationFrame(frame);
    };

    const advanceCrank = (deltaDeg, dtMs = 16) => {
        if (deltaDeg <= 0) return;
        state.crankAngle += deltaDeg;

        // Calculate tempo (degrees per second) -> Sweet-spot detection!
        const degPerSec = (deltaDeg / Math.max(8, dtMs)) * 1000;
        angularSpeed = angularSpeed * 0.78 + degPerSec * 0.22;
        const tempoPill = container.querySelector('#qt-tempo-pill');
        const tempoTxt = container.querySelector('#qt-tempo-txt');
        if (angularSpeed > 440) {
            state.sweetResonance = false;
            if (tempoPill) { tempoPill.className = 'qt-tempo-pill fast'; tempoTxt.textContent = L('轉太急囉 · 慢下來更動聽', 'A little fast · slow down for warmth'); }
            updateDoughMood('fast');
        } else if (angularSpeed >= 95) {
            state.sweetResonance = true;
            if (tempoPill) { tempoPill.className = 'qt-tempo-pill sweet'; tempoTxt.textContent = L('黃金共鳴節奏 · 和聲開啟', 'Golden Resonance · Harmony Active'); }
            updateDoughMood('sweet');
        } else {
            state.sweetResonance = false;
            if (tempoPill) { tempoPill.className = 'qt-tempo-pill'; tempoTxt.textContent = L('溫柔轉動中…', 'Turning gently…'); }
            updateDoughMood('calm');
        }

        if (state.crankAngle - state.lastSoundAngle >= 18) {
            state.lastSoundAngle = state.crankAngle;
            playGearClick();
            window.triggerHaptic?.(4);
        }

        if (state.progress < 1) {
            const prevStep = Math.floor(state.progress * 8);
            state.progress = Math.min(1, state.progress + deltaDeg / 860);
            const currStep = Math.floor(state.progress * 8);
            if (currStep > prevStep && state.currentQuote) {
                const cart = CARTRIDGES.find(c => c.id === state.cartId) || CARTRIDGES[0];
                const colRows = state.punchGrid[prevStep % 8];
                colRows.forEach(r => playTone(PUNCH_PITCHES[r] + cart.shift, 0.12, state.sweetResonance || state.isGold));
                spawnNoteParticle(state.sweetResonance || state.isGold);
            }
            if (state.progress >= 1) {
                state.completedCount++;
                stopAutoCrank();
                window.triggerHaptic?.([15, 30, 20]);
                window.SafeFX?.burst(container.querySelector('#qt-tape-slip'), {
                    count: 18, shape: ['star', 'note', 'petal'],
                    colors: ['#7A9F6E', '#D4A373', '#F4DC9A', '#EBA695'], speed: 4.4
                });
                [0, 2, 4, 7].forEach((n, i) => {
                    replayTimers.push(setTimeout(() => playTone(n, 0.09, false), i * 65));
                });
            }
        }
        updateVisuals();
    };

    const stopAutoCrank = () => {
        state.autoCranking = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        resetResonanceState();
        const btn = container.querySelector('#qt-auto-btn');
        if (btn) { btn.classList.remove('running'); btn.innerHTML = `${ico('music', 12)}<span>${L('自動輕搖', 'Auto Crank')}</span>`; }
    };

    const startAutoCrank = () => {
        if (state.progress >= 1) { pickNextQuote(); updateVisuals(); renderPunchSequencer(); }
        state.autoCranking = true;
        const btn = container.querySelector('#qt-auto-btn');
        if (btn) { btn.classList.add('running'); btn.innerHTML = `${ico('sparkles', 12)}<span>${L('黃金共鳴中', 'Golden Harmony')}</span>`; }
        let lastT = performance.now();
        const loop = (now) => {
            if (!state.autoCranking) return;
            const dt = Math.min(48, now - lastT);
            lastT = now;
            advanceCrank(dt * 0.24, dt);
            if (state.progress < 1) rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
    };

    const exportBookplatePNG = (entry) => {
        const paper = PAPERS.find(p => p.id === (entry.paperId || (entry.isGold ? 'gold' : 'ivory'))) || PAPERS[0];
        const fl = FLOWERS.find(f => f.id === entry.flowerId) || FLOWERS[0];
        const seal = SEALS.find(s => s.id === (entry.sealId || 'leaf')) || SEALS[0];

        const canvas = document.createElement('canvas');
        canvas.width = 900; canvas.height = 1140;
        const ctx = canvas.getContext('2d');
        window.SafeCanvasExport.drawFramedCard(ctx, 900, 1140, {
            bg: paper.hex, borderColor: paper.border, borderWidth: 4, inset: 46, doubleFrame: true,
            doughTheme: 'music'
        });

        // Punched melody visualization strip at top!
        const cols = entry.punch || serializePunch();
        cols.forEach((rows, c) => {
            for (let r = 0; r < 5; r++) {
                ctx.beginPath();
                ctx.arc(270 + c * 52, 175 + r * 20, rows.includes(r) ? 6.5 : 3.2, 0, Math.PI * 2);
                ctx.fillStyle = rows.includes(r) ? '#C9A24B' : 'rgba(92,85,82,0.16)';
                ctx.fill();
            }
        });

        ctx.fillStyle = paper.border;
        ctx.font = '700 26px "Zen Maru Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(L('SAFE SPACE · 溫室八音藏書票', 'SAFE SPACE · MUSIC-BOX BOOKPLATE'), 450, 130);

        // Quote (capped at 5 lines with safe vertical clearance from top punch strip & bottom note)
        ctx.fillStyle = '#524B48';
        ctx.font = isEn() ? '700 32px "Noto Serif TC", Georgia, serif' : '700 40px "Noto Serif TC", serif';
        const lines = window.SafeCanvasExport.wrapLines(ctx, entry.text, 610).slice(0, 5);
        const lineStep = isEn() ? 52 : 66;
        const sy = Math.max(338, 495 - ((lines.length - 1) * lineStep) / 2);
        lines.forEach((ln, i) => ctx.fillText(ln, 450, sy + i * lineStep));

        if (entry.note) {
            ctx.fillStyle = '#66605C';
            ctx.font = '500 21px "Zen Maru Gothic", sans-serif';
            const noteY = Math.max(756, sy + lines.length * lineStep + 34);
            window.SafeCanvasExport.wrapLines(ctx, entry.note, 580).slice(0, 3).forEach((ln, i) => {
                if (noteY + i * 34 < 890) ctx.fillText(ln, 450, noteY + i * 34);
            });
        }

        // Pressed Botanical Accent Vignette (drawn directly from chosen flower palette)
        const drawPressedFloral = (cx, cy, id) => {
            ctx.save();
            ctx.translate(cx, cy);
            const map = {
                matcha: { stem: '#58754F', p1: '#CFE3C8', p2: '#A9C99E', ctr: '#58754F', type: 'leaf' },
                chamomile: { stem: '#6E8B63', p1: '#FFFDF9', p2: '#F2E7CE', ctr: '#F0C975', type: 'daisy' },
                eucalyptus: { stem: '#5E7C88', p1: '#C7DCE0', p2: '#D6E6E9', ctr: '#5E7C88', type: 'branch' },
                ginkgo: { stem: '#8C6D32', p1: '#F4DC9A', p2: '#E5C675', ctr: '#8C6D32', type: 'fan' },
                lavender: { stem: '#6F5B78', p1: '#D7BFE0', p2: '#BEA2CB', ctr: '#6F5B78', type: 'branch' },
                statice: { stem: '#7A8A6E', p1: '#F4C7BC', p2: '#E8A89B', ctr: '#A65A49', type: 'daisy' },
                sakura: { stem: '#B87A84', p1: '#FADADD', p2: '#F5C2C8', ctr: '#F2C879', type: 'daisy' },
                clover: { stem: '#58754F', p1: '#A9C99E', p2: '#BFE0B4', ctr: '#58754F', type: 'clover' }
            };
            const st = map[id] || map.matcha;
            ctx.strokeStyle = st.stem; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(0, 42); ctx.quadraticCurveTo(-4, 8, 2, -26); ctx.stroke();
            if (st.type === 'daisy') {
                for (let a = 0; a < 6; a++) {
                    ctx.save(); ctx.translate(2, -16); ctx.rotate((a * Math.PI) / 3);
                    ctx.fillStyle = a % 2 === 0 ? st.p1 : st.p2; ctx.strokeStyle = st.stem; ctx.lineWidth = 1.6;
                    ctx.beginPath(); ctx.ellipse(0, -16, 7, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                    ctx.restore();
                }
                ctx.fillStyle = st.ctr; ctx.beginPath(); ctx.arc(2, -16, 9, 0, Math.PI * 2); ctx.fill();
            } else if (st.type === 'fan') {
                ctx.fillStyle = st.p1; ctx.strokeStyle = st.stem; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-36, -6, -34, -36, -6, -32);
                ctx.lineTo(0, -20); ctx.lineTo(6, -32); ctx.bezierCurveTo(34, -36, 36, -6, 0, 4); ctx.fill(); ctx.stroke();
            } else if (st.type === 'clover') {
                [[-13, -18], [13, -18], [-11, 2], [11, 2]].forEach(([lx, ly], idx) => {
                    ctx.fillStyle = idx % 2 === 0 ? st.p1 : st.p2; ctx.strokeStyle = st.stem; ctx.lineWidth = 1.8;
                    ctx.beginPath(); ctx.arc(lx, ly, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                });
            } else if (st.type === 'branch') {
                [[-14, 16, 9], [14, 4, 8.5], [-12, -10, 8], [12, -22, 7.5], [1, -34, 6.5]].forEach(([lx, ly, lr], idx) => {
                    ctx.fillStyle = idx % 2 === 0 ? st.p1 : st.p2; ctx.strokeStyle = st.stem; ctx.lineWidth = 1.6;
                    ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.72, idx % 2 === 0 ? -0.4 : 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                });
            } else {
                ctx.fillStyle = st.p1; ctx.strokeStyle = st.stem; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(-28, -2, -22, -28); ctx.quadraticCurveTo(-2, -24, 0, 8); ctx.fill(); ctx.stroke();
                ctx.fillStyle = st.p2;
                ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(28, -10, 22, -34); ctx.quadraticCurveTo(4, -26, 1, 0); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
        };
        drawPressedFloral(155, 225, fl.id);

        // Wax seal circle + embossed emblem (leaf / crescent moon / smiling dough)
        ctx.save();
        ctx.translate(740, 950);
        ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2);
        ctx.fillStyle = seal.color; ctx.fill();
        ctx.strokeStyle = '#FFFDF9'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#FFFDF9'; ctx.fillStyle = '#FFFDF9'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (seal.id === 'moon') {
            ctx.beginPath(); ctx.arc(0, 0, 15, 0.35, Math.PI * 1.65); ctx.arc(7, -4, 13, Math.PI * 1.45, 0.55, true); ctx.closePath(); ctx.fill();
        } else if (seal.id === 'dough') {
            ctx.beginPath(); ctx.arc(-9, -4, 3.2, 0, Math.PI * 2); ctx.arc(9, -4, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, 8); ctx.quadraticCurveTo(0, 16, 9, 8); ctx.stroke();
        } else {
            ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -14); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-14, 0, -12, -14); ctx.quadraticCurveTo(-2, -12, 0, 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(14, -4, 12, -16); ctx.quadraticCurveTo(2, -14, 0, -2); ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = '#7B736C';
        ctx.font = '500 20px "Zen Maru Gothic", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(
            L(`壓花：${fl.name}  ·  ${seal.name}  ·  ${entry.date || ''}`, `${fl.nameEn}  ·  ${seal.nameEn}  ·  ${entry.date || ''}`),
            105, 960
        );

        window.SafeCanvasExport.savePNG(canvas, `safe-space-bookplate-${Date.now()}.png`, { title: L('溫室八音藏書票', 'Music-Box Bookplate') });
    };

    const renderHerbarium = () => {
        const listEl = container.querySelector('#qt-herb-list');
        const badge = container.querySelector('#qt-herb-count');
        if (badge) badge.textContent = state.herbarium.length;
        if (!listEl) return;

        const filtered = state.herbFilter === 'all'
            ? state.herbarium
            : state.herbarium.filter(it => it.cartId === state.herbFilter);

        if (filtered.length === 0) {
            listEl.innerHTML = `<div class="qt-empty">${ico('leaf', 34)}<div>${L('這裡還沒有壓花紙箋<br>轉動八音盒並滑動黃銅裁紙刀收藏吧', 'Your herbarium is empty<br>Turn the music box and slide the brass cutter to save a slip')}</div></div>`;
            return;
        }
        listEl.innerHTML = filtered.map((item) => {
            const realIdx = state.herbarium.indexOf(item);
            const fl = FLOWERS.find(f => f.id === item.flowerId) || FLOWERS[0];
            const seal = SEALS.find(s => s.id === (item.sealId || 'leaf')) || SEALS[0];
            const cartObj = CARTRIDGES.find(c => c.id === item.cartId);
            const cartLabel = cartObj ? cName(cartObj) : (item.cartName || '');
            return `
                <div class="qt-herb-item ${item.isGold || item.paperId === 'gold' ? 'is-gold' : ''}">
                    <div class="qt-herb-flower">${fl.svg}</div>
                    <div class="qt-herb-body">
                        <div class="qt-herb-quote">${escapeHTML(item.text)}</div>
                        <div class="qt-herb-meta">
                            <span>${escapeHTML(cartLabel)} · ${L(fl.name, fl.nameEn)} · ${L(seal.name, seal.nameEn)} · ${escapeHTML(item.date)}</span>
                            <div style="display:flex;gap:5px;">
                                <button class="qt-icon-pill" data-hplay="${realIdx}">${ico('music', 11)}<span>${L('聽', 'Play')}</span></button>
                                <button class="qt-icon-pill" data-hdl="${realIdx}">${ico('download', 11)}<span>${L('藏書票', 'PNG')}</span></button>
                                <button type="button" class="qt-icon-pill" data-hdel="${realIdx}" aria-label="${L('刪除此則標本收藏', 'Delete saved quote')}">${ico('trash', 11)}</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        listEl.querySelectorAll('[data-hplay]').forEach(btn => {
            btn.onclick = () => {
                const it = state.herbarium[parseInt(btn.dataset.hplay, 10)];
                if (it) playPunchGrid(it.punch || null, it.cartId, it.isGold);
            };
        });
        listEl.querySelectorAll('[data-hdl]').forEach(btn => {
            btn.onclick = () => {
                const it = state.herbarium[parseInt(btn.dataset.hdl, 10)];
                if (it) exportBookplatePNG(it);
            };
        });
        listEl.querySelectorAll('[data-hdel]').forEach(btn => {
            btn.onclick = () => {
                state.herbarium.splice(parseInt(btn.dataset.hdel, 10), 1);
                SafeStorage.setJSON(STORAGE_KEY, state.herbarium);
                renderHerbarium();
            };
        });
    };

    const bindEvents = () => {
        container.querySelectorAll('.qt-cart-btn').forEach(btn => {
            btn.onclick = () => {
                stopAutoCrank();
                state.cartId = btn.dataset.cart;
                container.querySelectorAll('.qt-cart-btn').forEach(b => b.classList.toggle('active', b === btn));
                playGearClick();
                pickNextQuote();
                updateVisuals();
                renderPunchSequencer();
            };
        });

        container.querySelectorAll('[data-timbre]').forEach(btn => {
            btn.onclick = () => {
                state.timbre = btn.dataset.timbre;
                container.querySelectorAll('[data-timbre]').forEach(b => b.classList.toggle('active', b === btn));
                playTone(4, 0.11, false);
            };
        });

        // Circular crank drag
        const hitbox = container.querySelector('#qt-crank-hitbox');
        const svgEl = container.querySelector('.qt-box-svg');
        const getAngleDeg = (cx, cy) => {
            const r = svgEl.getBoundingClientRect();
            return Math.atan2(cy - (r.top + (88 / 176) * r.height), cx - (r.left + (284 / 390) * r.width)) * (180 / Math.PI);
        };
        hitbox.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            stopAutoCrank();
            window.resumeAudioContext?.();
            isDraggingCrank = true;
            lastCrankTs = performance.now();
            hitbox.setPointerCapture?.(e.pointerId);
            prevPointerAngle = getAngleDeg(e.clientX, e.clientY);
        });
        hitbox.addEventListener('pointermove', (e) => {
            if (!isDraggingCrank) return;
            e.preventDefault();
            const now = performance.now();
            const cur = getAngleDeg(e.clientX, e.clientY);
            let diff = cur - prevPointerAngle;
            if (diff > 180) diff -= 360;
            if (diff < -180) diff += 360;
            prevPointerAngle = cur;
            const dt = now - lastCrankTs;
            lastCrankTs = now;
            if (Math.abs(diff) > 0.5 && Math.abs(diff) < 95) {
                advanceCrank(diff > 0 ? diff * 1.15 : Math.abs(diff) * 0.72, dt);
            }
        });
        const endCrank = (e) => {
            if (!isDraggingCrank) return;
            isDraggingCrank = false;
            resetResonanceState();
            window.SafeUI?.safeReleasePointer(hitbox, e && e.pointerId);
        };
        hitbox.addEventListener('pointerup', endCrank);
        hitbox.addEventListener('pointercancel', endCrank);

        container.querySelector('#qt-auto-btn').onclick = () => {
            window.resumeAudioContext?.();
            if (state.autoCranking) stopAutoCrank();
            else startAutoCrank();
        };

        container.querySelector('#qt-btn-replay').onclick = () => playPunchGrid(serializePunch(), state.cartId, state.isGold);
        container.querySelector('#qt-seq-play').onclick = () => playPunchGrid(serializePunch(), state.cartId, state.isGold);
        container.querySelector('#qt-btn-compose').onclick = () => {
            state.sequencerOpen = !state.sequencerOpen;
            renderPunchSequencer();
        };
        container.querySelector('#qt-btn-next').onclick = () => {
            stopAutoCrank(); playGearClick(); pickNextQuote(); updateVisuals(); renderPunchSequencer();
        };

        // Open Press-Flower Atelier (via button OR Drag-to-Cut Brass Guillotine!)
        const pressOv = container.querySelector('#qt-press-overlay');
        const herbOv = container.querySelector('#qt-herb-overlay');

        const updateCraftPreview = () => {
            const fl = FLOWERS.find(f => f.id === state.selectedFlower) || FLOWERS[0];
            const paper = PAPERS.find(p => p.id === state.selectedPaper) || PAPERS[0];
            const seal = SEALS.find(s => s.id === state.selectedSeal) || SEALS[0];
            const preview = container.querySelector('#qt-press-preview');
            preview.style.background = paper.hex;
            preview.style.borderColor = paper.border;
            container.querySelector('#qt-preview-flower').innerHTML = fl.svg;
            container.querySelector('#qt-preview-quote').textContent = state.currentQuote ? qText(state.currentQuote) : '';
            container.querySelector('#qt-preview-seal').innerHTML = seal.svg;
        };

        const openPressAtelier = () => {
            playScissorSnip();
            window.triggerHaptic?.(24);
            window.SafeFX?.burst(container.querySelector('#qt-cut-rail'), {
                count: 14, shape: ['petal', 'star'], colors: ['#C9A24B', '#7A9F6E', '#F4DC9A']
            });
            updateCraftPreview();
            pressOv.classList.add('open');
        };

        // Direct interactive kalimba strumming on the 8 steel comb teeth!
        let strumming = false;
        let lastTooth = -1;
        const strumTooth = (el) => {
            const g = el && el.closest && el.closest('.qt-tooth-hit');
            if (!g) return;
            const idx = parseInt(g.dataset.tooth, 10);
            if (idx === lastTooth) return;
            lastTooth = idx;
            window.resumeAudioContext?.();
            const cart = CARTRIDGES.find(c => c.id === state.cartId) || CARTRIDGES[0];
            playTone(idx + cart.shift, 0.13, state.isGold);
            window.SafeFX?.ripple(g, '#D4A373', 32);
            window.triggerHaptic?.(6);
        };
        svgEl.addEventListener('pointerdown', (e) => {
            if (e.target.closest('.qt-tooth-hit')) { strumming = true; lastTooth = -1; strumTooth(e.target); }
        });
        svgEl.addEventListener('pointermove', (e) => {
            if (!strumming) return;
            const under = document.elementFromPoint(e.clientX, e.clientY);
            strumTooth(under);
        });
        const stopStrum = () => { strumming = false; lastTooth = -1; };
        svgEl.addEventListener('pointerup', stopStrum);
        svgEl.addEventListener('pointercancel', stopStrum);
        window.addEventListener('pointerup', stopStrum);
        window.addEventListener('pointercancel', stopStrum);

        tiltCleanup = window.SafeFX?.attachTilt(container.querySelector('#qt-press-preview'), 6) || null;

        container.querySelector('#qt-btn-press').onclick = openPressAtelier;

        // Drag-to-cut Brass Guillotine gesture
        const cutRail = container.querySelector('#qt-cut-rail');
        const cutSlider = container.querySelector('#qt-cut-slider');
        let cutting = false, cutStartX = 0;
        cutRail.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            cutting = true;
            cutStartX = e.clientX;
            cutRail.setPointerCapture?.(e.pointerId);
        });
        cutRail.addEventListener('pointermove', (e) => {
            if (!cutting) return;
            e.preventDefault();
            const maxX = Math.max(80, cutRail.clientWidth - 40);
            const dx = Math.max(0, Math.min(maxX, e.clientX - cutStartX));
            cutSlider.style.transform = `translateX(${dx}px)`;
            if (dx >= maxX * 0.86) {
                cutting = false;
                window.SafeUI?.safeReleasePointer(cutRail, e.pointerId);
                cutSlider.style.transform = 'translateX(0px)';
                openPressAtelier();
            }
        });
        const cancelCut = (e) => {
            if (!cutting) return;
            cutting = false;
            if (e && e.pointerId !== undefined) window.SafeUI?.safeReleasePointer(cutRail, e.pointerId);
            cutSlider.style.transform = 'translateX(0px)';
        };
        cutRail.addEventListener('pointerup', cancelCut);
        cutRail.addEventListener('pointercancel', cancelCut);

        // Craft selections (full keyboard support)
        container.querySelectorAll('.qt-flower-card').forEach(c => {
            const pickFlower = () => {
                state.selectedFlower = c.dataset.flower;
                container.querySelectorAll('.qt-flower-card').forEach(x => {
                    const sel = x === c;
                    x.classList.toggle('selected', sel);
                    x.setAttribute('aria-pressed', String(sel));
                });
                playTone(5, 0.08, false);
                updateCraftPreview();
            };
            c.onclick = pickFlower;
            c.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickFlower(); }
            });
        });
        container.querySelectorAll('[data-paper]').forEach(b => {
            b.onclick = () => {
                state.selectedPaper = b.dataset.paper;
                container.querySelectorAll('[data-paper]').forEach(x => x.classList.toggle('active', x === b));
                updateCraftPreview();
            };
        });
        container.querySelectorAll('[data-seal]').forEach(b => {
            b.onclick = () => {
                state.selectedSeal = b.dataset.seal;
                container.querySelectorAll('[data-seal]').forEach(x => x.classList.toggle('active', x === b));
                playGearClick();
                updateCraftPreview();
            };
        });

        container.querySelector('#qt-confirm-save').onclick = () => {
            if (!state.currentQuote) return;
            const cart = CARTRIDGES.find(c => c.id === state.cartId) || CARTRIDGES[0];
            const d = new Date();
            const entry = {
                text: qText(state.currentQuote),
                note: qNote(state.currentQuote),
                punch: serializePunch(),
                cartId: state.cartId,
                cartName: cName(cart),
                flowerId: state.selectedFlower,
                paperId: state.selectedPaper,
                sealId: state.selectedSeal,
                isGold: state.isGold || state.selectedPaper === 'gold',
                date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`
            };
            state.herbarium.unshift(entry);
            SafeStorage.setJSON(STORAGE_KEY, state.herbarium);
            window.SafeSanctuary?.recordActivity({ featureId: 'quotes', labelZh: '療癒金句壓花封存', labelEn: 'Pressed Healing Quote', dewdrops: 2 });
            playTone(7, 0.12, true);
            window.SafeFX?.burst(container.querySelector('#qt-preview-seal'), {
                count: 20, shape: ['leaf', 'star', 'petal'], colors: ['#7A9F6E', '#D4A373', '#EBA695', '#F4DC9A']
            });
            renderHerbarium();
            pressOv.classList.remove('open');
            herbOv.classList.add('open');
        };

        container.querySelector('#qt-export-png').onclick = () => {
            if (!state.currentQuote) return;
            const d = new Date();
            exportBookplatePNG({
                text: qText(state.currentQuote),
                note: qNote(state.currentQuote),
                punch: serializePunch(),
                flowerId: state.selectedFlower,
                paperId: state.selectedPaper,
                sealId: state.selectedSeal,
                isGold: state.isGold,
                date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`
            });
        };

        container.querySelector('#qt-close-press').onclick = () => { pressOv.classList.remove('open'); wakeAmbient(); };
        container.querySelector('#qt-open-herb').onclick = () => { stopAutoCrank(); renderHerbarium(); herbOv.classList.add('open'); };
        container.querySelector('#qt-close-herb').onclick = () => { clearReplayTimers(); herbOv.classList.remove('open'); wakeAmbient(); };

        container.querySelectorAll('[data-hfilt]').forEach(b => {
            b.onclick = () => {
                state.herbFilter = b.dataset.hfilt;
                container.querySelectorAll('[data-hfilt]').forEach(x => x.classList.toggle('active', x === b));
                renderHerbarium();
            };
        });

        // Continuous Herbarium Playlist Mode
        const playAllBtn = container.querySelector('#qt-herb-playall');
        playAllBtn.onclick = () => {
            if (state.herbarium.length === 0) return;
            if (state.playlistPlaying) { clearReplayTimers(); return; }
            state.playlistPlaying = true;
            playAllBtn.innerHTML = `${ico('close', 12)}<span>${L('停止輪播', 'Stop')}</span>`;
            const queue = state.herbFilter === 'all'
                ? [...state.herbarium]
                : state.herbarium.filter(it => it.cartId === state.herbFilter);
            if (!queue.length) { clearReplayTimers(); return; }
            let idx = 0;
            const playIdx = () => {
                if (!state.playlistPlaying || idx >= queue.length) { clearReplayTimers(); return; }
                const it = queue[idx++];
                playPunchGrid(it.punch || null, it.cartId, it.isGold, () => {
                    if (!state.playlistPlaying) return;
                    const t = setTimeout(playIdx, 500);
                    replayTimers.push(t);
                }, { keepPlaylist: true });
            };
            playIdx();
        };

        const onVisChange = () => { if (!document.hidden) wakeAmbient(); };
        document.addEventListener('visibilitychange', onVisChange);

        window.currentFeatureBack = () => {
            if (pressOv.classList.contains('open')) { pressOv.classList.remove('open'); wakeAmbient(); return true; }
            if (herbOv.classList.contains('open')) { clearReplayTimers(); herbOv.classList.remove('open'); wakeAmbient(); return true; }
            return false;
        };

        window.currentFeatureCleanup = () => {
            quotesDestroyed = true;
            document.removeEventListener('visibilitychange', onVisChange);
            window.removeEventListener('pointerup', stopStrum);
            window.removeEventListener('pointercancel', stopStrum);
            stopAutoCrank();
            clearReplayTimers();
            if (ambientRaf) cancelAnimationFrame(ambientRaf);
            if (tiltCleanup) tiltCleanup();
        };
    };

    pickNextQuote();
    buildHTML();
    updateVisuals();
    renderPunchSequencer();
    startAmbientCanvas();
    bindEvents();
};
