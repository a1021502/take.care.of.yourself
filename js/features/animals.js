/*
 * Safe Space - Feature: Healing Animals + NEW Raise-a-Dough-Pet Sanctuary (20x Bilingual Edition)
 * Branch 1 (Pet Gallery):
 * - Decluttered single-row mobile toolbar (Species Picker Popover + Live GIF Toggle + Filter Popover + Codex + Album + Upload)
 * - Strict real-animal Wikimedia category queries & artifact/pottery blocklist (zero museum pottery!)
 * - Live Animated GIF APIs (cataas.com/cat/gif, random-d.uk GIF, bunnies.io GIF, random.dog GIF)
 * Branch 2 (Raise Dough / 麵糰養成館):
 * - Raise a Dough Spirit across 4 growth stages until it evolves into 1 of 8 hand-drawn Animal-Dough forms!
 * - Interactive Petting, 8 Trait-Shaping Snacks, Live Catch-Bubbles Play Mini-Game, Bubble Bath, Cozy Nap & Evolution Codex!
 */

renderers.renderAnimals = (container) => {
    const ALBUM_KEY = 'safeSpaceAnimalsAlbum';
    const CODEX_KEY = 'safeSpaceAnimalsCodex';
    const DOUGH_KEY = 'safeSpaceDoughPetV1';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;

    // Lazy-loaded static data bank (./js/data/animals-sanctuary-bank.json)
    const AN_BANK = (window.SafeData && window.SafeData.get('animals')) || {};
    const SP_ICON = AN_BANK.spIcons || {};
    const SNACK_SVG = AN_BANK.snackSvgs || {};
    const DOG_BREEDS_ZH = AN_BANK.dogBreedsZh || {};
    const SPECIES = AN_BANK.species || [];
    const LOCAL_RESIDENTS = AN_BANK.localResidents || [];
    const FILTERS = AN_BANK.filters || [];
    const EVO_FORMS = AN_BANK.evoForms || [];
    const ROOM_THEMES = AN_BANK.roomThemes || [];
    const STAGE_XP = AN_BANK.stageXp || [0, 180, 550, 1200, 2200];

    const todayKeyStr = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const getTimeOfDay = (forceNight = false) => {
        if (forceNight) return { id: 'night', sky1: '#1E2434', sky2: '#333C54', zh: '晚安星夜', en: 'Starry Nap' };
        const h = new Date().getHours();
        if (h >= 5 && h < 10) return { id: 'morning', sky1: '#FCE9C8', sky2: '#CFE6EB', zh: '晨光微露', en: 'Morning' };
        if (h >= 10 && h < 16) return { id: 'day', sky1: '#D8EEF7', sky2: '#EDF6E9', zh: '晴朗午後', en: 'Sunny Day' };
        if (h >= 16 && h < 19) return { id: 'dusk', sky1: '#F3C7AE', sky2: '#D8B9C7', zh: '橘粉夕暮', en: 'Golden Dusk' };
        return { id: 'night', sky1: '#232B3D', sky2: '#39435C', zh: '靜謐星夜', en: 'Moonlight' };
    };

    const defaultDoughPet = () => {
        const now = Date.now();
        const td = todayKeyStr();
        return {
            name: L('小糰寶', 'Mochi'),
            xp: 0,
            fullness: 68,
            joy: 72,
            clean: 82,
            energy: 86,
            bond: 10,
            traits: {},
            evolvedId: null,
            unlockedEvos: [],
            evoCounts: {},
            napping: false,
            room: 'greenhouse',
            adoptedAt: now,
            lastVisitAt: now,
            lastPetXpAt: 0,
            daysVisited: [td],
            dailyKey: td,
            dailyDone: { checkin: true, feed: false, play: false, bath: false, nap: false },
            diary: [
                {
                    date: td,
                    zh: '一顆剛揉好、還帶著溫暖麥香的小麵糰住進了你的避風港，正窩在藤籃裡輕輕發酵中。',
                    en: 'A freshly kneaded, warm little dough moved into your sanctuary, resting softly in its woven basket.'
                }
            ]
        };
    };

    const getDoughStage = (xp) => {
        if (xp >= STAGE_XP[4]) return 4;
        if (xp >= STAGE_XP[3]) return 3;
        if (xp >= STAGE_XP[2]) return 2;
        if (xp >= STAGE_XP[1]) return 1;
        return 0;
    };

    const loadDoughPet = () => {
        const saved = SafeStorage.getJSON(DOUGH_KEY, null);
        const base = defaultDoughPet();
        const absorbPending = (petObj) => {
            const pending = SafeStorage.getJSON('safeSpaceDoughPendingV1', null);
            if (!pending || typeof pending !== 'object') return petObj;
            if (Number(pending.xp) > 0) petObj.xp += Number(pending.xp);
            if (Number(pending.bond) > 0) petObj.bond = Math.min(999, (petObj.bond || 10) + Number(pending.bond));
            if (Number(pending.joy) > 0) petObj.joy = Math.min(100, (petObj.joy || 70) + Number(pending.joy));
            if (Array.isArray(pending.diary) && pending.diary.length) {
                petObj.diary = [...pending.diary, ...(petObj.diary || [])].slice(0, 40);
            }
            SafeStorage.remove('safeSpaceDoughPendingV1');
            SafeStorage.setJSON(DOUGH_KEY, petObj);
            return petObj;
        };
        if (!saved || typeof saved.xp !== 'number') return absorbPending(base);
        const p = Object.assign(base, saved);
        if (!Array.isArray(p.diary)) p.diary = base.diary;
        if (!Array.isArray(p.daysVisited)) p.daysVisited = [todayKeyStr()];
        if (!p.evoCounts || typeof p.evoCounts !== 'object') p.evoCounts = {};
        if (!p.dailyDone || typeof p.dailyDone !== 'object') p.dailyDone = base.dailyDone;
        if (typeof p.energy !== 'number') p.energy = 80;
        // Real-time gentle metabolism since last visit (never harsh or lethal!)
        const now = Date.now();
        const elapsedHours = Math.max(0, (now - (p.lastVisitAt || now)) / 3600000);
        if (elapsedHours > 0.15) {
            p.fullness = Math.max(22, Math.round(p.fullness - elapsedHours * 4.5));
            p.clean = Math.max(30, Math.round(p.clean - elapsedHours * 2.2));
            p.joy = Math.max(35, Math.round(p.joy - elapsedHours * 1.8));
            p.energy = Math.min(100, Math.round(p.energy + elapsedHours * (p.napping ? 28 : 10)));
            if (p.napping && p.energy >= 98) p.napping = false;
        }
        const td = todayKeyStr();
        if (!p.daysVisited.includes(td)) p.daysVisited.push(td);
        if (p.dailyKey !== td) {
            p.dailyKey = td;
            p.dailyDone = { checkin: false, feed: false, play: false, bath: false, nap: false };
        }
        p.lastVisitAt = now;
        return absorbPending(p);
    };

    const pickLeadingEvo = (pet) => {
        if (pet.evolvedId) return EVO_FORMS.find(e => e.id === pet.evolvedId) || EVO_FORMS[0];
        let best = EVO_FORMS[0], max = -1;
        EVO_FORMS.forEach(ev => {
            const v = (pet.traits && pet.traits[ev.id]) || 0;
            if (v > max) { max = v; best = ev; }
        });
        return best;
    };

    const getTopAffinities = (pet) => {
        const entries = Object.entries(pet.traits || {}).filter(([, v]) => v > 0);
        const total = entries.reduce((s, [, v]) => s + v, 0);
        if (!total) return [];
        return entries
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([id, v]) => ({ evo: EVO_FORMS.find(e => e.id === id) || EVO_FORMS[0], pct: Math.round((v / total) * 100) }));
    };

    const svgKit = window.SafeAnimalsParts.createNurserySvg({ getDoughStage, pickLeadingEvo });
    const { renderHabitatRoomSVG, HINOKI_TUB_SVG, renderDoughPetSVG } = svgKit;

    let state = {
        branch: (window.__animalsInitialBranch === 'raise' ? 'raise' : 'gallery'), // gallery | raise
        speciesId: 'all',
        gifOnly: false,
        curatedSafe: SafeStorage.getJSON('safeSpaceAnimalsSafeMode', false),
        filterId: 'warm',
        openPopover: null, // null | species | filter
        currentPet: null,
        affection: 0,
        sweetSpot: { x: 0.5, y: 0.45 },
        sweetFound: false,
        snackCount: 0,
        activeTool: 'pet',
        sleepMode: false,
        mixPurr: 0.55,
        mixSpring: 0.25,
        mixHeart: 0.2,
        album: SafeStorage.getJSON(ALBUM_KEY, []),
        codex: SafeStorage.getJSON(CODEX_KEY, ['cat']),
        doughPet: loadDoughPet(),
        raiseTray: null, // null | feed
        playMode: false,
        bathMode: false
    };
    let sleepGraph = null;
    let sleepHeartTimer = null;
    let toastTimer = null;
    let lastPetSfxTime = 0;
    let destroyed = false;
    let fxRaf = null;
    let trailPoints = [];
    let radarRings = [];

    const getSpeciesMeta = (id) => SPECIES.find(s => s.id === id) || SPECIES[1];
    const spName = (sp) => (isEn() && sp.nameEn ? sp.nameEn : sp.name);
    const spSnackName = (sp) => (isEn() && sp.snackNameEn ? sp.snackNameEn : sp.snackName);

    const saveDoughPet = () => SafeStorage.setJSON(DOUGH_KEY, state.doughPet);

    const recordEncounter = (spId) => {
        if (spId && spId !== 'all' && !state.codex.includes(spId)) {
            state.codex.push(spId);
            SafeStorage.setJSON(CODEX_KEY, state.codex);
        }
        const badge = container.querySelector('#an-codex-badge');
        if (badge) badge.textContent = `${state.codex.length}/12`;
    };

    const playPetSfx = (sfxType) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const nowMs = Date.now();
        if (nowMs - lastPetSfxTime < 220) return;
        lastPetSfxTime = nowMs;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        if (sfxType === 'purr') {
            const osc = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
            osc.type = 'sawtooth'; osc.frequency.value = 30; lfo.frequency.value = 24; lg.gain.value = 0.04;
            lp.type = 'lowpass'; lp.frequency.value = 140;
            g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.09, now + 0.07); g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
            lfo.connect(lg); lg.connect(g.gain); osc.connect(lp); lp.connect(g); g.connect(ctx.destination);
            osc.start(now); lfo.start(now); osc.stop(now + 0.36); lfo.stop(now + 0.36);
            window.triggerHaptic?.(12);
        } else if (sfxType === 'chirp') {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(1480, now); o.frequency.exponentialRampToValueAtTime(2180, now + 0.06); o.frequency.exponentialRampToValueAtTime(1620, now + 0.12);
            g.gain.setValueAtTime(0.045, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.15);
        } else if (sfxType === 'spring') {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(520 + Math.random() * 140, now); o.frequency.exponentialRampToValueAtTime(780, now + 0.08);
            g.gain.setValueAtTime(0.055, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.18);
        } else if (sfxType === 'dog') {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(240, now); o.frequency.exponentialRampToValueAtTime(140, now + 0.09);
            g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
            o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.12);
        } else if (sfxType === 'duck') {
            const o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
            o.type = 'sawtooth'; o.frequency.setValueAtTime(420, now); o.frequency.exponentialRampToValueAtTime(290, now + 0.11);
            bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3.2;
            g.gain.setValueAtTime(0.055, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
            o.connect(bp); bp.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.14);
        } else if (sfxType === 'squeak') {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(980, now); o.frequency.exponentialRampToValueAtTime(1340, now + 0.065);
            g.gain.setValueAtTime(0.04, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.11);
        } else {
            const src = ctx.createBufferSource(); src.buffer = window.getSharedNoiseBuffer(0.35);
            const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 680;
            const g = ctx.createGain(); g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(now); src.stop(now + 0.24);
        }
    };

    const playCrunch = () => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        [0, 0.11, 0.22].forEach(dt => {
            const src = ctx.createBufferSource(); src.buffer = window.getSharedNoiseBuffer(0.25);
            const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1650 + Math.random() * 450; bp.Q.value = 2;
            const g = ctx.createGain(); g.gain.setValueAtTime(0.1, now + dt); g.gain.exponentialRampToValueAtTime(0.001, now + dt + 0.08);
            src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(now + dt); src.stop(now + dt + 0.09);
        });
        window.triggerHaptic?.([10, 26, 10]);
    };

    const stopSleepMixer = () => {
        if (sleepHeartTimer) { clearInterval(sleepHeartTimer); sleepHeartTimer = null; }
        if (sleepGraph) {
            try { sleepGraph.purrOsc.stop(); sleepGraph.lfo.stop(); sleepGraph.springSrc.stop(); } catch (e) {}
            sleepGraph = null;
        }
        window.setBgmDucked?.(false);
    };

    const syncSleepMixer = () => {
        if (!state.sleepMode || !window.canPlaySfx || !window.canPlaySfx()) { stopSleepMixer(); return; }
        const ctx = window.getSafeAudioContext();
        const noiseBuf = window.getSharedNoiseBuffer(2.0);
        if (!ctx || !noiseBuf) return;
        window.setBgmDucked?.(true);
        if (!sleepGraph) {
            const purrOsc = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain(), lp = ctx.createBiquadFilter(), purrG = ctx.createGain();
            purrOsc.type = 'sawtooth'; purrOsc.frequency.value = 28; lfo.frequency.value = 0.28; lfoG.gain.value = 0.03; lp.type = 'lowpass'; lp.frequency.value = 125;
            purrG.gain.value = state.mixPurr * 0.08;
            lfo.connect(lfoG); lfoG.connect(purrG.gain); purrOsc.connect(lp); lp.connect(purrG); purrG.connect(ctx.destination);
            purrOsc.start(); lfo.start();
            const springSrc = ctx.createBufferSource(); springSrc.buffer = noiseBuf; springSrc.loop = true;
            const slp = ctx.createBiquadFilter(); slp.type = 'lowpass'; slp.frequency.value = 440;
            const springG = ctx.createGain(); springG.gain.value = state.mixSpring * 0.06;
            springSrc.connect(slp); slp.connect(springG); springG.connect(ctx.destination);
            springSrc.start();
            sleepGraph = { ctx, purrOsc, lfo, purrG, springSrc, springG };
            sleepHeartTimer = setInterval(() => {
                if (!state.sleepMode || state.mixHeart <= 0.03 || !window.canPlaySfx()) return;
                const now = ctx.currentTime;
                [0, 0.22].forEach((dt, i) => {
                    const o = ctx.createOscillator(), g = ctx.createGain();
                    o.type = 'sine'; o.frequency.setValueAtTime(i === 0 ? 78 : 62, now + dt); o.frequency.exponentialRampToValueAtTime(36, now + dt + 0.12);
                    g.gain.setValueAtTime(state.mixHeart * (i === 0 ? 0.15 : 0.09), now + dt); g.gain.exponentialRampToValueAtTime(0.001, now + dt + 0.15);
                    o.connect(g); g.connect(ctx.destination); o.start(now + dt); o.stop(now + dt + 0.16);
                });
            }, 1100);
        } else {
            const now = ctx.currentTime;
            sleepGraph.purrG.gain.setTargetAtTime(state.mixPurr * 0.08, now, 0.1);
            sleepGraph.springG.gain.setTargetAtTime(state.mixSpring * 0.06, now, 0.1);
        }
    };

    const showToast = (text) => {
        const el = container.querySelector('#an-toast');
        if (!el) return;
        el.textContent = text;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    };

    const getMoodStage = (aff) => {
        if (aff >= 90) return L('深層呼嚕打盹', 'Deep Purr Nap');
        if (aff >= 60) return L('翻肚融化中', 'Belly-Up Bliss');
        if (aff >= 28) return L('瞇眼享受', 'Squinting Happy');
        return L('好奇張望', 'Curious');
    };

    const buildHTML = () => {
        const activeSp = getSpeciesMeta(state.speciesId);
        container.innerHTML = `
            <div class="an-app" id="an-app">
                <!-- Clean 2-Tab Mode Switcher -->
                <div class="an-mode-tabs">
                    <button class="an-mode-tab ${state.branch === 'gallery' ? 'active' : ''}" data-branch="gallery">${ico('paw', 14)}<span>${L('毛孩療癒館', 'Pet Gallery')}</span></button>
                    <button class="an-mode-tab ${state.branch === 'raise' ? 'active' : ''}" data-branch="raise">${ico('sparkles', 14)}<span>${L('麵糰養成館', 'Raise Dough')}</span></button>
                </div>

                <!-- BRANCH 1: DECLUTTERED PET GALLERY -->
                <div class="an-panel ${state.branch === 'gallery' ? '' : 'hidden'}" id="an-panel-gallery">
                    <div class="an-compact-bar">
                        <div style="display:flex;gap:5px;align-items:center;">
                            <button class="an-picker-trigger" id="an-sp-trigger">
                                ${SP_ICON[activeSp.id] || ''}
                                <span id="an-sp-cur-name">${spName(activeSp)}</span>
                                <span style="font-size:0.65rem;opacity:0.7;">▾</span>
                            </button>
                            <button class="an-icon-btn ${state.gifOnly ? 'active' : ''}" id="an-gif-toggle" title="${L('優先載入會動的線上 GIF', 'Prefer live animated GIFs')}">GIF</button>
                            <button class="an-icon-btn ${state.curatedSafe ? 'active' : ''}" id="an-safe-toggle" title="${L('精選零失誤離線模式（保證不出離題圖）', 'Curated Safe offline mode (zero off-topic photos)')}">${ico('shield', 12)}<span>${L('精選', 'Safe')}</span></button>
                        </div>

                        <div class="an-top-actions">
                            <button class="an-icon-btn" id="an-flt-trigger">${ico('sparkles', 12)}<span>${L('濾鏡', 'Tone')}</span></button>
                            <button class="an-icon-btn" id="an-open-codex">${ico('compass', 12)}<span id="an-codex-badge">${state.codex.length}/12</span></button>
                            <button class="an-icon-btn" id="an-open-album">${ico('heartFilled', 12)}<span id="an-album-count">${state.album.length}</span></button>
                            <label class="an-icon-btn" title="${L('上傳自家毛孩', 'Upload your pet')}" aria-label="${L('上傳自家毛孩照片', 'Upload your pet photo')}" style="cursor:pointer;">${ico('camera', 12)}<input type="file" id="an-custom-upload" accept="image/*" style="display:none;"></label>
                        </div>

                        <!-- Clean Species Picker Popover -->
                        <div class="an-popover" id="an-pop-species">
                            <div style="font-size:0.72rem;font-weight:800;color:var(--an-sub);">${L('選擇想拜訪的毛孩種類（標示 GIF 為線上實拍動圖，其餘提供動態手繪）', 'Choose a species (GIF tag = live real-photo GIFs; others feature animated art)')}</div>
                            <div class="an-species-scroll">
                                ${SPECIES.map(sp => {
                                    const hasLiveGif = ['cat', 'dog', 'rabbit', 'duck'].includes(sp.id);
                                    return `<button class="an-sp-btn ${sp.id === state.speciesId ? 'active' : ''}" data-sp="${sp.id}">${SP_ICON[sp.id] || ''}<span>${spName(sp)}</span>${hasLiveGif ? '<span class="an-sp-gif-dot">GIF</span>' : ''}</button>`;
                                }).join('')}
                            </div>
                        </div>

                        <!-- Clean Film Filter Popover -->
                        <div class="an-popover" id="an-pop-filter">
                            <div style="font-size:0.72rem;font-weight:800;color:var(--an-sub);">${L('選擇拍立得底片色調', 'Polaroid Film Tone')}</div>
                            <div class="an-filter-pills">
                                ${FILTERS.map(f => `<button class="an-mini-pill ${f.id === state.filterId ? 'active' : ''}" data-flt="${f.id}">${L(f.name, f.nameEn)}</button>`).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="an-stage">
                        <div class="an-polaroid" id="an-polaroid">
                            <div class="an-photo-frame" id="an-photo-frame">
                                <img class="an-photo-img flt-warm" id="an-photo-img" src="./images/animals/cat-1.jpg" alt="" referrerpolicy="no-referrer">
                                <canvas class="an-fx-canvas" id="an-fx-canvas"></canvas>
                                <div class="an-shutter-flash" id="an-shutter-flash"></div>
                                <div class="an-sunlight"></div>
                                <div class="an-sweet-halo" id="an-sweet-halo"></div>
                                <div class="an-laser-dot" id="an-laser-dot"></div>
                                <span class="an-source-badge" id="an-source-badge">${L('載入中…', 'Loading…')}</span>
                                <span class="an-gif-badge" id="an-gif-badge">LIVE GIF</span>
                                <button type="button" class="an-fav-photo-btn" id="an-fav-photo" aria-label="${L('收藏這張毛孩照片到拍立得牆', 'Save pet photo to Polaroid album')}" title="${L('收藏毛孩照片', 'Save pet photo')}">${ico('heart', 15)}</button>
                                <div class="an-toast-pill" id="an-toast"></div>
                                <div class="an-loading-veil" id="an-loading-veil">${ico('paw', 24)}<span>${L('邀請下一位毛孩中…', 'Inviting next friend…')}</span></div>
                                <div class="an-peeking-paw" id="an-peeking-paw">
                                    <svg width="54" height="46" viewBox="0 0 64 54" fill="none"><path d="M16 54 C14 28 20 12 32 12 C44 12 50 28 48 54 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.4"/><ellipse cx="32" cy="34" rx="10" ry="7.5" fill="#F4C7C0"/><circle cx="21" cy="23" r="4.2" fill="#F4C7C0"/><circle cx="32" cy="19" r="4.5" fill="#F4C7C0"/><circle cx="43" cy="23" r="4.2" fill="#F4C7C0"/></svg>
                                </div>
                            </div>
                            <div class="an-meta-row">
                                <div class="an-pet-name">
                                    <span id="an-pet-name">${L('小捲', 'Mochi')}</span>
                                    <span class="an-breed-tag" id="an-breed-tag">${L('貓咪', 'Cats')}</span>
                                    <span class="an-mood-tag" id="an-mood-tag">${L('好奇張望', 'Curious')}</span>
                                </div>
                                <div class="an-affection-wrap">
                                    ${ico('heartFilled', 12)}
                                    <div class="an-aff-bar"><div class="an-aff-fill" id="an-aff-fill"></div></div>
                                    <span id="an-aff-num">0%</span>
                                </div>
                            </div>
                            <div class="an-fact-line" id="an-fact-line">${L('溫柔滑動照片探索牠最喜歡被摸的熱點！', 'Stroke gently across the photo to discover their favorite sweet spot!')}</div>
                        </div>
                    </div>

                    <div class="an-dock">
                        <div class="an-sleep-bar">
                            <div class="an-sleep-tracks">
                                <label class="an-sleep-trk"><span>${L('30Hz 呼嚕', '30Hz Purr')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixPurr}" id="an-sl-purr"></label>
                                <label class="an-sleep-trk"><span>${L('溫泉水聲', 'Hot Spring')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixSpring}" id="an-sl-spring"></label>
                                <label class="an-sleep-trk"><span>${L('安心心跳', 'Heartbeat')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixHeart}" id="an-sl-heart"></label>
                            </div>
                        </div>
                        <div class="an-tools-row">
                            <button class="an-tool-btn active" data-tool="pet">${ico('paw', 14)}<span>${L('擼毛', 'Pet')}</span></button>
                            <button class="an-tool-btn" data-tool="snack" id="an-snack-tool">${SNACK_SVG.fish}<span>${L('小魚乾', 'Treat')}</span></button>
                            <button class="an-tool-btn" data-tool="brush">${ico('sparkles', 14)}<span>${L('梳毛', 'Brush')}</span></button>
                            <button class="an-tool-btn" data-tool="toy">${ico('leaf', 14)}<span>${L('雷射', 'Laser')}</span></button>
                            <button class="an-icon-btn" id="an-sleep-toggle">${ico('moon', 13)}<span>${L('陪睡', 'Sleep')}</span></button>
                            <button class="an-next-btn" id="an-next-btn">${ico('refresh', 13)}<span>${L('下一位', 'Next')}</span></button>
                        </div>
                    </div>
                </div>

                <!-- BRANCH 2: NEW RAISE A DOUGH PET SANCTUARY -->
                <div class="an-panel ${state.branch === 'raise' ? '' : 'hidden'}" id="an-panel-raise">
                    <div class="an-raise-wrap" id="an-raise-wrap"></div>
                </div>

                <!-- Overlays -->
                <div class="an-overlay" id="an-album-overlay">
                    <div class="an-ov-head">
                        <strong style="display:flex;align-items:center;gap:6px;">${ico('heartFilled', 15)}<span>${L('我的毛孩拍立得牆', 'Saved Polaroid Wall')}</span></strong>
                        <button class="an-icon-btn" id="an-close-album">${ico('close', 12)}<span>${L('返回', 'Back')}</span></button>
                    </div>
                    <div class="an-album-grid" id="an-album-grid"></div>
                </div>

                <div class="an-overlay" id="an-codex-overlay">
                    <div class="an-ov-head">
                        <strong style="display:flex;align-items:center;gap:6px;">${ico('compass', 15)}<span>${L('12 大毛孩物種圖鑑', '12-Species Encounter Codex')}</span></strong>
                        <button class="an-icon-btn" id="an-close-codex">${ico('close', 12)}<span>${L('返回', 'Back')}</span></button>
                    </div>
                    <div class="an-codex-grid" id="an-codex-grid"></div>
                </div>

                <div class="an-overlay" id="an-evo-overlay">
                    <div class="an-ov-head">
                        <strong style="display:flex;align-items:center;gap:6px;">${ico('sparkles', 15)}<span>${L('麵糰進化圖鑑 (8 種隱藏形態)', 'Dough Evolution Codex (8 Forms)')}</span></strong>
                        <button class="an-icon-btn" id="an-close-evo">${ico('close', 12)}<span>${L('返回', 'Back')}</span></button>
                    </div>
                    <div class="an-evo-summary" id="an-evo-summary"></div>
                    <div class="an-evo-detail" id="an-evo-detail" style="display:none;"></div>
                    <div class="an-codex-grid an-evo-grid" id="an-evo-grid"></div>
                </div>

                <div class="an-overlay" id="an-diary-overlay">
                    <div class="an-ov-head">
                        <strong style="display:flex;align-items:center;gap:6px;">${ico('book', 15)}<span>${L('寶貝陪伴成長手札', 'Companion Care Diary')}</span></strong>
                        <button class="an-icon-btn" id="an-close-diary">${ico('close', 12)}<span>${L('返回', 'Back')}</span></button>
                    </div>
                    <div class="an-diary-list" id="an-diary-list"></div>
                </div>
            </div>
        `;
    };

    const rt = {
        state, container, ico, L, isEn, ALBUM_KEY, SPECIES, LOCAL_RESIDENTS, EVO_FORMS, ROOM_THEMES, STAGE_XP,
        SP_ICON, SNACK_SVG, DOG_BREEDS_ZH, todayKeyStr, getTimeOfDay, defaultDoughPet, getDoughStage,
        pickLeadingEvo, getTopAffinities, renderHabitatRoomSVG, HINOKI_TUB_SVG, renderDoughPetSVG,
        saveDoughPet, recordEncounter, getSpeciesMeta, spName, spSnackName, playPetSfx, playCrunch,
        showToast, getMoodStage, isDestroyed: () => destroyed
    };
    const nursery = window.SafeAnimalsParts.createNursery(rt);
    const gallery = window.SafeAnimalsParts.createGallery(rt);

    const bindEvents = () => {
        const closePopovers = () => {
            state.openPopover = null;
            container.querySelector('#an-pop-species')?.classList.remove('open');
            container.querySelector('#an-pop-filter')?.classList.remove('open');
        };

        // Branch switcher
        container.querySelectorAll('.an-mode-tab').forEach(tab => {
            tab.onclick = () => {
                closePopovers();
                state.branch = tab.dataset.branch;
                container.querySelectorAll('.an-mode-tab').forEach(t => t.classList.toggle('active', t === tab));
                container.querySelector('#an-panel-gallery').classList.toggle('hidden', state.branch !== 'gallery');
                container.querySelector('#an-panel-raise').classList.toggle('hidden', state.branch !== 'raise');
                if (state.branch === 'raise') {
                    state.sleepMode = false;
                    container.querySelector('#an-app')?.classList.remove('sleep-mode');
                    container.querySelector('#an-sleep-toggle')?.classList.remove('active');
                    stopSleepMixer();
                    nursery.renderRaiseView();
                } else {
                    nursery.stopPlayMinigame();
                    nursery.stopRaiseAmbient();
                    wakePhotoFx();
                }
            };
        });

        // Clean Popover Triggers
        container.querySelector('#an-sp-trigger').onclick = (e) => {
            e.stopPropagation();
            const next = state.openPopover === 'species' ? null : 'species';
            closePopovers(); state.openPopover = next;
            if (next) container.querySelector('#an-pop-species').classList.add('open');
        };
        container.querySelector('#an-flt-trigger').onclick = (e) => {
            e.stopPropagation();
            const next = state.openPopover === 'filter' ? null : 'filter';
            closePopovers(); state.openPopover = next;
            if (next) container.querySelector('#an-pop-filter').classList.add('open');
        };
        container.querySelector('#an-app').addEventListener('click', (e) => {
            if (!e.target.closest('.an-popover') && !e.target.closest('#an-sp-trigger') && !e.target.closest('#an-flt-trigger')) closePopovers();
        });

        container.querySelector('#an-gif-toggle').onclick = (e) => {
            state.gifOnly = !state.gifOnly;
            e.currentTarget.classList.toggle('active', state.gifOnly);
            gallery.clearPrefetch();
            const liveGifSpecies = ['all', 'cat', 'dog', 'rabbit', 'duck'];
            if (state.gifOnly) {
                showToast(liveGifSpecies.includes(state.speciesId)
                    ? L('已開啟 LIVE GIF 動圖模式！', 'Live Animated GIF mode ON!')
                    : L('此物種以專屬手繪動態呈現（選貓／狗／兔／鴨可看實拍 GIF）', 'Playing animated studio art (pick Cat/Dog/Rabbit/Duck for live GIFs)'));
            } else {
                showToast(L('已切回實拍＋動圖混合模式', 'Mixed Photo & GIF mode'));
            }
            gallery.loadNextPet(false);
        };
        const safeBtn = container.querySelector('#an-safe-toggle');
        if (safeBtn) {
            safeBtn.onclick = (e) => {
                state.curatedSafe = !state.curatedSafe;
                SafeStorage.setJSON('safeSpaceAnimalsSafeMode', state.curatedSafe);
                e.currentTarget.classList.toggle('active', state.curatedSafe);
                gallery.clearPrefetch();
                showToast(state.curatedSafe
                    ? L('已開啟「精選零失誤模式」：純駐店實拍與手繪館藏，離線也秒開！', 'Curated Safe Mode ON: 100% curated local & studio cards, zero off-topic images!')
                    : L('已切回「線上無限探索模式」', 'Online Explore Mode ON'));
                gallery.loadNextPet(false);
            };
        }

        container.querySelectorAll('.an-sp-btn').forEach(btn => {
            btn.onclick = () => {
                state.speciesId = btn.dataset.sp;
                const sp = getSpeciesMeta(state.speciesId);
                container.querySelector('#an-sp-trigger').innerHTML = `${SP_ICON[sp.id] || ''}<span id="an-sp-cur-name">${spName(sp)}</span><span style="font-size:0.65rem;opacity:0.7;">▾</span>`;
                container.querySelectorAll('.an-sp-btn').forEach(b => b.classList.toggle('active', b === btn));
                closePopovers();
                gallery.loadNextPet(false);
            };
        });

        container.querySelectorAll('[data-flt]').forEach(btn => {
            btn.onclick = () => {
                state.filterId = btn.dataset.flt;
                container.querySelectorAll('[data-flt]').forEach(b => b.classList.toggle('active', b === btn));
                const img = container.querySelector('#an-photo-img');
                if (img) img.className = `an-photo-img flt-${state.filterId}`;
                closePopovers();
            };
        });

        container.querySelectorAll('.an-tool-btn').forEach(btn => {
            btn.onclick = () => {
                state.activeTool = btn.dataset.tool;
                container.querySelectorAll('.an-tool-btn').forEach(b => b.classList.toggle('active', b === btn));
                container.querySelector('#an-peeking-paw').classList.toggle('active', state.activeTool === 'toy');
                container.querySelector('#an-laser-dot').classList.toggle('show', state.activeTool === 'toy');
                if (state.activeTool === 'snack') {
                    const fr = container.querySelector('#an-photo-frame');
                    gallery.placeSnackAt(fr.clientWidth * 0.5, fr.clientHeight * 0.34);
                }
            };
        });

        const frame = container.querySelector('#an-photo-frame');
        const polaroid = container.querySelector('#an-polaroid');
        const paw = container.querySelector('#an-peeking-paw');
        const laser = container.querySelector('#an-laser-dot');
        const fxCv = container.querySelector('#an-fx-canvas');
        const fxCtx = fxCv ? fxCv.getContext('2d') : null;
        let down = false, lastX = 0, lastY = 0, lastT = 0, acc = 0;

        let lastFxTs = 0;
        const runPhotoFx = (now) => {
            if (destroyed || !fxCv || !fxCtx) { fxRaf = null; lastFxTs = 0; return; }
            if (document.hidden || state.branch !== 'gallery') { fxRaf = null; lastFxTs = 0; return; }
            const dtScale = lastFxTs ? Math.min(2, Math.max(0.4, (now - lastFxTs) / 16.67)) : 1;
            lastFxTs = now;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const fw = frame.clientWidth || 320, fh = frame.clientHeight || 240;
            if (fxCv.width !== Math.floor(fw * dpr) || fxCv.height !== Math.floor(fh * dpr)) {
                fxCv.width = Math.floor(fw * dpr); fxCv.height = Math.floor(fh * dpr);
                fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            fxCtx.clearRect(0, 0, fw, fh);
            const reduced = Boolean(window.SafeFX?.prefersReducedMotion?.());
            if (state.sleepMode) {
                const br = reduced ? 0.65 : (0.5 + 0.5 * Math.sin(now * 0.0011));
                const gr = fxCtx.createRadialGradient(fw / 2, fh / 2, 10, fw / 2, fh / 2, fw * (0.42 + br * 0.16));
                gr.addColorStop(0, `rgba(244, 210, 140, ${0.14 * br})`); gr.addColorStop(1, 'rgba(244, 210, 140, 0)');
                fxCtx.fillStyle = gr; fxCtx.fillRect(0, 0, fw, fh);
            }
            for (let i = trailPoints.length - 1; i >= 0; i--) {
                trailPoints[i].life -= 0.045 * dtScale;
                if (trailPoints[i].life <= 0) trailPoints.splice(i, 1);
            }
            if (trailPoints.length > 1) {
                fxCtx.lineCap = 'round';
                for (let i = 1; i < trailPoints.length; i++) {
                    const a = trailPoints[i - 1], b = trailPoints[i];
                    fxCtx.strokeStyle = b.laser ? `rgba(214, 125, 104, ${b.life * 0.78})` : `rgba(244, 220, 154, ${b.life * 0.72})`;
                    fxCtx.lineWidth = (b.laser ? 4.5 : 8) * b.life;
                    fxCtx.beginPath(); fxCtx.moveTo(a.x, a.y); fxCtx.lineTo(b.x, b.y); fxCtx.stroke();
                }
            }
            for (let i = radarRings.length - 1; i >= 0; i--) {
                const rr = radarRings[i]; rr.r += 1.6 * dtScale; rr.life -= 0.036 * dtScale;
                if (rr.life <= 0) { radarRings.splice(i, 1); continue; }
                fxCtx.strokeStyle = rr.hot ? `rgba(245, 222, 147, ${rr.life})` : `rgba(255, 255, 255, ${rr.life * 0.55})`;
                fxCtx.lineWidth = rr.hot ? 2.4 : 1.4;
                fxCtx.beginPath(); fxCtx.arc(rr.x, rr.y, rr.r, 0, Math.PI * 2); fxCtx.stroke();
            }
            const needsNext = !reduced && (state.sleepMode || trailPoints.length > 0 || radarRings.length > 0);
            if (needsNext) fxRaf = requestAnimationFrame(runPhotoFx);
            else fxRaf = null;
        };
        const wakePhotoFx = () => {
            if (!destroyed && !fxRaf && !document.hidden && state.branch === 'gallery' && (state.sleepMode || trailPoints.length > 0 || radarRings.length > 0)) {
                fxRaf = requestAnimationFrame(runPhotoFx);
            }
        };
        const onGalleryVisChange = () => { if (!document.hidden) wakePhotoFx(); };
        document.addEventListener('visibilitychange', onGalleryVisChange);

        frame.addEventListener('pointerdown', (e) => {
            if (e.target.closest('#an-fav-photo')) return;
            e.preventDefault(); window.resumeAudioContext?.(); down = true; frame.setPointerCapture?.(e.pointerId);
            const r = frame.getBoundingClientRect();
            const lx = e.clientX - r.left, ly = e.clientY - r.top;
            lastX = lx; lastY = ly; lastT = performance.now(); acc = 0;
            if (state.activeTool === 'snack') gallery.placeSnackAt(lx, ly);
            else if (state.activeTool === 'toy') {
                laser.style.left = lx + 'px'; laser.style.top = ly + 'px';
                paw.style.left = Math.max(28, Math.min(r.width - 28, lx)) + 'px';
            }
        });
        frame.addEventListener('pointermove', (e) => {
            const r = frame.getBoundingClientRect();
            const lx = e.clientX - r.left, ly = e.clientY - r.top;
            const rx = ((ly / r.height) - 0.5) * -7, ry = ((lx / r.width) - 0.5) * 7;
            if (!state.sleepMode) polaroid.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
            if (!down) return;
            e.preventDefault();
            const now = performance.now();
            const dist = Math.hypot(lx - lastX, ly - lastY);
            const vel = dist / Math.max(8, now - lastT);
            lastX = lx; lastY = ly; lastT = now;

            if (state.activeTool === 'toy') {
                laser.style.left = lx + 'px'; laser.style.top = ly + 'px';
                paw.style.left = Math.max(28, Math.min(r.width - 28, lx)) + 'px';
                trailPoints.push({ x: lx, y: ly, life: 1, laser: true });
                wakePhotoFx();
                acc += dist;
                if (acc > 38) { acc = 0; gallery.spawnSpark(lx, ly, 'sparkles'); gallery.addAffection(5); playPetSfx('squeak'); }
                return;
            }
            if (state.activeTool === 'pet' || state.activeTool === 'brush') {
                trailPoints.push({ x: lx, y: ly, life: 1, laser: false });
                wakePhotoFx();
                if (vel > 2.35) {
                    polaroid.classList.remove('wiggle'); void polaroid.offsetWidth; polaroid.classList.add('wiggle');
                    showToast(L('慢一點點，牠喜歡溫柔的節奏喔', 'A little slower—they love gentle strokes!'));
                    return;
                }
                acc += dist;
                if (acc > 22) {
                    acc = 0;
                    const sx = state.sweetSpot.x * r.width, sy = state.sweetSpot.y * r.height;
                    const dSweet = Math.hypot(lx - sx, ly - sy);
                    const hitSweet = dSweet < 44;
                    radarRings.push({ x: lx, y: ly, r: 5, life: 1, hot: dSweet < 85 });
                    wakePhotoFx();
                    if (hitSweet && !state.sweetFound) {
                        state.sweetFound = true;
                        container.querySelector('#an-sweet-halo').classList.add('found');
                        showToast(L(`找到${state.currentPet ? state.currentPet.name : '牠'}最喜歡被摸的熱點了！`, `Found ${state.currentPet ? state.currentPet.name : 'their'} favorite sweet spot!`));
                        window.SafeFX?.burst({ x: r.left + sx, y: r.top + sy }, { count: 16, shape: 'star', colors: ['#F4DC9A', '#EBA695', '#FFFFFF'] });
                        window.triggerHaptic?.([12, 24, 16]);
                    }
                    gallery.spawnSpark(lx, ly, hitSweet ? 'sparkles' : (state.activeTool === 'brush' ? 'sparkles' : 'heartFilled'));
                    gallery.addAffection((state.activeTool === 'brush' ? 7 : 5) * (hitSweet ? 2 : 1));
                    const sp = getSpeciesMeta(state.currentPet ? state.currentPet.speciesId : 'cat');
                    playPetSfx(state.activeTool === 'brush' ? 'soft' : sp.sfx);
                }
            }
        });
        const endPtr = (e) => {
            if (!down) return;
            down = false;
            window.SafeUI?.safeReleasePointer(frame, e && e.pointerId);
            polaroid.style.transform = '';
        };
        frame.addEventListener('pointerup', endPtr); frame.addEventListener('pointercancel', endPtr);
        frame.addEventListener('pointerleave', () => { if (!down) polaroid.style.transform = ''; });

        container.querySelector('#an-next-btn').onclick = () => gallery.loadNextPet(false);
        container.querySelector('#an-fav-photo').onclick = (e) => {
            e.stopPropagation();
            if (!state.currentPet) return;
            const idx = state.currentPet.url
                ? state.album.findIndex(a => a.url === state.currentPet.url)
                : state.album.findIndex(a => !a.url && a.speciesId === state.currentPet.speciesId && a.name === state.currentPet.name);
            const isAdding = idx < 0;
            if (!isAdding) { state.album.splice(idx, 1); e.currentTarget.innerHTML = ico('heart', 15); showToast(L('已從拍立得牆移出', 'Removed from Polaroid Wall')); }
            else {
                state.album.unshift({ ...state.currentPet }); if (state.album.length > 40) state.album.pop();
                e.currentTarget.innerHTML = ico('heartFilled', 15);
                const fl = container.querySelector('#an-shutter-flash');
                if (fl) { fl.classList.remove('flash'); void fl.offsetWidth; fl.classList.add('flash'); }
                window.SafeFX?.burst(e.currentTarget, { count: 14, shape: ['star', 'petal'], colors: ['#D67D68', '#F4DC9A', '#FFFFFF'], speed: 3.8 });
                showToast(L('喀嚓！已收進拍立得牆！', 'Snap! Pinned to Polaroid Wall!'));
            }
            if (!SafeStorage.setJSON(ALBUM_KEY, state.album)) {
                if (isAdding) { state.album.shift(); e.currentTarget.innerHTML = ico('heart', 15); }
                showToast(L('空間已滿，建議移除幾張舊照片', 'Storage full—remove a few old shots'));
            }
            container.querySelector('#an-album-count').textContent = state.album.length;
        };

        const albumOv = container.querySelector('#an-album-overlay');
        const codexOv = container.querySelector('#an-codex-overlay');
        const evoOv = container.querySelector('#an-evo-overlay');
        const diaryOv = container.querySelector('#an-diary-overlay');
        container.querySelector('#an-open-album').onclick = () => { gallery.renderAlbum(); albumOv.classList.add('open'); };
        container.querySelector('#an-close-album').onclick = () => albumOv.classList.remove('open');
        container.querySelector('#an-open-codex').onclick = () => { gallery.renderCodex(); codexOv.classList.add('open'); };
        container.querySelector('#an-close-codex').onclick = () => codexOv.classList.remove('open');
        container.querySelector('#an-close-evo').onclick = () => evoOv.classList.remove('open');
        container.querySelector('#an-close-diary').onclick = () => diaryOv.classList.remove('open');

        container.querySelector('#an-custom-upload').onchange = (e) => {
            const file = e.target.files && e.target.files[0];
            e.target.value = '';
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const finishLoad = (dataUrl) => {
                    // Use the user's currently selected species filter (if specific) instead of always forcing 'cat'
                    const chosenSp = (state.speciesId && state.speciesId !== 'all') ? state.speciesId : 'cat';
                    const rec = gallery.makePetRecord(chosenSp, dataUrl, L('自家毛孩', 'My Pet'), L('我的專屬寶貝', 'My Beloved Pet'));
                    rec.fact = L('這是你帶進避風港的自家寶貝，隨時都能在這裡撫摸與陪伴牠。', 'Your own beloved companion, welcome right inside Safe Space.');
                    gallery.renderPetCard(rec);
                    showToast(L('歡迎你的毛孩進館！', 'Welcome to the Sanctuary!'));
                };
                const img = new Image();
                img.onload = () => {
                    try {
                        const scale = Math.min(1, 720 / Math.max(img.width || 1, img.height || 1));
                        const cv = document.createElement('canvas');
                        cv.width = Math.max(1, Math.round(img.width * scale)); cv.height = Math.max(1, Math.round(img.height * scale));
                        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
                        finishLoad(cv.toDataURL('image/jpeg', 0.78));
                    } catch (err) { finishLoad(reader.result); }
                };
                img.onerror = () => finishLoad(reader.result);
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        };

        const appEl = container.querySelector('#an-app');
        const slToggle = container.querySelector('#an-sleep-toggle');
        slToggle.onclick = () => {
            window.resumeAudioContext?.();
            state.sleepMode = !state.sleepMode;
            appEl.classList.toggle('sleep-mode', state.sleepMode);
            slToggle.classList.toggle('active', state.sleepMode);
            syncSleepMixer();
            if (state.sleepMode) { wakePhotoFx(); showToast(L('多軌陪睡混音模式已開啟', 'Cozy Sleep Mixer ON')); }
            else if (fxCtx && fxCv) { fxCtx.clearRect(0, 0, fxCv.clientWidth || 320, fxCv.clientHeight || 240); }
        };
        container.querySelector('#an-sl-purr').oninput = (e) => { state.mixPurr = parseFloat(e.target.value); syncSleepMixer(); };
        container.querySelector('#an-sl-spring').oninput = (e) => { state.mixSpring = parseFloat(e.target.value); syncSleepMixer(); };
        container.querySelector('#an-sl-heart').oninput = (e) => { state.mixHeart = parseFloat(e.target.value); syncSleepMixer(); };

        window.currentFeatureBack = () => {
            if (albumOv.classList.contains('open')) { albumOv.classList.remove('open'); return true; }
            if (codexOv.classList.contains('open')) { codexOv.classList.remove('open'); return true; }
            if (evoOv.classList.contains('open')) { evoOv.classList.remove('open'); return true; }
            if (diaryOv && diaryOv.classList.contains('open')) { diaryOv.classList.remove('open'); return true; }
            return false;
        };
        window.currentFeatureCleanup = () => {
            destroyed = true;
            document.removeEventListener('visibilitychange', onGalleryVisChange);
            if (fxRaf) cancelAnimationFrame(fxRaf);
            nursery.stopRaiseAmbient();
            stopSleepMixer();
            nursery.stopPlayMinigame();
            clearTimeout(toastTimer);
        };
    };

    window.__animalsInitialBranch = null;
    buildHTML();
    bindEvents();
    if (state.branch === 'raise') {
        container.querySelectorAll('.an-mode-tab').forEach(t => t.classList.toggle('active', t.dataset.branch === 'raise'));
        container.querySelector('#an-panel-gallery')?.classList.add('hidden');
        container.querySelector('#an-panel-raise')?.classList.remove('hidden');
        nursery.renderRaiseView();
    } else {
        gallery.loadNextPet(true);
    }
};
