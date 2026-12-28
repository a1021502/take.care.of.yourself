/*
 * Safe Space - Feature: Jokes & Brain Teasers (20x Swipe Deck, 10x Intricate Buddy SVGs & Native Bilingual Edition)
 * - 10x multi-layered hand-drawn SVG portraits for all 5 Comedy Buddies (gradients, scarves, plaid deerstalker, melting butter, stage mic, studio headphones!)
 * - Integrated Tinder-style Left/Right Swipe Buddy Match Deck + List View toggle
 * - Full 100% Bilingual (zh-TW + native English puns/riddles/banter from jokes-bank.json)
 * - Smile Coins + Tea-House Snacks + Reverse Joke Rating Minigame + Combo Streaks + Custom SVG Stickers + Screen FX
 */

renderers.renderJokes = (container) => {
    const dataBank = window.SafeData && window.SafeData.get('jokes');
    if (!dataBank) {
        if (window.SafeData) {
            window.SafeData.load('jokes', './js/data/jokes-bank.json')
                .then(() => renderers.renderJokes(container))
                .catch(() => {});
        }
        return;
    }

    const FAV_KEY = 'safeSpaceJokesFavs';
    const PROG_KEY = 'safeSpaceJokesProgress';
    const COIN_KEY = 'safeSpaceSmileCoins';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;

    const bName = (b) => (isEn() && b.nameEn ? b.nameEn : b.name);
    const bRole = (b) => (isEn() && b.roleEn ? b.roleEn : b.role);
    const bStatus = (b) => (isEn() && b.statusEn ? b.statusEn : b.status);
    const bGreeting = (b) => (isEn() && b.greetingEn ? b.greetingEn : b.greeting);
    const bStickerReplies = (b) => (isEn() && b.stickerRepliesEn ? b.stickerRepliesEn : b.stickerReplies);
    const bJokes = (b) => (isEn() && Array.isArray(b.jokesEn) && b.jokesEn.length ? b.jokesEn : b.jokes);
    const bTags = (b) => (isEn() && Array.isArray(b.tagsEn) ? b.tagsEn : (b.tags || []));
    const bPromptQ = (b) => (isEn() && b.promptQEn ? b.promptQEn : (b.promptQ || L('我的小檔案', 'About Me')));
    const bPromptA = (b) => (isEn() && b.promptAEn ? b.promptAEn : (b.promptA || bStatus(b)));

    const CATEGORIES = [
        { id: 'all', zh: '全部笑友', en: 'All' },
        { id: 'cold_pun', zh: '極地冷笑話', en: 'Cold Puns' },
        { id: 'brain_teaser', zh: '腦筋急轉彎', en: 'Riddles' },
        { id: 'cozy_humor', zh: '軟爛療癒', en: 'Cozy Wit' },
        { id: 'manzai', zh: '漫才雙人組', en: 'Banter Duos' },
        { id: 'late_trivia', zh: '深夜冷知識', en: 'Night Trivia' }
    ];
    const catLabel = (catId) => {
        const c = CATEGORIES.find(x => x.id === catId);
        return c ? L(c.zh, c.en) : L('笑友', 'Buddy');
    };

    const VERIFIED_BADGE_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.4l2.2 2.1 3.1-.3.9 3 2.8 1.4-.9 3 .9 3-2.8 1.4-.9 3-3.1-.3L12 21.6l-2.2-2.1-3.1.3-.9-3-2.8-1.4.9-3-.9-3 2.8-1.4.9-3 3.1.3Z" fill="#7A9F6E"/><path d="M8.4 12.2l2.3 2.4 5-5.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    // Full-Bleed Atmospheric Studio Scene SVGs behind each Dating Card portrait
    const { buildScenicBackdrop, getBuddyAvatar, STICKERS, TEA_SNACKS } = window.SafeJokesArt || {};

    const REVERSE_JOKES = dataBank.reverseJokes;
    const BUDDIES = dataBank.buddies;

    let state = {
        view: 'lobby', // lobby | chat | favs
        lobbyMode: 'swipe', // swipe | list
        catFilter: 'all',
        deckIndex: 0,
        cardSlide: 0, // 0: portrait | 1: prompt & treat | 2: sample joke preview
        buddy: null,
        currentJoke: null,
        jokePhase: 'idle',
        combo: 0,
        coins: SafeStorage.getJSON(COIN_KEY, 6),
        drawer: null,
        roomTemp: 26,
        favs: SafeStorage.getJSON(FAV_KEY, []),
        progress: SafeStorage.getJSON(PROG_KEY, {})
    };

    const getFilteredBuddies = () => {
        if (state.catFilter === 'all') return BUDDIES;
        const list = BUDDIES.filter(b => b.category === state.catFilter);
        return list.length ? list : BUDDIES;
    };

    let timerPool = window.createScopedTimerPool();
    let chatAmbRaf = null;
    let ambVisHandler = null;
    const rewardedJokeUids = new Set();
    const schedule = (fn, ms) => timerPool.after(fn, ms);
    const clearAllTimers = () => {
        timerPool.clearAll();
        timerPool = window.createScopedTimerPool();
        if (chatAmbRaf) { cancelAnimationFrame(chatAmbRaf); chatAmbRaf = null; }
        if (ambVisHandler) { document.removeEventListener('visibilitychange', ambVisHandler); ambVisHandler = null; }
    };

    const DUO_PARTNERS = {
        manzai: {
            a: ['抹茶（裝傻擔當）', 'Matcha (Goofball)'],
            b: ['紅豆（吐槽擔當）', 'RedBean (Roaster)'],
            danmakuZh: ['紅豆神吐槽！', '抹茶冷靜！', '宇治金時滿分', '哈哈哈太鬧了'],
            danmakuEn: ['ROASTED!', 'Calm down Matcha!', 'Uji Duo 10/10', 'Haha too real!']
        },
        sesame_peanut: {
            a: ['黑芝麻（裝傻擔當）', 'Sesame (Goofball)'],
            b: ['花生醬（吐槽擔當）', 'Peanut (Roaster)'],
            danmakuZh: ['花生神補刀！', '芝麻別再裝傻啦', '湯圓派對滿分', '香濃爆擊！'],
            danmakuEn: ['Crunchy roast!', 'Classic Sesame!', 'Nutty duo 10/10', 'Too smooth!']
        },
        coffee_milk: {
            a: ['濃縮咖啡（裝傻擔當）', 'Espresso (Goofball)'],
            b: ['溫鮮奶（吐槽擔當）', 'Warm Milk (Roaster)'],
            danmakuZh: ['拿鐵拉花滿分！', '濃縮別太嗨！', '溫鮮奶神收尾', '醒腦又好笑'],
            danmakuEn: ['Extra shot!', 'Smooth foam save!', 'Latte banter 10/10', 'Wide awake now!']
        },
        taro_yam: {
            a: ['芋圓（裝傻擔當）', 'Taro (Goofball)'],
            b: ['地瓜圓（吐槽擔當）', 'Sweet Potato (Roaster)'],
            danmakuZh: ['地瓜圓神吐槽！', '芋圓太軟Q了', '九份雙圓滿分', '甜湯神默契'],
            danmakuEn: ['Bouncy punchline!', 'Sweet Potato strikes!', 'Chewy duo 10/10', 'Golden banter!']
        }
    };
    const getDuoMeta = (b, subSender) => {
        if (!b || !b.isGroup) return { avId: b ? b.id : 'ice', sender: b ? bName(b) : '' };
        const isRoaster = subSender === 'redbean';
        const info = DUO_PARTNERS[b.id] || DUO_PARTNERS.manzai;
        const avId = b.id === 'manzai' ? (isRoaster ? 'redbean_sub' : 'matcha_sub') : b.id;
        return { avId, sender: L(isRoaster ? info.b[0] : info.a[0], isRoaster ? info.b[1] : info.a[1]) };
    };

    const bounceHeaderAvatar = () => {
        const av = container.querySelector('#jk-head-av');
        if (!av) return;
        av.classList.remove('bounce');
        void av.offsetWidth;
        av.classList.add('bounce');
    };

    const startChatAmbienceCanvas = (buddy) => {
        if (chatAmbRaf) { cancelAnimationFrame(chatAmbRaf); chatAmbRaf = null; }
        if (ambVisHandler) { document.removeEventListener('visibilitychange', ambVisHandler); ambVisHandler = null; }
        const cv = container.querySelector('#jk-amb-canvas');
        if (!cv || !buddy) return;
        const c2d = cv.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const r = cv.getBoundingClientRect();
        const w = Math.max(260, r.width || 400), h = Math.max(260, r.height || 460);
        cv.width = w * dpr; cv.height = h * dpr;
        c2d.setTransform(dpr, 0, 0, dpr, 0, 0);

        const motes = Array.from({ length: 24 }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            r: 1.8 + Math.random() * 3, vy: 0.25 + Math.random() * 0.55, ph: Math.random() * 6.28
        }));

        let lastAmbTs = 0;
        const loop = (now) => {
            if (document.hidden || state.view !== 'chat' || !cv.isConnected) { chatAmbRaf = null; lastAmbTs = 0; return; }
            const dtScale = lastAmbTs ? Math.min(2, Math.max(0.4, (now - lastAmbTs) / 16.67)) : 1;
            lastAmbTs = now;
            const curR = cv.getBoundingClientRect();
            const cw = Math.max(260, Math.round(curR.width || w)), ch = Math.max(260, Math.round(curR.height || h));
            if (cv.width !== Math.floor(cw * dpr) || cv.height !== Math.floor(ch * dpr)) {
                cv.width = Math.floor(cw * dpr); cv.height = Math.floor(ch * dpr);
                c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            c2d.clearRect(0, 0, cw, ch);
            if (buddy.isGroup || buddy.category === 'manzai') {
                for (let s = 0; s < 2; s++) {
                    const bx = s === 0 ? cw * 0.22 : cw * 0.78;
                    const sway = Math.sin(now * 0.0009 + s * 2.2) * 55;
                    const gr = c2d.createLinearGradient(bx, 0, bx + sway, ch * 0.85);
                    gr.addColorStop(0, s === 0 ? 'rgba(122,159,110,0.14)' : 'rgba(214,125,104,0.12)');
                    gr.addColorStop(1, 'rgba(255,255,255,0)');
                    c2d.fillStyle = gr;
                    c2d.beginPath(); c2d.moveTo(bx - 16, 0); c2d.lineTo(bx + 16, 0); c2d.lineTo(bx + sway + 95, ch); c2d.lineTo(bx + sway - 95, ch); c2d.closePath(); c2d.fill();
                }
            } else if (buddy.category === 'late_trivia') {
                const rad = 40 + ((now * 0.03) % 180);
                c2d.strokeStyle = `rgba(155, 110, 159, ${Math.max(0, 0.2 - rad / 950)})`;
                c2d.lineWidth = 1.6;
                c2d.beginPath(); c2d.arc(cw * 0.5, ch * 0.35, rad, 0, Math.PI * 2); c2d.stroke();
            }

            motes.forEach((m) => {
                if (buddy.category === 'cold_pun') {
                    const chillMul = 1 + Math.max(0, (26 - state.roomTemp) / 14);
                    m.y += m.vy * chillMul * dtScale;
                    m.x += Math.sin(now * 0.002 + m.ph) * 0.5 * dtScale;
                    if (m.y > ch + 8) { m.y = -8; m.x = Math.random() * cw; }
                    c2d.strokeStyle = `rgba(120, 180, 220, ${0.24 + (chillMul - 1) * 0.14})`;
                    c2d.lineWidth = 1.2;
                    c2d.beginPath(); c2d.moveTo(m.x - m.r, m.y); c2d.lineTo(m.x + m.r, m.y); c2d.moveTo(m.x, m.y - m.r); c2d.lineTo(m.x, m.y + m.r); c2d.stroke();
                } else {
                    m.y -= m.vy * 0.65 * dtScale;
                    m.x += Math.sin(now * 0.0016 + m.ph) * 0.4 * dtScale;
                    if (m.y < -8) { m.y = ch + 8; m.x = Math.random() * cw; }
                    c2d.fillStyle = buddy.category === 'late_trivia' ? 'rgba(215, 191, 224, 0.32)' : buddy.category === 'cozy_humor' ? 'rgba(214, 163, 115, 0.28)' : 'rgba(212, 163, 115, 0.24)';
                    c2d.beginPath(); c2d.arc(m.x, m.y, m.r * 0.72, 0, Math.PI * 2); c2d.fill();
                }
            });
            if (!window.SafeFX?.prefersReducedMotion?.()) chatAmbRaf = requestAnimationFrame(loop);
            else chatAmbRaf = null;
        };
        ambVisHandler = () => {
            if (!document.hidden && !chatAmbRaf && state.view === 'chat' && cv.isConnected && !window.SafeFX?.prefersReducedMotion?.()) {
                chatAmbRaf = requestAnimationFrame(loop);
            }
        };
        document.addEventListener('visibilitychange', ambVisHandler);
        if (!document.hidden) chatAmbRaf = requestAnimationFrame(loop);
    };

    const getBuddyProg = (id) => {
        if (!state.progress[id]) state.progress[id] = { seen: [], chats: 0 };
        return state.progress[id];
    };
    const saveAll = () => {
        SafeStorage.setJSON(PROG_KEY, state.progress);
        SafeStorage.setJSON(COIN_KEY, state.coins);
    };
    const getLvlMeta = (chats) => {
        if (chats >= 14) return { lvl: 5, title: L('茶樓傳奇', 'Teahouse Legend'), pct: 100 };
        if (chats >= 10) return { lvl: 4, title: L('靈魂損友', 'Soul Sidekick'), pct: ((chats - 10) / 4) * 100 };
        if (chats >= 6) return { lvl: 3, title: L('相聲搭檔', 'Comedy Duo'), pct: ((chats - 6) / 4) * 100 };
        if (chats >= 3) return { lvl: 2, title: L('茶樓常客', 'Regular Guest'), pct: ((chats - 3) / 3) * 100 };
        return { lvl: 1, title: L('剛加好友', 'New Buddy'), pct: (chats / 3) * 100 };
    };

    const playBuddyVoice = (basePitch = 380, syllables = 2) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        for (let i = 0; i < syllables; i++) {
            const t = now + i * 0.068;
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.type = 'sine';
            const f = basePitch * (0.92 + Math.random() * 0.24);
            o.frequency.setValueAtTime(f, t);
            o.frequency.exponentialRampToValueAtTime(f * 1.15, t + 0.045);
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(0.065, t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.062);
            o.connect(g); g.connect(ctx.destination);
            o.start(t); o.stop(t + 0.065);
        }
    };

    const playRimshot = () => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const hit = (t, f1, f2, v) => {
            const o = ctx.createOscillator(); const g = ctx.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + 0.09);
            g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
            o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.14);
        };
        hit(now, 210, 95, 0.18);
        hit(now + 0.15, 150, 68, 0.21);
        const src = ctx.createBufferSource(); src.buffer = window.getSharedNoiseBuffer(0.7);
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.001, now + 0.3); cg.gain.linearRampToValueAtTime(0.15, now + 0.32); cg.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
        src.connect(hp); hp.connect(cg); cg.connect(ctx.destination);
        src.start(now + 0.3); src.stop(now + 0.85);
        window.triggerHaptic?.([12, 36, 18]);
    };

    const playFrostWind = () => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource(); src.buffer = window.getSharedNoiseBuffer(1.5);
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(920, now); bp.frequency.exponentialRampToValueAtTime(400, now + 1.2); bp.Q.value = 4.5;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.1, now + 0.2); g.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
        src.connect(bp); bp.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + 1.35);
    };

    const playChime = () => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((f, i) => {
            const o = ctx.createOscillator(); const g = ctx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(f, now + i * 0.055);
            g.gain.setValueAtTime(0.075, now + i * 0.055); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.3);
            o.connect(g); g.connect(ctx.destination); o.start(now + i * 0.055); o.stop(now + i * 0.055 + 0.34);
        });
    };

    const triggerBuddyFx = (fxType) => {
        const layer = container.querySelector('#jk-fx-layer');
        if (!layer) return;
        if (fxType === 'frost') {
            playFrostWind();
            state.roomTemp = Math.max(2, state.roomTemp - 7);
            const tEl = container.querySelector('#jk-temp-pill');
            if (tEl) tEl.textContent = L(`室溫 ${state.roomTemp}°C`, `${state.roomTemp}°C`);
            const vig = layer.querySelector('.jk-frost-vignette');
            if (vig) { vig.classList.add('show'); schedule(() => vig.classList.remove('show'), 2400); }
            const crow = document.createElement('div');
            crow.className = 'jk-fx-item jk-fx-crow';
            crow.innerHTML = `<svg width="46" height="28" viewBox="0 0 48 28" fill="none"><path d="M4 18 Q14 4 24 14 Q34 4 44 16 Q34 14 24 20 Q14 14 4 18Z" fill="#5C5552" opacity="0.72"/></svg>`;
            layer.appendChild(crow); schedule(() => crow.remove(), 2400);
            for (let i = 0; i < 8; i++) {
                const fl = document.createElement('div'); fl.className = 'jk-fx-item jk-fx-flake';
                fl.style.left = (8 + Math.random() * 84) + '%'; fl.style.animationDelay = (i * 0.13) + 's';
                fl.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" stroke="#78B4DC" stroke-width="2" stroke-linecap="round"/></svg>`;
                layer.appendChild(fl); schedule(() => fl.remove(), 2900);
            }
        } else if (fxType === 'bulb') {
            playChime();
            const b = document.createElement('div'); b.className = 'jk-fx-item jk-fx-bulb'; b.innerHTML = ico('lightbulb', 52);
            layer.appendChild(b); schedule(() => b.remove(), 1400);
        } else if (fxType === 'danmaku' || fxType === 'manzai') {
            playRimshot();
            const duoInfo = (state.buddy && DUO_PARTNERS[state.buddy.id]) || DUO_PARTNERS.manzai;
            const words = isEn() ? duoInfo.danmakuEn : duoInfo.danmakuZh;
            words.forEach((txt, i) => {
                const d = document.createElement('div'); d.className = 'jk-fx-item jk-fx-danmaku';
                d.style.top = (16 + i * 16) + '%'; d.style.animationDelay = (i * 0.24) + 's'; d.textContent = txt;
                layer.appendChild(d); schedule(() => d.remove(), 2700);
            });
        } else {
            playChime();
            const isViolet = fxType === 'petals' || fxType === 'owl';
            for (let i = 0; i < 7; i++) {
                const fl = document.createElement('div'); fl.className = 'jk-fx-item jk-fx-flake';
                fl.style.left = (10 + Math.random() * 80) + '%'; fl.style.animationDelay = (i * 0.11) + 's';
                fl.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 4C16 7 17 13 12 19C7 13 8 7 12 4Z" fill="${isViolet ? '#E4C6EE' : '#F4D5A6'}" stroke="#5C5552" stroke-width="1.3"/></svg>`;
                layer.appendChild(fl); schedule(() => fl.remove(), 2900);
            }
        }
    };

    const renderShell = () => {
        container.innerHTML = `
            <div class="jk-app">
                <div class="jk-view ${state.view === 'lobby' ? '' : 'hidden'}" id="jk-v-lobby"></div>
                <div class="jk-view ${state.view === 'chat' ? '' : 'hidden'}" id="jk-v-chat"></div>
                <div class="jk-view ${state.view === 'favs' ? '' : 'hidden'}" id="jk-v-favs"></div>
            </div>
        `;
        if (state.view === 'lobby') renderLobby(container.querySelector('#jk-v-lobby'));
        else if (state.view === 'chat') renderChat(container.querySelector('#jk-v-chat'));
        else if (state.view === 'favs') renderFavs(container.querySelector('#jk-v-favs'));
    };

    const renderLobby = (el) => {
        const pool = getFilteredBuddies();
        const safeIdx = ((state.deckIndex % pool.length) + pool.length) % pool.length;
        state.deckIndex = safeIdx;
        const curB = pool[safeIdx];
        const nextB = pool[(safeIdx + 1) % pool.length];
        const curLv = getLvlMeta(getBuddyProg(curB.id).chats);
        const nextLv = getLvlMeta(getBuddyProg(nextB.id).chats);
        const favSnackObj = TEA_SNACKS.find(s => s.id === curB.favSnack) || TEA_SNACKS[0];
        const sameCatList = BUDDIES.filter(b => b.category === curB.category);
        const sameCatPos = sameCatList.findIndex(b => b.id === curB.id) + 1;
        const avStyle = curB.avatarStyle || { bg: ['#EBF2EA', '#D5E4D1'], scene: 'garden' };
        const nextAvStyle = nextB.avatarStyle || { bg: ['#EBF2EA', '#D5E4D1'], scene: 'garden' };
        const sampleJoke = (bJokes(curB)[0] && bJokes(curB)[0].q) || bStatus(curB);

        const renderHeroInner = (b, lv, slideIdx) => {
            if (slideIdx === 1) {
                return `<div class="jk-hero-slide-card">
                    <span class="jk-slide-kicker">${ico('sparkles', 12)} ${L('茶樓快問快答', 'Profile Prompt')}</span>
                    <div style="font-size:0.7rem;color:var(--jk-sub);font-weight:700;">${escapeHTML(bPromptQ(b))}</div>
                    <div class="jk-slide-body">${L(`「${escapeHTML(bPromptA(b))}」`, `"${escapeHTML(bPromptA(b))}"`)}</div>
                    <div style="display:flex;align-items:center;gap:6px;margin-top:4px;padding-top:6px;border-top:1px dashed var(--jk-border);font-size:0.72rem;font-weight:800;">
                        ${favSnackObj.svg}<span>${L('最愛茶點：', 'Favorite Treat: ')}${L(favSnackObj.name, favSnackObj.nameEn)}</span>
                    </div>
                </div>`;
            }
            if (slideIdx === 2) {
                return `<div class="jk-hero-slide-card">
                    <span class="jk-slide-kicker">${ico('lightbulb', 12)} ${L('主打笑話搶先看', 'Signature Joke Preview')}</span>
                    <div class="jk-slide-body">${escapeHTML(sampleJoke)}</div>
                    <div style="font-size:0.7rem;color:var(--jk-sub);margin-top:2px;">${L('右滑配對進茶室揭曉爆笑答案！', 'Swipe right to match and hear the punchline!')}</div>
                </div>`;
            }
            return `<div class="jk-swipe-portrait">${getBuddyAvatar(b.id, 152, lv.lvl)}</div>`;
        };

        el.innerHTML = `
            <div class="jk-lobby-bar">
                <span class="jk-coin-pill">${ico('sparkles', 13)}<span>${L('微笑幣', 'Coins')} ${state.coins}</span></span>
                <div style="display:flex;gap:5px;">
                    <button class="jk-pill-btn ${state.lobbyMode === 'swipe' ? 'active' : ''}" id="jk-mode-swipe">${L('滑卡配對', 'Swipe')}</button>
                    <button class="jk-pill-btn ${state.lobbyMode === 'list' ? 'active' : ''}" id="jk-mode-list">${L('名單', 'List')} (${pool.length})</button>
                    <button class="jk-pill-btn" id="jk-open-favs" aria-label="${L(`私房笑點簿，已收藏 ${state.favs.length} 則`, `Saved jokes (${state.favs.length})`)}">${ico('starFilled', 13)}<span>${state.favs.length}</span></button>
                </div>
            </div>
            <div class="jk-cat-strip" id="jk-cat-strip">
                ${CATEGORIES.map(c => {
                    const cnt = c.id === 'all' ? BUDDIES.length : BUDDIES.filter(b => b.category === c.id).length;
                    return `<button class="jk-cat-chip ${state.catFilter === c.id ? 'active' : ''}" data-cat="${c.id}"><span>${L(c.zh, c.en)}</span><span class="jk-cat-cnt">${cnt}</span></button>`;
                }).join('')}
            </div>

            ${state.lobbyMode === 'swipe' ? `
                <div class="jk-swipe-stage">
                    <div class="jk-deck-wrap" id="jk-deck-wrap">
                        <!-- Next Card Peeking Behind -->
                        <div class="jk-swipe-card behind" style="--b-color:${nextB.color};--b-soft:${nextB.soft};--b-bg1:${nextAvStyle.bg[0]};--b-bg2:${nextAvStyle.bg[1]};">
                            <div class="jk-card-hero">
                                <div class="jk-hero-scene">${buildScenicBackdrop(nextAvStyle.scene, nextB.color)}</div>
                                <div class="jk-swipe-portrait">${getBuddyAvatar(nextB.id, 140, nextLv.lvl)}</div>
                                <div class="jk-hero-fade"></div>
                            </div>
                            <div class="jk-profile-sheet">
                                <div class="jk-profile-name-row">
                                    <span class="jk-profile-name">${escapeHTML(bName(nextB))}</span>
                                    <span class="jk-genre-badge">${escapeHTML(catLabel(nextB.category))}</span>
                                </div>
                                <div class="jk-profile-role">${escapeHTML(bRole(nextB))}</div>
                            </div>
                        </div>

                        <!-- Active Full-Bleed Dating Profile Card -->
                        <div class="jk-swipe-card" id="jk-active-card" style="--b-color:${curB.color};--b-soft:${curB.soft};--b-bg1:${avStyle.bg[0]};--b-bg2:${avStyle.bg[1]};">
                            <div class="jk-story-bars">
                                ${[0, 1, 2].map(s => `<div class="jk-story-seg ${s === state.cardSlide ? 'active' : ''}"></div>`).join('')}
                            </div>
                            <div class="jk-card-top-badges">
                                <span class="jk-live-pill"><span class="jk-live-dot"></span><span>${L('在線中', 'Online')} · ${curB.distance || '0.5 km'}</span></span>
                                <span class="jk-compat-pill">${ico('sparkles', 11)}<span>${curB.matchPct || 97}% ${L('笑點契合', 'Match')}</span></span>
                            </div>
                            <div class="jk-swipe-stamp pass" id="jk-stamp-pass">${L('換下一位', 'NOPE')}</div>
                            <div class="jk-swipe-stamp match" id="jk-stamp-match">${L('開聊配對!', 'LIKE!')}</div>

                            <div class="jk-card-hero" id="jk-hero-tap">
                                <div class="jk-hero-scene">${buildScenicBackdrop(avStyle.scene, curB.color)}</div>
                                ${renderHeroInner(curB, curLv, state.cardSlide)}
                                <div class="jk-hero-fade"></div>
                            </div>

                            <div class="jk-profile-sheet">
                                <div class="jk-profile-name-row">
                                    <div class="jk-profile-title">
                                        <span class="jk-profile-name">${escapeHTML(bName(curB))}</span>
                                        <span class="jk-profile-age">${curB.age || 25}</span>
                                        <span class="jk-verified-badge" title="${L('認證幽默笑友', 'Verified Comedy Buddy')}">${VERIFIED_BADGE_SVG}</span>
                                    </div>
                                    <span class="jk-genre-badge">${escapeHTML(catLabel(curB.category))} · ${sameCatPos}/${sameCatList.length}</span>
                                </div>
                                <div class="jk-profile-role">${escapeHTML(bRole(curB))} · Lv.${curLv.lvl} ${curLv.title}</div>
                                <div class="jk-tags-row">
                                    ${bTags(curB).slice(0, 3).map(t => `<span class="jk-interest-tag">#${escapeHTML(t)}</span>`).join('')}
                                </div>
                                <div class="jk-prompt-box">
                                    <span class="jk-prompt-q">${escapeHTML(bPromptQ(curB))}</span>
                                    <span class="jk-prompt-a">${escapeHTML(bPromptA(curB))}</span>
                                </div>
                                <div class="jk-card-foot-hint">
                                    <span>${L(`第 ${safeIdx + 1} / ${pool.length} 位笑友`, `Profile ${safeIdx + 1} of ${pool.length}`)}</span>
                                    <span>${L('輕點卡片翻看檔案 · 左滑跳過 · 右滑開聊', 'Tap photo for more · Swipe L/R')}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="jk-swipe-actions">
                        <button class="jk-swipe-btn" id="jk-act-prev" aria-label="${L('回到上一位', 'Rewind')}" title="${L('回到上一位', 'Rewind')}">${ico('undo', 18)}</button>
                        <button class="jk-swipe-btn pass" id="jk-act-pass" aria-label="${L('換下一位', 'Pass')}" title="${L('換下一位', 'Pass')}">${ico('close', 22)}</button>
                        <button class="jk-swipe-btn spark" id="jk-act-rand" aria-label="${L('命運隨機配對', 'Surprise Match')}" title="${L('命運隨機配對', 'Surprise Match')}">${ico('sparkles', 20)}</button>
                        <button class="jk-swipe-btn match" id="jk-act-match" aria-label="${L('配對開聊', 'Match & Chat')}" title="${L('配對開聊', 'Match & Chat')}">${ico('heartFilled', 24)}</button>
                        <button class="jk-swipe-btn" id="jk-act-slide" aria-label="${L('切換檔案頁', 'Next Photo')}" title="${L('切換檔案頁', 'Next Slide')}">${ico('book', 17)}</button>
                    </div>
                </div>
            ` : `
                <div class="jk-buddy-scroll">
                    ${pool.map(b => {
                        const prog = getBuddyProg(b.id);
                        const lv = getLvlMeta(prog.chats);
                        return `
                            <div class="jk-buddy-card" role="button" tabindex="0" data-buddy="${b.id}" style="--b-color:${b.color};--b-soft:${b.soft};">
                                <div class="jk-avatar-wrap">${getBuddyAvatar(b.id, 52, lv.lvl)}<span class="jk-online-dot"></span></div>
                                <div class="jk-buddy-info">
                                    <div class="jk-buddy-top">
                                        <span class="jk-buddy-name">${escapeHTML(bName(b))} <small style="color:var(--jk-sub);font-weight:700;">${b.age || 25}</small></span>
                                        <span class="jk-lvl-tag">${escapeHTML(catLabel(b.category))}</span>
                                    </div>
                                    <div class="jk-buddy-role">${escapeHTML(bRole(b))} · Lv.${lv.lvl}</div>
                                    <div class="jk-xp-bar"><div class="jk-xp-fill" style="width:${Math.min(100, lv.pct)}%"></div></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `}
        `;

        el.querySelector('#jk-mode-swipe').onclick = () => { state.lobbyMode = 'swipe'; renderShell(); };
        el.querySelector('#jk-mode-list').onclick = () => { state.lobbyMode = 'list'; renderShell(); };
        el.querySelector('#jk-open-favs').onclick = () => { state.view = 'favs'; renderShell(); };
        el.querySelectorAll('[data-cat]').forEach(btn => {
            btn.onclick = () => {
                state.catFilter = btn.dataset.cat;
                state.deckIndex = 0;
                state.cardSlide = 0;
                renderShell();
            };
        });
        el.querySelectorAll('[data-buddy]').forEach(c => {
            c.onclick = () => openBuddyChat(c.dataset.buddy);
            c.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openBuddyChat(c.dataset.buddy);
                }
            });
        });

        // Wire Authentic Dating-App Swipe + Tap-to-Flip Slides!
        const card = el.querySelector('#jk-active-card');
        if (card) {
            const stPass = el.querySelector('#jk-stamp-pass');
            const stMatch = el.querySelector('#jk-stamp-match');
            let dragging = false, sx = 0, sy = 0, dx = 0, moved = false, swipeCommitting = false;

            const commitSwipe = (dir) => {
                if (swipeCommitting) return;
                swipeCommitting = true;
                card.classList.remove('dragging');
                card.style.transform = `translateX(${dir * 400}px) rotate(${dir * 20}deg)`;
                card.style.opacity = '0';
                if (dir > 0) {
                    playChime();
                    window.SafeFX?.burst(card, { count: 22, shape: ['star', 'petal'], colors: [curB.color, '#7A9F6E', '#F4DC9A', '#D67D68'] });
                    window.triggerHaptic?.([12, 24, 15]);
                    schedule(() => openBuddyChat(curB.id), 220);
                } else {
                    playBuddyVoice(280, 1);
                    schedule(() => {
                        state.deckIndex = (state.deckIndex + 1) % pool.length;
                        state.cardSlide = 0;
                        renderShell();
                    }, 220);
                }
            };

            card.addEventListener('pointerdown', (e) => {
                if (swipeCommitting) return;
                dragging = true; moved = false; sx = e.clientX; sy = e.clientY; dx = 0;
                card.classList.add('dragging');
                card.setPointerCapture?.(e.pointerId);
            });
            card.addEventListener('pointermove', (e) => {
                if (!dragging) return;
                dx = e.clientX - sx;
                const dy = (e.clientY - sy) * 0.22;
                if (Math.abs(dx) > 8 || Math.abs(e.clientY - sy) > 8) moved = true;
                card.style.transform = `translate(${dx}px, ${dy}px) rotate(${(dx * 0.055).toFixed(1)}deg)`;
                if (stMatch) stMatch.style.opacity = String(Math.min(1, Math.max(0, dx / 72)));
                if (stPass) stPass.style.opacity = String(Math.min(1, Math.max(0, -dx / 72)));
            });
            const endDrag = (e) => {
                if (!dragging) return;
                dragging = false;
                window.SafeUI?.safeReleasePointer(card, e && e.pointerId);
                if (e && e.type === 'pointercancel') {
                    card.classList.remove('dragging');
                    card.style.transform = '';
                    if (stMatch) stMatch.style.opacity = '0';
                    if (stPass) stPass.style.opacity = '0';
                    return;
                }
                if (!moved) {
                    // Quick tap flips through the 3 dating profile slides!
                    const r = card.getBoundingClientRect();
                    const tapLeft = (e.clientX - r.left) < r.width * 0.35;
                    state.cardSlide = (state.cardSlide + (tapLeft ? 2 : 1)) % 3;
                    playBuddyVoice(480, 1);
                    renderShell();
                    return;
                }
                if (dx > 76) commitSwipe(1);
                else if (dx < -76) commitSwipe(-1);
                else {
                    card.classList.remove('dragging');
                    card.style.transform = '';
                    if (stMatch) stMatch.style.opacity = '0';
                    if (stPass) stPass.style.opacity = '0';
                }
            };
            card.addEventListener('pointerup', endDrag);
            card.addEventListener('pointercancel', endDrag);

            el.querySelector('#jk-act-prev').onclick = () => {
                state.deckIndex = (state.deckIndex - 1 + pool.length) % pool.length;
                state.cardSlide = 0;
                playBuddyVoice(360, 1);
                renderShell();
            };
            el.querySelector('#jk-act-pass').onclick = () => commitSwipe(-1);
            el.querySelector('#jk-act-match').onclick = () => commitSwipe(1);
            el.querySelector('#jk-act-rand').onclick = () => {
                const pick = pool[Math.floor(Math.random() * pool.length)];
                playChime();
                openBuddyChat(pick.id);
            };
            el.querySelector('#jk-act-slide').onclick = () => {
                state.cardSlide = (state.cardSlide + 1) % 3;
                playBuddyVoice(480, 1);
                renderShell();
            };
        }
    };

    const openBuddyChat = (buddyId) => {
        clearAllTimers();
        state.buddy = BUDDIES.find(b => b.id === buddyId) || BUDDIES[0];
        state.currentJoke = null;
        state.jokePhase = 'idle';
        state.combo = 0;
        state.drawer = null;
        state.roomTemp = 26;
        state.view = 'chat';
        renderShell();

        const b = state.buddy;
        const greets = bGreeting(b);
        if (b.isGroup) {
            greets.forEach((g, idx) => schedule(() => {
                pushMsg({ role: 'bot', subSender: g.sender, text: g.text });
                if (idx === greets.length - 1) schedule(() => sendNextJoke(), 620);
            }, 220 + idx * 620));
        } else {
            greets.forEach((line, idx) => schedule(() => {
                pushMsg({ role: 'bot', text: line });
                if (idx === greets.length - 1) schedule(() => sendNextJoke(), 580);
            }, 200 + idx * 580));
        }
    };

    const pickUnseenJoke = (buddy, forceSecret = false) => {
        const list = bJokes(buddy);
        const prog = getBuddyProg(buddy.id);
        const lvl = getLvlMeta(prog.chats).lvl;
        let pool = list.filter((j, i) => (forceSecret ? j.secret : (!j.secret || lvl >= 2)) && !prog.seen.includes(i));
        if (pool.length === 0) {
            if (!forceSecret) prog.seen = [];
            pool = list.filter(j => forceSecret ? j.secret : (!j.secret || lvl >= 2));
        }
        const pickObj = pool[Math.floor(Math.random() * pool.length)] || list[0];
        const idx = list.indexOf(pickObj);
        if (!prog.seen.includes(idx)) prog.seen.push(idx);
        saveAll();
        const cloned = { ...pickObj, _uid: `${buddy.id}_${isEn() ? 'en' : 'zh'}_${idx}` };
        if (Array.isArray(pickObj.opts) && pickObj.opts.length > 1) {
            const order = pickObj.opts.map((_, i) => i);
            for (let i = order.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
            }
            cloned.opts = order.map((o) => pickObj.opts[o]);
            if (typeof pickObj.ans === 'number') {
                cloned.ans = order.indexOf(pickObj.ans);
            }
        }
        return cloned;
    };

    const updateHeaderStats = () => {
        const b = state.buddy;
        if (!b) return;
        const lv = getLvlMeta(getBuddyProg(b.id).chats);
        const lvlEl = container.querySelector('#jk-chat-lvl');
        const coinEl = container.querySelector('#jk-chat-coins');
        const comboEl = container.querySelector('#jk-combo-pill');
        if (lvlEl) lvlEl.textContent = `Lv.${lv.lvl} ${lv.title}`;
        if (coinEl) coinEl.textContent = state.coins;
        if (comboEl) {
            comboEl.classList.toggle('show', state.combo >= 2);
            comboEl.textContent = L(`連擊 x${state.combo}`, `Combo x${state.combo}`);
        }
    };

    const showTyping = (show) => {
        const list = container.querySelector('#jk-messages');
        if (!list) return;
        const ex = list.querySelector('#jk-typing-row');
        if (ex) ex.remove();
        if (show) {
            const row = document.createElement('div');
            row.className = 'jk-msg-row bot'; row.id = 'jk-typing-row';
            const lvl = getLvlMeta(getBuddyProg(state.buddy.id).chats).lvl;
            const duo = getDuoMeta(state.buddy, 'matcha');
            row.innerHTML = `<div class="jk-mini-avatar">${getBuddyAvatar(duo.avId, 26, lvl)}</div><div class="jk-bubble jk-typing"><span></span><span></span><span></span></div>`;
            list.appendChild(row);
            list.scrollTop = list.scrollHeight;
        }
    };

    const pushMsg = (msg) => {
        if (msg.role === 'bot') {
            playBuddyVoice(state.buddy ? state.buddy.pitch : 380, msg.type === 'spoiler' ? 3 : 2);
            bounceHeaderAvatar();
        } else if (msg.role === 'user') playBuddyVoice(540, 1);

        const list = container.querySelector('#jk-messages');
        if (!list) return;
        const b = state.buddy;
        const lvl = getLvlMeta(getBuddyProg(b.id).chats).lvl;
        const row = document.createElement('div');
        row.className = `jk-msg-row ${msg.role}`;

        if (msg.role === 'system') {
            row.innerHTML = `<div class="jk-bubble">${escapeHTML(msg.text)}</div>`;
        } else if (msg.role === 'user') {
            if (msg.type === 'sticker') {
                const st = STICKERS.find(s => s.id === msg.stickerId) || STICKERS[0];
                row.innerHTML = `<div class="jk-bubble jk-sticker-bubble">${st.svg}</div>`;
            } else {
                row.innerHTML = `<div class="jk-bubble">${escapeHTML(msg.text).replace(/\n/g, '<br>')}</div>`;
            }
        } else {
            const duo = getDuoMeta(b, msg.subSender);
            const avId = duo.avId;
            const sender = duo.sender;
            if (msg.type === 'spoiler') {
                const isSaved = state.favs.some(f => f.uid === msg.jokeUid);
                row.innerHTML = `
                    <div class="jk-mini-avatar">${getBuddyAvatar(avId, 26, lvl)}</div>
                    <div class="jk-msg-col">
                        <span class="jk-sender-name">${escapeHTML(sender)}</span>
                        <div class="jk-spoiler-wrap" role="button" tabindex="0" aria-expanded="false" aria-label="${L('點擊或按 Enter 揭曉謎底', 'Tap or press Enter to reveal punchline')}">
                            <div class="jk-spoiler-content">
                                <div>${escapeHTML(msg.a).replace(/\n/g, '<br>')}</div>
                            </div>
                            <div class="jk-spoiler-mist">${ico('sparkles', 13)}<span>${L('點擊或向右滑開謎底', 'Tap or swipe to reveal punchline')}</span></div>
                        </div>
                        <div class="jk-spoiler-foot" aria-hidden="true">
                            <span>${escapeHTML(bName(b))}</span>
                            <button type="button" class="jk-save-star ${isSaved ? 'saved' : ''}" tabindex="-1">${ico(isSaved ? 'starFilled' : 'star', 11)}<span>${isSaved ? L('已收藏', 'Saved') : L('收藏', 'Save')}</span></button>
                        </div>
                    </div>
                `;
                const wrap = row.querySelector('.jk-spoiler-wrap');
                const foot = row.querySelector('.jk-spoiler-foot');
                const saveBtn = row.querySelector('.jk-save-star');
                let sx = 0, down = false;
                const reveal = () => {
                    if (wrap.classList.contains('revealed')) return;
                    wrap.classList.add('revealed');
                    wrap.setAttribute('aria-expanded', 'true');
                    foot?.setAttribute('aria-hidden', 'false');
                    saveBtn?.removeAttribute('tabindex');
                    triggerBuddyFx(b.fx);
                    bounceHeaderAvatar();
                    const fxColors = b.fx === 'frost' ? ['#78B4DC', '#CBE7F5', '#FFFFFF'] : (b.fx === 'petals' || b.fx === 'owl') ? ['#D7BFE0', '#F4DC9A', '#9B6E9F'] : ['#7A9F6E', '#D4A373', '#D67D68', '#F4DC9A'];
                    window.SafeFX?.burst(wrap, { count: 18, shape: ['star', 'petal'], colors: fxColors, speed: 4.5 });
                };
                wrap.onclick = () => reveal();
                wrap.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault(); reveal();
                    }
                });
                wrap.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; });
                wrap.addEventListener('pointermove', (e) => { if (down && Math.abs(e.clientX - sx) > 28) { down = false; sx = 0; reveal(); } });
                const clearSpoilerPtr = () => { down = false; sx = 0; };
                wrap.addEventListener('pointerup', clearSpoilerPtr);
                wrap.addEventListener('pointercancel', clearSpoilerPtr);
                wrap.addEventListener('pointerleave', clearSpoilerPtr);

                saveBtn.onclick = (e) => {
                    e.stopPropagation();
                    const btn = e.currentTarget;
                    const idx = state.favs.findIndex(f => f.uid === msg.jokeUid);
                    if (idx >= 0) { state.favs.splice(idx, 1); btn.classList.remove('saved'); btn.innerHTML = `${ico('star', 11)}<span>${L('收藏', 'Save')}</span>`; }
                    else {
                        state.favs.unshift({ uid: msg.jokeUid, q: msg.q, a: msg.a, buddyName: bName(b) });
                        btn.classList.add('saved');
                        btn.innerHTML = `${ico('starFilled', 11)}<span>${L('已收藏', 'Saved')}</span>`;
                        playChime();
                    }
                    SafeStorage.setJSON(FAV_KEY, state.favs);
                };
            } else {
                row.innerHTML = `
                    <div class="jk-mini-avatar">${getBuddyAvatar(avId, 26, lvl)}</div>
                    <div class="jk-msg-col">
                        <span class="jk-sender-name">${escapeHTML(sender)}</span>
                        <div class="jk-bubble">${escapeHTML(msg.text).replace(/\n/g, '<br>')}${msg.score ? `<div class="jk-score-card">${ico('starFilled', 13)}<span>${L(`梗王評分：${msg.score} / 10 分`, `Comedy Score: ${msg.score} / 10`)}</span></div>` : ''}</div>
                    </div>
                `;
            }
        }
        list.appendChild(row);
        list.scrollTop = list.scrollHeight;
    };

    const sendNextJoke = (forceSecret = false) => {
        if (!state.buddy) return;
        state.jokePhase = 'idle';
        updateDock();
        showTyping(true);
        schedule(() => {
            showTyping(false);
            const joke = pickUnseenJoke(state.buddy, forceSecret);
            state.currentJoke = joke;
            state.jokePhase = 'question';
            if (joke.secret) pushMsg({ role: 'system', text: L('私藏彩蛋解鎖：笑友拿出壓箱底神梗！', 'Secret Gem Unlocked: Your buddy pulled out a rare joke!') });
            pushMsg({ role: 'bot', subSender: state.buddy.isGroup ? 'matcha' : null, text: joke.q });
            updateDock();
        }, 620);
    };

    const sendPunchline = (prefix = null, bonusCoins = 1) => {
        if (!state.currentJoke || state.jokePhase === 'revealed') return;
        const j = state.currentJoke;
        state.jokePhase = 'revealed';
        updateDock();
        showTyping(true);
        schedule(() => {
            showTyping(false);
            if (prefix) pushMsg({ role: 'bot', subSender: state.buddy.isGroup ? 'redbean' : null, text: prefix });
            schedule(() => {
                pushMsg({ role: 'bot', subSender: state.buddy.isGroup ? 'redbean' : null, type: 'spoiler', jokeUid: j._uid, q: j.q, a: j.a });
                const prog = getBuddyProg(state.buddy.id);
                const prevLv = getLvlMeta(prog.chats).lvl;
                prog.chats++;
                state.coins += bonusCoins;
                saveAll();
                updateHeaderStats();
                if (!rewardedJokeUids.has(j._uid)) {
                    rewardedJokeUids.add(j._uid);
                    window.SafeSanctuary?.recordActivity({ featureId: 'jokes', labelZh: '笑友茶室舒心一笑', labelEn: 'Comedy Buddy Laugh', dewdrops: 1, silent: true });
                }
                const nextLv = getLvlMeta(prog.chats);
                if (nextLv.lvl > prevLv) {
                    state.coins += 3;
                    saveAll();
                    updateHeaderStats();
                    pushMsg({ role: 'system', text: L(`交情升級！成為「${nextLv.title}」，獎勵 +3 微笑幣！`, `Bond Level Up! Now "${nextLv.title}" (+3 Smile Coins!)`) });
                }
                updateDock();
            }, prefix ? 380 : 100);
        }, 520);
    };

    const handleGuess = (txt, optIdx = null) => {
        if (!state.currentJoke || state.jokePhase !== 'question') return;
        pushMsg({ role: 'user', text: txt });
        if (optIdx !== null && optIdx === state.currentJoke.ans) {
            state.combo++;
            const gain = state.combo >= 2 ? 3 : 2;
            sendPunchline(
                state.combo >= 2
                    ? L(`腦洞連擊 x${state.combo}！完全猜中！（微笑幣 +${gain}）`, `Brain Combo x${state.combo}! Spot on! (+${gain} Coins)`)
                    : L(`賓果答對啦！（微笑幣 +${gain}）快撥開確認完整解答：`, `Bingo! (+${gain} Coins) Reveal the punchline below:`),
                gain
            );
        } else {
            state.combo = 0;
            sendPunchline(
                optIdx === null
                    ? L(`「${txt}」這猜法超有創意！來看看我的版本：`, `"${txt}" — love that creative guess! Here is my punchline:`)
                    : L('哈哈差一點點，不過你的腦洞也很有趣！撥開看答案：', 'Haha so close—great imagination though! Reveal the answer:'),
                1
            );
        }
    };

    const giftSnack = (snackId) => {
        const sn = TEA_SNACKS.find(s => s.id === snackId);
        if (!sn || !state.buddy) return;
        const snLbl = L(sn.name, sn.nameEn);
        if (state.coins < sn.cost) {
            pushMsg({ role: 'system', text: L(`微笑幣不足（需 ${sn.cost} 枚），多猜幾題就能免費賺微笑幣囉！`, `Need ${sn.cost} Smile Coins—play a couple jokes to earn more!`) });
            return;
        }
        state.coins -= sn.cost;
        const prog = getBuddyProg(state.buddy.id);
        pushMsg({ role: 'user', text: L(`請你吃一份【${snLbl}】！`, `Treated you to [${snLbl}]!`) });
        toggleDrawer(null);

        schedule(() => {
            const prevLv = getLvlMeta(prog.chats).lvl;
            if (snackId === state.buddy.favSnack) {
                prog.chats += 3;
                saveAll();
                updateHeaderStats();
                playChime();
                bounceHeaderAvatar();
                window.SafeFX?.burst(container.querySelector('#jk-head-av'), { count: 22, shape: ['star', 'petal'], colors: ['#F4DC9A', '#D4A373', '#7A9F6E', '#EBA695'], speed: 4.8 });
                pushMsg({ role: 'bot', subSender: state.buddy.isGroup ? 'redbean' : null, text: L(`天啊！！【${snLbl}】是我最愛的夢幻茶點！好感度大爆發 +3！為你加碼一則私藏神梗！`, `WHOA!! [${snLbl}] is my all-time favorite treat! Bond +3! Unlocking a Secret Gem joke for you!`) });
                schedule(() => sendNextJoke(true), 700);
            } else if (snackId === state.buddy.dislikeSnack) {
                prog.chats += 1;
                saveAll();
                updateHeaderStats();
                playRimshot();
                pushMsg({
                    role: 'bot', subSender: state.buddy.isGroup ? 'matcha' : null,
                    text: state.buddy.fx === 'frost'
                        ? L(`燙燙燙！！給我【${snLbl}】我差點當場融化成一碗溫開水啦！(；▽；)`, `HOT HOT HOT!! [${snLbl}] nearly melted me into a puddle! (；▽；)`)
                        : L(`哎呀【${snLbl}】好反差喔，不過看在你這麼暖心的份上還是吃光光！`, `Ooh, [${snLbl}] is a wild plot twist—still eating every bite since you brought it!`)
                });
            } else {
                prog.chats += 1;
                saveAll();
                updateHeaderStats();
                pushMsg({ role: 'bot', subSender: state.buddy.isGroup ? 'matcha' : null, text: L(`哇謝謝你請我吃【${snLbl}】！配著講笑話太幸福了（好感 +1）`, `Thank you for the [${snLbl}]! Jokes taste even better with snacks (Bond +1)`) });
            }
            const nextLv = getLvlMeta(prog.chats);
            if (nextLv.lvl > prevLv) {
                state.coins += 3;
                saveAll();
                updateHeaderStats();
                pushMsg({ role: 'system', text: L(`交情升級！成為「${nextLv.title}」，獎勵 +3 微笑幣！`, `Bond Level Up! Now "${nextLv.title}" (+3 Smile Coins!)`) });
            }
        }, 420);
    };

    const tellReverseJoke = (idx) => {
        const rj = REVERSE_JOKES[idx];
        if (!rj || !state.buddy) return;
        toggleDrawer(null);
        const qStr = isEn() && rj.qEn ? rj.qEn : rj.q;
        const aStr = isEn() && rj.aEn ? rj.aEn : rj.a;
        pushMsg({ role: 'user', text: `${qStr}\n${L('答案：', 'Answer: ')}${aStr}` });
        showTyping(true);
        schedule(() => {
            showTyping(false);
            const score = 7 + Math.floor(Math.random() * 4);
            const comments = isEn() ? {
                cold_pun: score >= 9 ? 'Sub-zero perfection! You actually chilled me—official Arctic apprentice!' : 'Nice chill factor! One degree colder and we can turn off the AC!',
                brain_teaser: score >= 9 ? 'Whoa, that twist almost stumped a master sleuth! Respect!' : 'Clever clue placement—high marks from the agency!',
                cozy_humor: 'Haha now I feel even cozier melting into the couch—you have natural comedic timing.',
                manzai: 'Adding this straight into our next stage set! Partner, write this down!',
                late_trivia: 'Soft, witty, and adorable—our late-night listeners would smile so warmly.'
            } : {
                cold_pun: score >= 9 ? '這溫度很到位，連我都被你冷到了！收你當極地徒弟！' : '不錯不錯，再冰一點就可以省更多冷氣費了！',
                brain_teaser: score >= 9 ? '喔喔這反轉角度居然差點考倒謎題專家！佩服！' : '線索埋得挺巧的，我給你高分過關！',
                cozy_humor: '哈哈哈笑完更想躺平了，你超有講笑話的天分耶。',
                manzai: '哇這段直接收進我們下次巡演劇本！搭檔快抄筆記！',
                late_trivia: '軟綿綿又很機智呢，深夜聽眾一定會被你逗笑的。'
            };
            state.coins += 2;
            saveAll();
            updateHeaderStats();
            const replyTxt = comments[state.buddy.category] || comments.cold_pun;
            pushMsg({ role: 'bot', subSender: state.buddy.isGroup ? 'redbean' : null, text: `${replyTxt} (${L('+2 微笑幣', '+2 Coins')})`, score });
            playChime();
        }, 680);
    };

    const toggleDrawer = (which) => {
        state.drawer = state.drawer === which ? null : which;
        container.querySelector('#jk-drawer-snacks')?.classList.toggle('open', state.drawer === 'snacks');
        container.querySelector('#jk-drawer-reverse')?.classList.toggle('open', state.drawer === 'reverse');
    };

    const updateDock = () => {
        const quickEl = container.querySelector('#jk-quick-replies');
        if (!quickEl || !state.buddy) return;
        const j = state.currentJoke;

        if (state.jokePhase === 'question' && j) {
            quickEl.innerHTML = `
                ${(j.opts || []).map((o, i) => `<button class="jk-reply-chip" data-opt="${i}">${escapeHTML(o)}</button>`).join('')}
                <button class="jk-reply-chip" data-act="hint">${ico('lightbulb', 11)} ${L('提示', 'Hint')}</button>
                <button class="jk-reply-chip primary" data-act="giveup">${L('猜不到快說！', 'Tell me!')}</button>
            `;
            quickEl.querySelectorAll('[data-opt]').forEach(b => { b.onclick = () => handleGuess(b.textContent, parseInt(b.dataset.opt, 10)); });
            const hb = quickEl.querySelector('[data-act="hint"]');
            if (hb) hb.onclick = () => {
                pushMsg({ role: 'user', text: L('給我一點小提示！', 'Give me a tiny hint!') });
                hb.disabled = true; hb.style.opacity = '0.45';
                schedule(() => pushMsg({ role: 'bot', subSender: state.buddy.isGroup ? 'redbean' : null, text: `${L('小提示：', 'Hint: ')}${j.hint}` }), 380);
            };
            quickEl.querySelector('[data-act="giveup"]').onclick = () => {
                pushMsg({ role: 'user', text: L('投降！快公布答案！', 'I give up—spill it!') });
                state.combo = 0;
                sendPunchline(null, 1);
            };
        } else if (state.jokePhase === 'revealed') {
            const manzaiBranches = state.buddy.isGroup && j && j.branchA
                ? `<button class="jk-reply-chip" data-br="A">${escapeHTML(j.branchA[0])}</button><button class="jk-reply-chip" data-br="B">${escapeHTML(j.branchB[0])}</button>`
                : '';
            quickEl.innerHTML = `
                <button class="jk-reply-chip primary" id="jk-btn-more">${ico('refresh', 11)} ${L('再聽一個', 'Another Joke')}</button>
                ${manzaiBranches}
                <button class="jk-reply-chip" id="jk-btn-switch">${L('換笑友', 'Switch Buddy')}</button>
            `;
            quickEl.querySelector('#jk-btn-more').onclick = () => { pushMsg({ role: 'user', text: L('再來一個！', 'Hit me with another!') }); sendNextJoke(false); };
            quickEl.querySelector('#jk-btn-switch').onclick = () => { clearAllTimers(); state.view = 'lobby'; renderShell(); };
            quickEl.querySelectorAll('[data-br]').forEach(btn => {
                btn.onclick = () => {
                    const br = btn.dataset.br === 'A' ? j.branchA : j.branchB;
                    quickEl.querySelectorAll('[data-br]').forEach(x => x.remove());
                    pushMsg({ role: 'user', text: br[0] + '!' });
                    schedule(() => pushMsg({ role: 'bot', subSender: 'redbean', text: br[1] }), 350);
                    schedule(() => pushMsg({ role: 'bot', subSender: 'matcha', text: br[2] }), 820);
                };
            });
        } else {
            quickEl.innerHTML = '';
        }
    };

    const renderChat = (el) => {
        const b = state.buddy;
        const lv = getLvlMeta(getBuddyProg(b.id).chats);
        el.innerHTML = `
            <div class="jk-chat-shell ${b.wp || ''}">
                <canvas class="jk-amb-canvas" id="jk-amb-canvas"></canvas>
                <div class="jk-fx-layer" id="jk-fx-layer"><div class="jk-frost-vignette"></div></div>
                <div class="jk-chat-header">
                    <div class="jk-chat-head-left">
                        <button type="button" class="jk-pill-btn" id="jk-back-lobby" style="padding:4px 7px;" aria-label="${L('返回笑友大廳', 'Back to Buddy Lobby')}">${ico('arrowLeft', 13)}</button>
                        <div class="jk-mini-avatar jk-head-avatar" id="jk-head-av" role="button" tabindex="0" aria-label="${L('戳戳笑友打招呼', 'Poke buddy')}" title="${L('戳戳笑友打招呼', 'Poke buddy')}" style="flex:0 0 38px;height:38px;">${getBuddyAvatar(b.id, 34, lv.lvl)}</div>
                        <div>
                            <div class="jk-chat-name">${escapeHTML(bName(b))}</div>
                            <div class="jk-chat-status">
                                <span class="jk-lvl-tag" id="jk-chat-lvl" style="--b-color:${b.color};--b-soft:${b.soft};">Lv.${lv.lvl} ${lv.title}</span>
                                <span class="jk-combo-pill" id="jk-combo-pill"></span>
                                ${b.fx === 'frost' ? `<span class="jk-temp-pill" id="jk-temp-pill">${L(`室溫 ${state.roomTemp}°C`, `${state.roomTemp}°C`)}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="jk-head-tools">
                        <button class="jk-tool-chip gold" id="jk-toggle-snacks">${ico('sparkles', 12)}<span>${L('茶點', 'Snack')} (<b id="jk-chat-coins">${state.coins}</b>)</span></button>
                        <button class="jk-tool-chip" id="jk-toggle-reverse">${L('反考他', 'Quiz')}</button>
                        <button class="jk-tool-chip gold" id="jk-rimshot-btn">${ico('music', 11)}<span>${L('咚嚓', 'Rimshot')}</span></button>
                    </div>
                </div>

                <div class="jk-messages" id="jk-messages"></div>

                <div class="jk-drawer" id="jk-drawer-snacks">
                    <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--jk-sub);font-weight:700;">
                        <span>${L('送中笑友最愛茶點可解鎖私藏神梗！', 'Gift their favorite treat to unlock a Secret Gem joke!')}</span>
                        <button class="jk-tool-chip" id="jk-close-sn">${L('收起', 'Hide')}</button>
                    </div>
                    <div class="jk-snack-grid">
                        ${TEA_SNACKS.map(s => `<button class="jk-snack-btn" data-gift="${s.id}">${s.svg}<span>${L(s.name, s.nameEn)}</span><span style="color:var(--jk-gold);">${s.cost} ${L('幣', 'c')}</span></button>`).join('')}
                    </div>
                </div>

                <div class="jk-drawer" id="jk-drawer-reverse">
                    <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--jk-sub);font-weight:700;">
                        <span>${L(`挑一則笑話丟給${bName(b)}，看他給幾分並賺微笑幣！`, `Pitch a joke to ${bName(b)} for a 1–10 score + Smile Coins!`)}</span>
                        <button class="jk-tool-chip" id="jk-close-rv">${L('收起', 'Hide')}</button>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:5px;">
                        ${REVERSE_JOKES.map((r, i) => {
                            const qTxt = isEn() && r.qEn ? r.qEn : r.q;
                            return `<button class="jk-reply-chip" data-rev="${i}">${escapeHTML(qTxt.slice(0, 26))}…</button>`;
                        }).join('')}
                    </div>
                </div>

                <div class="jk-dock">
                    <div class="jk-quick-replies" id="jk-quick-replies"></div>
                    <div class="jk-input-row">
                        <input type="text" class="jk-text-input" id="jk-custom-input" aria-label="${L('輸入回答或跟笑友拌嘴', 'Type a guess or banter')}" placeholder="${L('打字亂猜答案或跟笑友拌嘴…', 'Type a wild guess or banter…')}" maxlength="60">
                        <button class="jk-send-btn" id="jk-send-custom" aria-label="${L('傳送', 'Send')}">${ico('send', 15)}</button>
                    </div>
                    <div class="jk-sticker-bar">
                        ${STICKERS.map(st => `<button class="jk-sticker-btn" data-sticker="${st.id}">${st.svg}<span>${L(st.label, st.labelEn)}</span></button>`).join('')}
                    </div>
                </div>
            </div>
        `;

        el.querySelector('#jk-back-lobby').onclick = () => { clearAllTimers(); state.view = 'lobby'; renderShell(); };
        requestAnimationFrame(() => startChatAmbienceCanvas(b));

        const headAv = el.querySelector('#jk-head-av');
        const pokeHeadAvatar = () => {
            bounceHeaderAvatar();
            playBuddyVoice(b.pitch, 2);
            window.SafeFX?.burst(headAv, { count: 10, shape: 'star', colors: [b.color, '#F4DC9A'] });
            pushMsg({ role: 'system', text: L(`你輕輕戳了戳${bName(b)}的臉頰，軟呼呼的！`, `You gently poked ${bName(b)}'s squishy cheek!`) });
        };
        if (headAv) {
            headAv.onclick = pokeHeadAvatar;
            headAv.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pokeHeadAvatar(); }
            });
        }
        const tempEl = el.querySelector('#jk-temp-pill');
        if (tempEl) {
            tempEl.setAttribute('role', 'button');
            tempEl.setAttribute('tabindex', '0');
            const warmRoom = () => {
                state.roomTemp = Math.min(26, state.roomTemp + 6);
                tempEl.textContent = L(`室溫 ${state.roomTemp}°C`, `${state.roomTemp}°C`);
                window.SafeFX?.burst(tempEl, { count: 10, shape: 'petal', colors: ['#EBA695', '#F4DC9A'] });
            };
            tempEl.onclick = warmRoom;
            tempEl.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); warmRoom(); }
            });
        }
        el.querySelector('#jk-rimshot-btn').onclick = playRimshot;
        el.querySelector('#jk-toggle-snacks').onclick = () => toggleDrawer('snacks');
        el.querySelector('#jk-toggle-reverse').onclick = () => toggleDrawer('reverse');
        el.querySelector('#jk-close-sn').onclick = () => toggleDrawer(null);
        el.querySelector('#jk-close-rv').onclick = () => toggleDrawer(null);
        el.querySelectorAll('[data-gift]').forEach(btn => { btn.onclick = () => giftSnack(btn.dataset.gift); });
        el.querySelectorAll('[data-rev]').forEach(btn => { btn.onclick = () => tellReverseJoke(parseInt(btn.dataset.rev, 10)); });

        const inputEl = el.querySelector('#jk-custom-input');
        const submitCustom = () => {
            const val = inputEl.value.trim();
            if (!val) return;
            inputEl.value = '';
            if (state.jokePhase === 'question') handleGuess(val, null);
            else {
                pushMsg({ role: 'user', text: val });
                schedule(() => pushMsg({ role: 'bot', subSender: b.isGroup ? 'matcha' : null, text: L(`收到「${val}」！要不要再聽下一個段子或請我吃茶點呀？`, `Heard "${val}"! Want another joke or ready for teahouse snacks?`) }), 380);
            }
        };
        el.querySelector('#jk-send-custom').onclick = submitCustom;
        inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitCustom(); });

        el.querySelectorAll('.jk-sticker-btn').forEach(btn => {
            btn.onclick = () => {
                const sid = btn.dataset.sticker;
                pushMsg({ role: 'user', type: 'sticker', stickerId: sid });
                const rep = bStickerReplies(b)[sid];
                if (rep) {
                    schedule(() => {
                        if (typeof rep === 'string') pushMsg({ role: 'bot', text: rep });
                        else {
                            pushMsg({ role: 'bot', subSender: rep.sender, text: rep.text });
                            if (rep.follow) schedule(() => pushMsg({ role: 'bot', subSender: rep.follow.sender, text: rep.follow.text }), 500);
                        }
                    }, 380);
                }
            };
        });
        updateDock();
    };

    const renderFavs = (el) => {
        el.innerHTML = `
            <div class="jk-lobby-bar">
                <strong style="font-size:0.9rem;">${L('我的私房笑點簿', 'Saved Favorite Jokes')}</strong>
                <button class="jk-pill-btn" id="jk-favs-back">${ico('arrowLeft', 12)}<span>${L('回茶樓大廳', 'Back')}</span></button>
            </div>
            <div class="jk-buddy-scroll">
                ${state.favs.length === 0
                    ? `<div style="text-align:center;padding:48px 16px;color:var(--jk-sub);">${ico('star', 34)}<div style="margin-top:8px;">${L('還沒收藏私房笑點，快找笑友聊一輪吧！', 'No saved jokes yet—chat with a buddy and tap Save!')}</div></div>`
                    : state.favs.map((f, i) => `
                        <div class="jk-fav-card">
                            <div style="font-size:0.86rem;font-weight:700;">${escapeHTML(f.q).replace(/\n/g, '<br>')}</div>
                            <div style="font-size:0.84rem;color:var(--jk-accent);font-weight:700;">${escapeHTML(f.a).replace(/\n/g, '<br>')}</div>
                            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.7rem;color:var(--jk-sub);">
                                <span>${L('來自：', 'From: ')}${escapeHTML(f.buddyName)}</span>
                                <div style="display:flex;gap:5px;">
                                    <button class="jk-pill-btn" style="padding:2px 8px;" data-cp="${i}">${ico('copy', 11)}<span>${L('複製', 'Copy')}</span></button>
                                    <button type="button" class="jk-pill-btn" style="padding:2px 8px;" data-dl="${i}" aria-label="${L('刪除收藏笑話', 'Delete saved joke')}">${ico('trash', 11)}</button>
                                </div>
                            </div>
                        </div>
                    `).join('')
                }
            </div>
        `;
        el.querySelector('#jk-favs-back').onclick = () => { state.view = 'lobby'; renderShell(); };
        el.querySelectorAll('[data-cp]').forEach(btn => {
            btn.onclick = async () => {
                const it = state.favs[parseInt(btn.dataset.cp, 10)];
                if (!it) return;
                const ok = window.SafeClipboard ? await window.SafeClipboard.copy(`${it.q}\n${it.a}`) : false;
                btn.innerHTML = ok ? `${ico('check', 11)}<span>${L('已複製', 'Copied')}</span>` : `${ico('copy', 11)}<span>${L('失敗', 'Err')}</span>`;
            };
        });
        el.querySelectorAll('[data-dl]').forEach(btn => {
            btn.onclick = () => { state.favs.splice(parseInt(btn.dataset.dl, 10), 1); SafeStorage.setJSON(FAV_KEY, state.favs); renderShell(); };
        });
    };

    window.currentFeatureBack = () => {
        if (state.drawer) { toggleDrawer(null); return true; }
        if (state.view !== 'lobby') { clearAllTimers(); state.view = 'lobby'; renderShell(); return true; }
        return false;
    };
    window.currentFeatureCleanup = () => clearAllTimers();

    renderShell();
};
