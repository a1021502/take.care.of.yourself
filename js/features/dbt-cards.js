/*
 * Safe Space - Feature: DBT Self-Care Cards (v3.0 20x Interactive Foil Pack & Clinical Skill Studio)
 * STRICT CLINICAL FIDELITY to Marsha Linehan's Dialectical Behavior Therapy (DBT) Skills Manual:
 * - 4 authentic DBT modules (Mindfulness, Interpersonal Effectiveness, Emotion Regulation, Distress Tolerance)
 * - SUDS 0-10 Distress Intensity Triage Dial (clinically aligned module guidance)
 * - 20x Intricate Module Dough Spirit SVGs (Wise Mind Venn Lotus, Middle-Path Tea Bridge, Wave Compass, Lighthouse Shield)
 * - 3D Foil Pack Carousel -> Tactile Tear-Open Pack -> 3-Card Flip Reveal -> Affirmation -> Interactive Summary
 * - 6 Authentic DBT Interactive Practice Widgets (STOP, TIPP 30s Timer, Pros & Cons 2x2, Check the Facts, DEAR MAN Script Builder, Self-Soothe 5 Senses)
 * - Personal DBT Skill Binder (safeSpaceDbtBinderV1) with bookmarks, practice log & Coping Card PNG Export (doughTheme: 'dbt')
 * - 100% Bilingual (zh-TW / en) across UI and ALL 38 authentic DBT cards. Zero color emoji.
 */

renderers.renderDbtCards = (container) => {
    const BINDER_KEY = 'safeSpaceDbtBinderV1';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const L = window.SafeUI.L;

    // Authentic Marsha Linehan DBT Skills (lazy-loaded from ./js/data/dbt-cards-bank.json)
    const DBT_CARDS = (window.SafeData && window.SafeData.get('dbt_cards') && window.SafeData.get('dbt_cards').cards) || [];

    // 20x Intricate Module Dough Spirit SVGs (Authentic Linehan Visual Metaphors + Canon Model Sheet)
    const getModuleDoughSVG = (type) => {
        if (type === 'mindfulness') {
            return `
            <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none">
                <!-- Authentic Linehan Wise Mind Venn Halo elevated cleanly above Dough crown so overlap is 100% visible -->
                <circle cx="46" cy="24" r="18" fill="#DCE8F0" fill-opacity="0.55" stroke="#547A8C" stroke-width="1.5" stroke-dasharray="3 2"/>
                <circle cx="74" cy="24" r="18" fill="#F4DCE6" fill-opacity="0.55" stroke="#9B6E9F" stroke-width="1.5" stroke-dasharray="3 2"/>
                <path d="M60 11 A18 18 0 0 1 60 37 A18 18 0 0 1 60 11 Z" fill="#F4DC9A" fill-opacity="0.85"/>
                <path d="M60 17 L62 22 L67 24 L62 26 L60 31 L58 26 L53 24 L58 22 Z" fill="#FFFDF9" stroke="#8C6D32" stroke-width="1"/>
                <!-- Blooming Lotus Cushion -->
                <path d="M22 98 Q38 86 60 99 Q82 86 98 98 Q80 110 60 107 Q40 110 22 98 Z" fill="#D5E4CE" stroke="#58754F" stroke-width="1.6"/>
                <path d="M32 100 Q46 90 60 101 Q74 90 88 100" fill="#E9D8EE" stroke="#9B6E9F" stroke-width="1.5"/>
                <!-- Dough Spirit Body -->
                <path d="M60 40 C38 40 24 53 24 75 C24 92 38 101 60 101 C82 101 96 92 96 75 C96 53 82 40 60 40 Z" fill="var(--dough-hi, #FFFDF9)" stroke="#7E5682" stroke-width="2.5"/>
                <path d="M37 54 Q45 45 58 45" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.75"/>
                <!-- Unified Peach-Rose Cheeks & Serene Meditating Face -->
                <ellipse cx="38" cy="76" rx="6.5" ry="3.8" fill="var(--dough-blush, #F5BDB2)" opacity="0.82"/>
                <ellipse cx="82" cy="76" rx="6.5" ry="3.8" fill="var(--dough-blush, #F5BDB2)" opacity="0.82"/>
                <path d="M41 67 Q46.5 72 52 67 M68 67 Q73.5 72 79 67" stroke="#5C5552" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M54 79 Q60 84 66 79" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>
            </svg>`;
        }
        if (type === 'interpersonal') {
            return `
            <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none">
                <!-- Gentle Middle-Path Arch Bridge Background -->
                <path d="M12 96 Q60 70 108 96" stroke="#8FB0C2" stroke-width="3" fill="none" stroke-linecap="round"/>
                <path d="M16 102 Q60 80 104 102" stroke="#C8DCE6" stroke-width="2" fill="none"/>
                <!-- Friendly Speech Bubble with Olive Sprout -->
                <path d="M78 14 H108 Q114 14 114 20 V36 Q114 42 108 42 H92 L84 49 L85 42 H78 Q72 42 72 36 V20 Q72 14 78 14 Z" fill="#E8F3F8" stroke="#547A8C" stroke-width="1.8"/>
                <path d="M84 31 Q93 21 102 27 Q94 35 84 31 Z" fill="#9BC58B" stroke="#58754F" stroke-width="1.2"/>
                <!-- Dough Spirit Body -->
                <path d="M56 30 C32 30 18 46 18 72 C18 92 32 100 56 100 C80 100 94 92 94 72 C94 46 80 30 56 30 Z" fill="var(--dough-hi, #FFFDF9)" stroke="#547A8C" stroke-width="2.6"/>
                <!-- Unified Peach-Rose Cheeks & 10-o'clock Glossy Eyes -->
                <ellipse cx="33" cy="70" rx="6.5" ry="3.8" fill="var(--dough-blush, #F5BDB2)" opacity="0.82"/>
                <ellipse cx="79" cy="70" rx="6.5" ry="3.8" fill="var(--dough-blush, #F5BDB2)" opacity="0.82"/>
                <circle cx="42" cy="60" r="4.2" fill="#5C5552"/><circle cx="40.6" cy="58.4" r="1.5" fill="#FFFFFF"/>
                <circle cx="70" cy="60" r="4.2" fill="#5C5552"/><circle cx="68.6" cy="58.4" r="1.5" fill="#FFFFFF"/>
                <path d="M50 71 Q56 77 62 71" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
                <!-- Warm Shared Porcelain Teacup in Front -->
                <path d="M44 82 H68 V90 A12 10 0 0 1 44 90 Z" fill="#F5E6C8" stroke="#5C5552" stroke-width="1.8"/>
                <path d="M68 85 C74 85 74 91 68 91" stroke="#5C5552" stroke-width="1.8" fill="none"/>
                <path d="M52 78 Q54 74 52 71 M60 78 Q62 74 60 71" stroke="#8FB0C2" stroke-width="1.4" stroke-linecap="round"/>
            </svg>`;
        }
        if (type === 'emotion') {
            return `
            <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none">
                <!-- Stylized Surfing Ocean Wave Behind & Below -->
                <path d="M10 92 Q32 76 58 88 T110 84 Q96 108 60 108 Q24 108 10 92 Z" fill="#FCE5DE" stroke="#D67D68" stroke-width="1.8"/>
                <path d="M18 98 Q46 88 74 97 T104 94" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
                <!-- Dough Spirit Body -->
                <path d="M60 26 C36 26 21 42 21 68 C21 88 35 96 60 96 C85 96 99 88 99 68 C99 42 84 26 60 26 Z" fill="var(--dough-hi, #FFFDF9)" stroke="#C86D58" stroke-width="2.6"/>
                <!-- Warm Fact-Check Compass Medallion Floating Top-Left -->
                <circle cx="24" cy="30" r="13" fill="#FFF4DC" stroke="#C86D58" stroke-width="1.8"/>
                <path d="M24 21 L27 30 L24 39 L21 30 Z" fill="#D67D68"/>
                <path d="M16 30 L24 27 L32 30 L24 33 Z" fill="#D4A373"/>
                <circle cx="24" cy="30" r="2" fill="#FFFDF9"/>
                <!-- Unified Peach-Rose Cheeks & Balanced Glossy Eyes -->
                <ellipse cx="36" cy="67" rx="6.8" ry="3.9" fill="var(--dough-blush, #F5BDB2)" opacity="0.86"/>
                <ellipse cx="84" cy="67" rx="6.8" ry="3.9" fill="var(--dough-blush, #F5BDB2)" opacity="0.86"/>
                <circle cx="45" cy="57" r="4.2" fill="#5C5552"/><circle cx="43.6" cy="55.4" r="1.5" fill="#FFFFFF"/>
                <circle cx="75" cy="57" r="4.2" fill="#5C5552"/><circle cx="73.6" cy="55.4" r="1.5" fill="#FFFFFF"/>
                <path d="M54 68 Q60 73 66 68" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
                <!-- Warm Heart Held Gently -->
                <path d="M60 77 C54 72 47 76 47 82 C47 88 60 94 60 94 C60 94 73 88 73 82 C73 76 66 72 60 77 Z" fill="#F4B6A8" stroke="#C86D58" stroke-width="1.8"/>
            </svg>`;
        }
        // Distress Tolerance: Lighthouse Anchor Shield Dough
        return `
        <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none">
            <!-- Soft Coastal Lantern Halo & Passing Rain Cloud -->
            <circle cx="94" cy="32" r="19" fill="#F6E3B8" opacity="0.45"/>
            <path d="M16 34 A8 8 0 0 1 23 21 A10 10 0 0 1 41 23 A7 7 0 0 1 44 34 Z" fill="#DCE4E8" stroke="#6E828C" stroke-width="1.5"/>
            <!-- Mini Warm Lighthouse Lantern -->
            <rect x="88" y="25" width="12" height="14" rx="3" fill="#FFF4D2" stroke="#6E828C" stroke-width="1.7"/>
            <path d="M85 25 L94 17 L103 25 Z" fill="#D4A373" stroke="#6E828C" stroke-width="1.6"/>
            <line x1="94" y1="39" x2="94" y2="52" stroke="#6E828C" stroke-width="2"/>
            <!-- Dough Spirit Body -->
            <path d="M58 28 C34 28 19 44 19 70 C19 90 34 98 58 98 C82 98 97 90 97 70 C97 44 82 28 58 28 Z" fill="var(--dough-hi, #FFFDF9)" stroke="#607682" stroke-width="2.6"/>
            <!-- Steady Determined Gentle Face + Soft Lavender-Rose Cheeks (no grey cheeks!) -->
            <ellipse cx="34" cy="68" rx="6.5" ry="3.8" fill="#E5C7D4" opacity="0.82"/>
            <ellipse cx="82" cy="68" rx="6.5" ry="3.8" fill="#E5C7D4" opacity="0.82"/>
            <circle cx="44" cy="58" r="4.2" fill="#5C5552"/><circle cx="42.6" cy="56.4" r="1.5" fill="#FFFFFF"/>
            <circle cx="72" cy="58" r="4.2" fill="#5C5552"/><circle cx="70.6" cy="56.4" r="1.5" fill="#FFFFFF"/>
            <path d="M53 69 Q58 72 63 69" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
            <!-- Protective Anchor Shield Crest -->
            <path d="M46 78 H70 V88 Q58 97 46 88 Z" fill="#E3ECEE" stroke="#607682" stroke-width="1.9"/>
            <path d="M58 81 V91 M53 85 H63" stroke="#607682" stroke-width="1.8" stroke-linecap="round"/>
        </svg>`;
    };

    const getMeta = (type, forceLight = false) => {
        const dark = !forceLight && typeof document !== 'undefined' && document.body.classList.contains('dark-mode');
        const map = {
            mindfulness: {
                color: dark ? '#CFA5D6' : '#754A7B', bg: dark ? '#3D3242' : '#F4ECF6',
                title: L('正念覺察', 'Mindfulness'),
                sub: L('明智之心 · 觀察與當下', 'Wise Mind · What & How'),
                icon: getModuleDoughSVG('mindfulness')
            },
            interpersonal: {
                color: dark ? '#8EC3DA' : '#3F6375', bg: dark ? '#2D3A42' : '#E8F2F7',
                title: L('人際效能', 'Interpersonal'),
                sub: L('DEAR MAN · GIVE · FAST', 'DEAR MAN · GIVE · FAST'),
                icon: getModuleDoughSVG('interpersonal')
            },
            emotion: {
                color: dark ? '#F09D8A' : '#A84D39', bg: dark ? '#443330' : '#FCECE8',
                title: L('情緒調節', 'Emotion Reg.'),
                sub: L('檢查事實 · 相反動作 · PLEASE', 'Check Facts · Opposite Action'),
                icon: getModuleDoughSVG('emotion')
            },
            distress: {
                color: dark ? '#9ABCC9' : '#4A616E', bg: dark ? '#323C40' : '#EBF0F2',
                title: L('痛苦耐受', 'Distress Tolerance'),
                sub: L('STOP · TIPP · 自我安撫 · 接納', 'STOP · TIPP · Radical Accept'),
                icon: getModuleDoughSVG('distress')
            }
        };
        return map[type] || map.mindfulness;
    };

    const loadBinder = () => {
        const raw = SafeStorage.getJSON(BINDER_KEY, { bookmarks: [], practiced: {}, worksheets: {} });
        return {
            bookmarks: Array.isArray(raw && raw.bookmarks) ? raw.bookmarks : [],
            practiced: (raw && raw.practiced && typeof raw.practiced === 'object') ? raw.practiced : {},
            worksheets: (raw && raw.worksheets && typeof raw.worksheets === 'object') ? raw.worksheets : {}
        };
    };
    const binder = loadBinder();
    const saveBinder = () => SafeStorage.setJSON(BINDER_KEY, binder);

    const cardTitle = (c) => L(c.title, c.titleEn);
    const cardSub = (c) => {
        const raw = String(c.subtitle || '');
        if (window.SafeI18n && window.SafeI18n.isEn()) {
            const parts = raw.split('·').map(s => s.trim()).filter(Boolean);
            const enParts = parts.filter(p => !/[\u4E00-\u9FFF]/.test(p));
            return enParts.length ? enParts.join(' · ') : raw;
        }
        return raw;
    };
    const cardDesc = (c) => L(c.desc, c.descEn);
    const cardWhen = (c) => L(c.when, c.whenEn);
    const cardSteps = (c) => (window.SafeI18n && window.SafeI18n.isEn()) ? c.stepsEn : c.steps;

    const checkSfxEnabled = () => {
        if (typeof window.canPlaySfx === 'function') return window.canPlaySfx();
        const saved = typeof SafeStorage !== 'undefined' ? SafeStorage.getText('safeSpaceSfxOn', '') : '';
        return saved === '' ? true : (saved === 'true');
    };

    const timers = window.createScopedTimerPool();
    const schedule = (fn, ms) => timers.after(fn, ms);
    let tippInterval = null;

    const playSound = (type) => {
        if (!checkSfxEnabled()) return;
        const audioCtx = typeof window.getSafeAudioContext === 'function' ? window.getSafeAudioContext() : null;
        if (!audioCtx) return;
        const now = audioCtx.currentTime;

        if (type === 'ratchet') {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(55, now + 0.03);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.03);
            osc.connect(gain); gain.connect(audioCtx.destination);
            osc.start(now); osc.stop(now + 0.04);
            window.triggerHaptic?.(5);
        } else if (type === 'swish') {
            const noiseBuffer = typeof window.getSharedNoiseBuffer === 'function' ? window.getSharedNoiseBuffer(2.0) : null;
            if (!noiseBuffer) return;
            const source = audioCtx.createBufferSource();
            source.buffer = noiseBuffer;
            const filter = audioCtx.createBiquadFilter();
            const gain = audioCtx.createGain();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(420, now);
            filter.frequency.linearRampToValueAtTime(1250, now + 0.12);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
            source.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
            source.start(now); source.stop(now + 0.3);
        } else if (type === 'rip') {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(72, now);
            osc.frequency.linearRampToValueAtTime(30, now + 0.09);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.09);
            osc.connect(gain); gain.connect(audioCtx.destination);
            osc.start(now); osc.stop(now + 0.1);
        } else if (type === 'chime') {
            window.SafeAudio?.chord([523.25, 659.25, 783.99], { type: 'sine', dur: 0.36, vol: 0.075, stagger: 0.06 });
        }
    };

    let state = {
        view: 'DRAW', // DRAW | BINDER
        phase: 'SELECT', // SELECT | CAROUSEL | RIP | REVEAL | SUMMARY
        type: 'mindfulness',
        suds: 4,
        cards: [],
        binderFilter: 'all', // all | saved | mindfulness | interpersonal | emotion | distress
        detailCardId: null
    };

    const getRecommendedType = (suds) => {
        if (suds >= 7) return 'distress';
        if (suds >= 4) return 'emotion';
        return 'mindfulness';
    };

    const getSudsGuidance = (suds) => {
        if (suds >= 7) {
            return {
                color: '#A94735',
                rec: 'distress',
                text: L('高強度情緒（7-10）：建議先用「痛苦耐受」危機生存技能（STOP / TIPP / 自我安撫）幫助身心降溫。',
                    'High distress (7-10): Start with Distress Tolerance crisis skills (STOP / TIPP / Self-Soothe) to calm body chemistry first.')
            };
        }
        if (suds >= 4) {
            return {
                color: '#8F6A22',
                rec: 'emotion',
                text: L('中度情緒起伏（4-6）：適合練習「情緒調節（檢查事實／相反動作）」或「正念覺察」穩住方向。',
                    'Moderate distress (4-6): Emotion Regulation (Check the Facts / Opposite Action) or Mindfulness fits well here.')
            };
        }
        return {
            color: '#4E6E44',
            rec: 'mindfulness',
            text: L('平穩區間（0-3）：適合日常滋養「正念覺察（明智之心）」或演練「人際效能（DEAR MAN / GIVE / FAST）」。',
                'Steady zone (0-3): Great time to nurture Mindfulness (Wise Mind) or rehearse Interpersonal Effectiveness (DEAR MAN / GIVE / FAST).')
        };
    };

    const totalPracticed = () => Object.values(binder.practiced || {}).reduce((s, n) => s + (Number(n) || 0), 0);

    const exportCopingCardPNG = (card) => {
        if (!window.SafeCanvasExport) return;
        const meta = getMeta(card.type, true);
        const w = 900, h = 1280;
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d');
        const steps = cardSteps(card);

        window.SafeCanvasExport.drawFramedCard(ctx, w, h, {
            bg: '#FCFAF7',
            borderColor: meta.color,
            kicker: `SAFE SPACE · DBT ${meta.title.toUpperCase()}`,
            footer: L('平安空間 · DBT 自我照顧隨身應對卡', 'Safe Space · DBT Pocket Coping Card'),
            doughTheme: 'dbt'
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = meta.color;
        ctx.font = '900 38px "Zen Maru Gothic", sans-serif';
        const titleLines = window.SafeCanvasExport.wrapLines(ctx, cardTitle(card), w - 220).slice(0, 2);
        let y = 212;
        titleLines.forEach((ln) => { ctx.fillText(ln, w / 2, y); y += 46; });

        ctx.fillStyle = '#756E6A';
        ctx.font = '700 22px "Zen Maru Gothic", sans-serif';
        ctx.fillText(cardSub(card), w / 2, y + 6, w - 180);
        y += 32;

        ctx.strokeStyle = 'rgba(92, 85, 82, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(w - 140, y); ctx.stroke();
        y += 46;

        ctx.fillStyle = '#524B48';
        ctx.font = '700 25px "Zen Maru Gothic", sans-serif';
        const descLines = window.SafeCanvasExport.wrapLines(ctx, cardDesc(card), w - 170).slice(0, 4);
        descLines.forEach(ln => { ctx.fillText(ln, w / 2, y); y += 38; });

        // Dynamic Steps section
        y += 22;
        const ws = binder.worksheets && binder.worksheets[card.id];
        const boxH = Math.max(320, Math.min(540, h - y - (ws && ws.summary ? 170 : 105)));
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.strokeStyle = 'rgba(92, 85, 82, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(96, y - 30, w - 192, boxH, 22); ctx.fill(); ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = meta.color;
        ctx.font = '900 22px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('DBT 練習步驟：', 'DBT Practice Steps:'), 132, y + 6);
        let sy = y + 46;
        const maxSy = y - 30 + boxH - 18;

        ctx.fillStyle = '#524B48';
        ctx.font = '600 21px "Zen Maru Gothic", sans-serif';
        steps.forEach((st, idx) => {
            const ls = window.SafeCanvasExport.wrapLines(ctx, `${idx + 1}. ${st}`, w - 264);
            ls.forEach(l => {
                if (sy <= maxSy) { ctx.fillText(l, 132, sy); sy += 32; }
            });
            sy += 8;
        });

        if (ws && ws.summary) {
            const wy = y - 30 + boxH + 34;
            ctx.fillStyle = '#4E6B46';
            ctx.font = '800 19px "Zen Maru Gothic", sans-serif';
            ctx.fillText(L('我的練習筆記：', 'My Saved Reflection:'), 108, wy);
            ctx.fillStyle = '#524B48';
            ctx.font = '600 18px "Zen Maru Gothic", sans-serif';
            window.SafeCanvasExport.wrapLines(ctx, ws.summary, w - 216).slice(0, 2).forEach((ln, idx) => {
                ctx.fillText(ln, 108, wy + 28 + idx * 25);
            });
        }

        window.SafeCanvasExport.savePNG(cv.toDataURL('image/png'), `safe-space-dbt-${card.id}.png`, { title: cardTitle(card) });
    };

    const render = () => {
        clearInterval(tippInterval);
        tippInterval = null;
        container.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'dbt-wrapper';

        // Persistent Top Mode Bar
        wrapper.innerHTML = `
            <div class="dbt-topbar">
                <div class="dbt-mode-tabs">
                    <button class="dbt-mode-tab ${state.view === 'DRAW' ? 'active' : ''}" id="dbt-tab-draw">${ico('sparkles', 12)}<span>${L('抽卡練習', 'Draw Pack')}</span></button>
                    <button class="dbt-mode-tab ${state.view === 'BINDER' ? 'active' : ''}" id="dbt-tab-binder">${ico('book', 12)}<span>${L(`${DBT_CARDS.length} 張技能手冊`, `${DBT_CARDS.length}-Card Binder`)}</span></button>
                </div>
                <div class="dbt-stat-chip" id="dbt-stat-chip">${L(`已練習 ${totalPracticed()} 次`, `Practiced ${totalPracticed()}x`)}</div>
            </div>
            <div class="dbt-stage ${state.view === 'DRAW' && (state.phase === 'CAROUSEL' || state.phase === 'RIP' || state.phase === 'REVEAL') ? 'center' : ''}" id="dbt-stage"></div>
            <div id="dbt-modal-host"></div>
        `;
        container.appendChild(wrapper);

        wrapper.querySelector('#dbt-tab-draw').onclick = () => {
            state.view = 'DRAW';
            state.phase = 'SELECT';
            render();
        };
        wrapper.querySelector('#dbt-tab-binder').onclick = () => {
            state.view = 'BINDER';
            render();
        };

        const stageEl = wrapper.querySelector('#dbt-stage');
        if (state.view === 'BINDER') {
            renderBinder(stageEl, wrapper);
        } else if (state.phase === 'SELECT') {
            renderSelect(stageEl);
        } else if (state.phase === 'CAROUSEL') {
            renderCarousel(stageEl);
        } else if (state.phase === 'RIP') {
            renderRip(stageEl);
        } else if (state.phase === 'REVEAL') {
            renderReveal(stageEl, wrapper);
        } else {
            renderSummary(stageEl, wrapper);
        }

        if (state.detailCardId) {
            const c = DBT_CARDS.find(x => x.id === state.detailCardId);
            if (c) openDetailModal(c, wrapper);
        }
        updateBackLogic();
    };

    const updateBackLogic = () => {
        window.currentFeatureBack = () => {
            if (state.detailCardId) {
                state.detailCardId = null;
                clearInterval(tippInterval);
                container.querySelector('#dbt-modal-host').innerHTML = '';
                return true;
            }
            if (state.view === 'BINDER') {
                state.view = 'DRAW';
                render();
                return true;
            }
            if (state.phase === 'SELECT') return false;
            if (state.phase === 'SUMMARY') state.phase = 'SELECT';
            else if (state.phase === 'REVEAL') state.phase = 'RIP';
            else if (state.phase === 'RIP') state.phase = 'CAROUSEL';
            else if (state.phase === 'CAROUSEL') state.phase = 'SELECT';
            render();
            return true;
        };
    };

    // --- Stage 1: SUDS Triage + 4 Module Dough Cards ---
    const renderSelect = (stage) => {
        const g = getSudsGuidance(state.suds);
        const types = ['mindfulness', 'interpersonal', 'emotion', 'distress'];
        stage.innerHTML = `
            <div class="dbt-suds-card">
                <div class="dbt-suds-head">
                    <span>${L('此刻的情緒強度（SUDS 0–10）', 'Current Distress Intensity (SUDS 0–10)')}</span>
                    <span class="dbt-suds-val" id="dbt-suds-val" style="background:${g.color};">${state.suds} / 10</span>
                </div>
                <input type="range" min="0" max="10" step="1" value="${state.suds}" class="dbt-suds-slider" id="dbt-suds-slider" aria-label="${L('此刻的情緒強度（SUDS 0 到 10）', 'Current Distress Intensity (SUDS 0 to 10)')}">
                <div class="dbt-suds-rec" id="dbt-suds-rec">${g.text}</div>
            </div>

            <div class="dbt-dough-grid" id="dbt-mod-grid">
                ${types.map(t => {
                    const m = getMeta(t);
                    const cnt = DBT_CARDS.filter(c => c.type === t).length;
                    const isRec = g.rec === t;
                    return `
                        <div class="dbt-dough-btn ${isRec ? 'recommended' : ''}" data-mod="${t}" role="button" tabindex="0" aria-label="${escapeHTML(m.title)}" style="--mod-col:${m.color};">
                            ${isRec ? `<span class="dbt-rec-badge">${L('適合此刻', 'Suggested')}</span>` : ''}
                            <div class="dbt-dough-svg">${m.icon}</div>
                            <div class="dbt-dough-label" style="color:var(--dbt-mod-${t}, ${m.color});">${m.title}</div>
                            <div class="dbt-dough-sub">${m.sub}</div>
                            <span class="dbt-dough-count">${L(`${cnt} 張技能卡`, `${cnt} Skill Cards`)}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        const slider = stage.querySelector('#dbt-suds-slider');
        slider.oninput = (e) => {
            state.suds = Number(e.target.value);
            const ng = getSudsGuidance(state.suds);
            const vEl = stage.querySelector('#dbt-suds-val');
            vEl.textContent = `${state.suds} / 10`;
            vEl.style.background = ng.color;
            stage.querySelector('#dbt-suds-rec').textContent = ng.text;
            stage.querySelectorAll('.dbt-dough-btn').forEach(btn => {
                const isR = btn.dataset.mod === ng.rec;
                btn.classList.toggle('recommended', isR);
                const oldB = btn.querySelector('.dbt-rec-badge');
                if (isR && !oldB) {
                    const sp = document.createElement('span');
                    sp.className = 'dbt-rec-badge';
                    sp.textContent = L('適合此刻', 'Suggested');
                    btn.appendChild(sp);
                } else if (!isR && oldB) {
                    oldB.remove();
                }
            });
        };

        stage.querySelectorAll('.dbt-dough-btn').forEach(btn => {
            const pick = () => {
                state.type = btn.dataset.mod;
                state.phase = 'CAROUSEL';
                playSound('ratchet');
                render();
            };
            btn.onclick = pick;
            btn.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); }
            });
        });
    };

    // --- Stage 2: 3D Foil Pack Carousel ---
    const renderCarousel = (stage) => {
        const meta = getMeta(state.type);
        const tz = Math.min(212, Math.max(152, Math.round((window.innerWidth || 380) * 0.45)));
        stage.innerHTML = `
            <div class="dbt-carousel-wrap" id="dbt-c-stage">
                <div class="dbt-pack-carousel" id="dbt-c-pack">
                    ${Array(8).fill(0).map((_, i) => `
                        <div class="dbt-pack-3d-item dbt-pack-visual" style="transform: rotateY(${i * 45}deg) translateZ(${tz}px);">
                            <div class="dbt-pack-crimp-top"></div>
                            <div class="dbt-pack-sticker">
                                <div style="width:60px;height:60px;">${meta.icon}</div>
                                <div style="font-weight:900;margin-top:5px;color:${meta.color};font-size:0.86rem;">${meta.title}</div>
                                <div style="font-size:0.6rem;color:var(--dbt-sub);margin-top:2px;">DBT EDITION · #0${i + 1}</div>
                            </div>
                            <div class="dbt-pack-crimp-bottom"></div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="dbt-carousel-hint">${ico('sparkles', 13)}<span>${L('左右滑動旋轉卡包 · 輕點任一包拆封', 'Swipe left/right to spin · Tap any pack to open')}</span></div>
        `;

        const cStage = stage.querySelector('#dbt-c-stage');
        const pack = stage.querySelector('#dbt-c-pack');
        let startX = 0, lastX = 0, currentRot = 0, isDragging = false, didDrag = false, lastIdx = 0, activePid = null;
        const update = () => { pack.style.transform = `rotateY(${currentRot}deg)`; };

        cStage.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            isDragging = true; didDrag = false; activePid = e.pointerId;
            startX = lastX = e.clientX;
            cStage.setPointerCapture?.(e.pointerId);
            window.resumeAudioContext?.();
        });
        cStage.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const diff = e.clientX - lastX;
            if (Math.abs(e.clientX - startX) > 6) didDrag = true;
            currentRot += diff * 0.5;
            lastX = e.clientX;
            update();
            const idx = Math.round(currentRot / 45);
            if (idx !== lastIdx) { playSound('ratchet'); lastIdx = idx; }
        });
        const end = (e) => {
            if (!isDragging) return;
            isDragging = false;
            if (activePid !== null) window.SafeUI?.safeReleasePointer(cStage, activePid);
            activePid = null;
            currentRot = Math.round(currentRot / 45) * 45;
            update();
            if (!didDrag && (!e || e.type !== 'pointercancel')) {
                window.triggerHaptic?.(25);
                state.phase = 'RIP';
                render();
            }
        };
        cStage.addEventListener('pointerup', end);
        cStage.addEventListener('pointercancel', end);
    };

    // --- Stage 3: Tactile Rip-Open Pack ---
    const renderRip = (stage) => {
        const meta = getMeta(state.type);
        stage.innerHTML = `
            <div class="dbt-rip-container" id="dbt-rip-3d">
                <div class="dbt-rip-touch" id="dbt-rip-touch"></div>
                <div class="dbt-rip-hint" id="dbt-rip-hint">${ico('arrowRight', 13)}<span>${L('向右撕開鋁箔封口', 'Swipe right to tear open')}</span>${ico('arrowRight', 13)}</div>
                <div class="dbt-rip-moving" id="dbt-rip-vis"><div class="dbt-pack-crimp-top"></div></div>
                <div class="dbt-pack-visual" id="dbt-pack-body" style="width:100%;height:100%;position:absolute;transition:transform 0.1s ease-out;">
                    <div class="dbt-pack-crimp-top"></div>
                    <div class="dbt-pack-sticker">
                        <div style="width:88px;height:88px;">${meta.icon}</div>
                        <div style="font-weight:900;color:${meta.color};margin-top:8px;font-size:1.12rem;">${meta.title}</div>
                        <div style="font-size:0.68rem;color:var(--dbt-sub);margin-top:3px;">${meta.sub}</div>
                    </div>
                    <div class="dbt-pack-crimp-bottom"></div>
                    <div class="dbt-rip-trace" id="dbt-rip-trace"></div>
                </div>
            </div>
            <button class="dbt-btn" id="dbt-quick-open" style="margin-top:14px;">${ico('sparkles', 13)}<span>${L('輕點直接拆開', 'Quick Open Pack')}</span></button>
        `;

        const container3d = stage.querySelector('#dbt-rip-3d');
        const packBody = stage.querySelector('#dbt-pack-body');
        const touchArea = stage.querySelector('#dbt-rip-touch');
        const visStrip = stage.querySelector('#dbt-rip-vis');
        const trace = stage.querySelector('#dbt-rip-trace');
        const hint = stage.querySelector('#dbt-rip-hint');

        let startX = 0, isDragging = false, didDrag = false, activePid = null, ripped = false;
        const packWidth = 222;

        const finishRip = () => {
            if (ripped) return;
            ripped = true;
            window.triggerHaptic?.(40);
            playSound('chime');
            visStrip.style.transition = '0.4s ease-out';
            visStrip.style.opacity = '1';
            visStrip.style.transform = `translateX(${packWidth + 60}px) rotate(18deg)`;
            window.SafeFX?.burst(container3d, { count: 18, shape: ['star', 'petal'], colors: [meta.color, '#F4DC9A', '#7A9F6E'], speed: 4.5 });

            schedule(() => {
                packBody.style.transition = '0.45s cubic-bezier(0.6, -0.28, 0.735, 0.045)';
                packBody.style.transform = 'scale(1.08) rotate(4deg)';
                packBody.style.opacity = '0';
                const pool = DBT_CARDS.filter(c => c.type === state.type);
                const temp = [...pool];
                const picks = [];
                for (let i = 0; i < 3 && temp.length; i++) {
                    const idx = Math.floor(Math.random() * temp.length);
                    picks.push(temp[idx]);
                    temp.splice(idx, 1);
                }
                schedule(() => { state.cards = picks; state.phase = 'REVEAL'; render(); }, 380);
            }, 160);
        };

        stage.querySelector('#dbt-quick-open').onclick = finishRip;

        touchArea.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            isDragging = true; didDrag = false; activePid = e.pointerId;
            startX = e.clientX;
            visStrip.style.transition = 'none';
            touchArea.setPointerCapture?.(e.pointerId);
            window.resumeAudioContext?.();
        });
        touchArea.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const delta = Math.max(0, e.clientX - startX);
            if (delta > 6) didDrag = true;
            const prog = Math.min(delta / (packWidth * 0.85), 1);
            if (prog > 0.08) { visStrip.style.opacity = '1'; hint.style.opacity = '0'; }
            visStrip.style.transform = `translateX(${delta}px) rotate(${delta * 0.05}deg)`;
            trace.style.width = `${delta + 10}px`;
            trace.style.opacity = String(prog * 0.8);
            if (prog > 0 && prog < 0.9 && Math.floor(delta) % 18 < 2) playSound('rip');
            if (prog >= 1) { isDragging = false; finishRip(); }
        });
        const end = (e) => {
            if (!isDragging) return;
            isDragging = false;
            if (activePid !== null) window.SafeUI?.safeReleasePointer(touchArea, activePid);
            activePid = null;
            if (didDrag && (e.clientX - startX) < packWidth * 0.85) {
                visStrip.style.transition = '0.28s';
                visStrip.style.transform = 'translateX(0)';
                visStrip.style.opacity = '0';
                trace.style.width = '0';
                hint.style.opacity = '0.72';
            }
        };
        touchArea.addEventListener('pointerup', end);
        touchArea.addEventListener('pointercancel', end);
    };

    // --- Stage 4: 3-Card Reveal + Warm Affirmation ---
    const renderReveal = (stage, wrapper) => {
        const meta = getMeta(state.type);
        let idx = 0;
        let step = 'FLIP';

        stage.innerHTML = `
            <div class="dbt-card-stack" id="dbt-stack"></div>
            <div style="margin-top:16px;font-size:0.82rem;font-weight:800;color:var(--dbt-sub);" id="dbt-rev-hint">${L('點擊卡片翻開第 1 張技能', 'Tap the card to reveal Skill #1')}</div>
        `;
        const stack = stage.querySelector('#dbt-stack');
        state.cards.forEach((c, i) => {
            const el = document.createElement('div');
            el.className = 'dbt-card-item';
            el.style.zIndex = String(10 - i);
            el.style.setProperty('--mod-col', meta.color);
            el.id = `dbt-card-${i}`;
            el.innerHTML = `
                <div class="dbt-card-face dbt-card-front" id="dbt-front-${i}">
                    <div class="dbt-card-inner-frame"></div>
                    <div class="dbt-shine-inner"></div>
                    <div style="width:74px;height:74px;margin-top:4px;margin-bottom:8px;position:relative;z-index:2;">${meta.icon}</div>
                    <div style="font-size:1.18rem;font-weight:900;color:${meta.color};position:relative;z-index:2;">${cardTitle(c)}</div>
                    <div style="font-size:0.74rem;color:var(--dbt-sub);border-bottom:1px solid var(--dbt-border);padding-bottom:6px;margin-bottom:10px;width:84%;position:relative;z-index:2;">${cardSub(c)}</div>
                    <p style="font-size:0.86rem;line-height:1.65;color:var(--dbt-ink);margin:0;text-align:left;position:relative;z-index:2;">${cardDesc(c)}</p>
                    ${c.widget ? `<span class="dbt-badge-tag" style="margin-top:auto;color:${meta.color};border:1px solid ${meta.color};background:transparent;position:relative;z-index:2;">${ico('sparkles', 11)} ${L('附帶互動練習工具', 'Includes Interactive Practice')}</span>` : ''}
                </div>
                <div class="dbt-card-face dbt-card-back" style="--card-theme-bg:${meta.bg};">
                    <div style="width:94px;height:94px;opacity:0.78;">${meta.icon}</div>
                    <div style="font-size:0.74rem;font-weight:900;color:${meta.color};margin-top:8px;letter-spacing:1.2px;">DBT · ${meta.title}</div>
                </div>
            `;
            stack.appendChild(el);
        });

        const showAffirmation = () => {
            const rawName = (typeof userNickname !== 'undefined' && userNickname && userNickname.trim() !== '') ? userNickname.trim() : '';
            const name = typeof escapeHTML === 'function' ? escapeHTML(rawName) : rawName;
            const ov = document.createElement('div');
            ov.className = 'dbt-affirmation';
            ov.innerHTML = `
                <div class="dbt-affirm-inner">
                    <div style="width:80px;height:80px;margin-bottom:10px;filter:drop-shadow(0 6px 14px rgba(212,163,115,0.35));">${meta.icon}</div>
                    <div class="dbt-affirm-text">
                        ${L(
                            `<span class="dbt-affirm-name">${name}</span> 謝謝你願意為自己打開卡包，<br>無論此刻你做與不做任何事情，<br>光是你想讓自己變好的心，<br>就讓人十分佩服 <span class="dbt-affirm-heart">${ico('heartFilled', 17)}</span><br><br>有時候停在原地也很棒，<br>不用急著變好也很棒，<br>如果什麼都不想做，就讓自己躺平吧！`,
                            `<span class="dbt-affirm-name">${name ? name + ', ' : ''}</span>Thank you for opening this pack for yourself.<br>Whether you do something or nothing at all right now,<br>simply wanting to care for yourself<br>is truly admirable <span class="dbt-affirm-heart">${ico('heartFilled', 17)}</span><br><br>Staying right where you are is wonderful too.<br>There is no rush to get better.<br>And if you don't feel like doing anything, let yourself rest completely!`
                        )}
                        <div class="dbt-affirm-kao">(❁´◡\`❁)</div>
                    </div>
                    <div class="dbt-affirm-close">${L('點擊任意處繼續', 'Tap anywhere to continue')}</div>
                </div>
            `;
            // Restore 46 shimmering golden dust particles (bokeh sparkles floating across the overlay)
            for (let k = 0; k < 46; k++) {
                const p = document.createElement('div');
                p.className = 'floating-particle';
                const size = 4 + Math.random() * 8;
                p.style.width = `${size.toFixed(1)}px`;
                p.style.height = `${size.toFixed(1)}px`;
                p.style.left = `${(Math.random() * 96 + 2).toFixed(1)}%`;
                p.style.top = `${(Math.random() * 94 + 3).toFixed(1)}%`;
                p.style.setProperty('--dur', `${(1.8 + Math.random() * 2.8).toFixed(2)}s`);
                p.style.setProperty('--drift', `${(4.5 + Math.random() * 5.5).toFixed(2)}s`);
                p.style.setProperty('--delay', `${(Math.random() * 2.2).toFixed(2)}s`);
                p.style.setProperty('--dx', `${((Math.random() - 0.5) * 28).toFixed(1)}px`);
                p.style.setProperty('--dy', `${(-(14 + Math.random() * 34)).toFixed(1)}px`);
                ov.appendChild(p);
            }
            wrapper.appendChild(ov);
            schedule(() => {
                ov.classList.add('active');
                window.triggerHaptic?.([10, 45, 10]);
            }, 60);
            ov.onclick = () => {
                ov.style.pointerEvents = 'none';
                ov.classList.remove('active');
                state.phase = 'SUMMARY';
                const st = wrapper.querySelector('#dbt-stage');
                if (st) { st.classList.remove('center'); renderSummary(st, wrapper); }
                schedule(() => ov.remove(), 650);
            };
        };

        stage.onclick = () => {
            if (idx >= state.cards.length) return;
            const card = stack.querySelector(`#dbt-card-${idx}`);
            const shine = stack.querySelector(`#dbt-front-${idx} .dbt-shine-inner`);
            const hint = stage.querySelector('#dbt-rev-hint');

            if (step === 'FLIP') {
                card.classList.add('flipped');
                playSound('swish');
                window.triggerHaptic?.(20);
                schedule(() => shine?.classList.add('active'), 160);
                hint.textContent = idx < state.cards.length - 1
                    ? L('再次點擊翻看下一張', 'Tap again for the next card')
                    : L('再次點擊完成抽卡並進入互動練習', 'Tap again to enter interactive practice');
                step = 'NEXT';
            } else {
                card.classList.add('discarded');
                idx++;
                step = 'FLIP';
                if (idx >= state.cards.length) {
                    schedule(showAffirmation, 450);
                } else {
                    hint.textContent = L(`點擊翻開第 ${idx + 1} 張技能`, `Tap to reveal Skill #${idx + 1}`);
                }
            }
        };
    };

    // --- Stage 5: Summary Deck ---
    const renderSummary = (stage, wrapper) => {
        const meta = getMeta(state.type);
        stage.innerHTML = `
            <div style="text-align:center;margin-bottom:4px;">
                <div style="font-size:1.05rem;font-weight:900;color:${meta.color};">${L('本次抽出的 DBT 技能卡', 'Your Drawn DBT Skills')}</div>
                <div style="font-size:0.74rem;color:var(--dbt-sub);margin-top:2px;">${L('點擊任一張卡可展開步驟、互動練習或下載隨身應對卡 PNG', 'Tap any card for steps, interactive practice, or Pocket Coping Card PNG')}</div>
            </div>
            <div class="dbt-summary-grid">
                ${state.cards.map(c => {
                    const isSaved = (binder.bookmarks || []).includes(c.id);
                    return `
                        <div class="dbt-mini-card" data-open-id="${c.id}" role="button" tabindex="0" aria-label="${escapeHTML(cardTitle(c))}" style="--mod-col:var(--dbt-mod-${c.type}, ${meta.color});">
                            <div style="width:46px;height:46px;">${meta.icon}</div>
                            <div style="font-size:0.82rem;font-weight:900;color:var(--dbt-mod-${c.type}, ${meta.color});line-height:1.25;">${cardTitle(c)}</div>
                            <div style="font-size:0.68rem;color:var(--dbt-sub);line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">${cardDesc(c)}</div>
                            <div style="margin-top:auto;display:flex;gap:3px;flex-wrap:wrap;justify-content:center;">
                                ${c.widget ? `<span class="dbt-badge-tag" style="color:var(--dbt-mod-${c.type}, ${meta.color});">${L('互動練習', 'Practice')}</span>` : ''}
                                ${isSaved ? `<span class="dbt-badge-tag">${ico('starFilled', 10)}</span>` : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                <button class="dbt-btn primary" id="dbt-draw-again">${ico('refresh', 13)}<span>${L('再抽一包', 'Draw Another Pack')}</span></button>
                <button class="dbt-btn" id="dbt-go-binder">${ico('book', 13)}<span>${L(`瀏覽全部 ${DBT_CARDS.length} 張手冊`, `Open ${DBT_CARDS.length}-Card Binder`)}</span></button>
            </div>
        `;

        stage.querySelectorAll('[data-open-id]').forEach(el => {
            const open = () => {
                const c = DBT_CARDS.find(x => x.id === Number(el.dataset.openId));
                if (c) openDetailModal(c, wrapper);
            };
            el.onclick = open;
            el.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); }
            });
        });
        stage.querySelector('#dbt-draw-again').onclick = () => { state.phase = 'SELECT'; render(); };
        stage.querySelector('#dbt-go-binder').onclick = () => { state.view = 'BINDER'; render(); };
    };

    // --- Mode 2: Full DBT Clinical Skill Binder ---
    const renderBinder = (stage, wrapper) => {
        const filters = [
            { id: 'all', label: L(`全部 ${DBT_CARDS.length}`, `All ${DBT_CARDS.length}`) },
            { id: 'saved', label: `${L('已收藏', 'Saved')} (${(binder.bookmarks || []).length})` },
            { id: 'mindfulness', label: L('正念', 'Mindfulness') },
            { id: 'interpersonal', label: L('人際', 'Interpersonal') },
            { id: 'emotion', label: L('情緒調節', 'Emotion') },
            { id: 'distress', label: L('痛苦耐受', 'Distress') }
        ];

        const filtered = DBT_CARDS.filter(c => {
            if (state.binderFilter === 'all') return true;
            if (state.binderFilter === 'saved') return (binder.bookmarks || []).includes(c.id);
            return c.type === state.binderFilter;
        });

        stage.innerHTML = `
            <div class="dbt-filter-row">
                ${filters.map(f => `<button class="dbt-pill ${state.binderFilter === f.id ? 'active' : ''}" data-bf="${f.id}">${f.label}</button>`).join('')}
            </div>
            <div class="dbt-binder-grid">
                ${filtered.length ? filtered.map(c => {
                    const m = getMeta(c.type);
                    const pCnt = (binder.practiced && binder.practiced[c.id]) || 0;
                    const saved = (binder.bookmarks || []).includes(c.id);
                    return `
                        <div class="dbt-binder-card" data-open-id="${c.id}" role="button" tabindex="0" aria-label="${escapeHTML(cardTitle(c))}" style="--mod-col:var(--dbt-mod-${c.type}, ${m.color});">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                                <span style="font-size:0.84rem;font-weight:900;color:var(--dbt-mod-${c.type}, ${m.color});">${cardTitle(c)}</span>
                                ${saved ? `<span style="color:#D4A373;">${ico('starFilled', 13)}</span>` : ''}
                            </div>
                            <div style="font-size:0.68rem;color:var(--dbt-sub);">${escapeHTML(cardSub(c))}</div>
                            <div style="font-size:0.72rem;color:var(--dbt-ink);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${cardDesc(c)}</div>
                            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:auto;padding-top:3px;">
                                <span class="dbt-badge-tag">${m.title}</span>
                                ${c.widget ? `<span class="dbt-badge-tag" style="color:var(--dbt-mod-${c.type}, ${m.color});">${L('附互動練習', 'Interactive')}</span>` : ''}
                                ${pCnt > 0 ? `<span class="dbt-badge-tag" style="color:var(--dbt-accent);">${L(`練習 ${pCnt} 次`, `${pCnt}x`)}</span>` : ''}
                            </div>
                        </div>
                    `;
                }).join('') : `<div style="grid-column:span 2;text-align:center;padding:42px 16px;color:var(--dbt-sub);font-size:0.84rem;">${L('尚未收藏任何技能卡，點擊任一張卡右下角的收藏鍵就會出現在這裡。', 'No bookmarked skills yet. Open any card and tap Save to add it here.')}</div>`}
            </div>
        `;

        stage.querySelectorAll('[data-bf]').forEach(btn => {
            btn.onclick = () => { state.binderFilter = btn.dataset.bf; renderBinder(stage, wrapper); };
        });
        stage.querySelectorAll('[data-open-id]').forEach(el => {
            const open = () => {
                const c = DBT_CARDS.find(x => x.id === Number(el.dataset.openId));
                if (c) openDetailModal(c, wrapper);
            };
            el.onclick = open;
            el.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); }
            });
        });
    };

    // --- Authentic Interactive DBT Skill Practice Widgets ---
    const buildWidgetHTML = (card) => {
        if (card.widget === 'stop') {
            const items = [
                { k: 'S', zh: '停下（Stop）：暫停身體動作一秒，不立刻衝動回應。', en: 'Stop: Freeze for a moment—do not react impulsively.' },
                { k: 'T', zh: '後退（Take a step back）：退一步，做一次緩慢深呼吸。', en: 'Take a step back: Pause, step back, take a slow breath.' },
                { k: 'O', zh: '觀察（Observe）：看見客觀事實、內在想法與身體感受。', en: 'Observe: Notice objective facts, thoughts, and feelings.' },
                { k: 'P', zh: '明智前進（Proceed mindfully）：帶著目標選擇不會讓事情變糟的一步。', en: 'Proceed mindfully: Choose a step that aligns with Wise Mind.' }
            ];
            return `
                <div class="dbt-widget-box" id="dbt-w-stop">
                    <div class="dbt-sec-title">${ico('shield', 13)}<span>${L('STOP 互動演練清單（依序點擊打勾）', 'Interactive STOP Checklist (Tap each step)')}</span></div>
                    ${items.map((it, i) => `
                        <div class="dbt-step-item" data-stop-idx="${i}" role="checkbox" tabindex="0" aria-checked="false">
                            <div class="dbt-step-check">${it.k}</div>
                            <div>${L(it.zh, it.en)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        if (card.widget === 'tipp') {
            const isExerciseCard = card.id === 31;
            return `
                <div class="dbt-widget-box" id="dbt-w-tipp">
                    <div class="dbt-sec-title">${ico('clock', 13)}<span>${isExerciseCard ? L('TIPP 30 秒節奏呼吸與肌肉放鬆計時器', 'TIPP 30-Second Paced Breathing & Muscle Release') : L('TIPP 30 秒溫度降速計時器', 'TIPP 30-Second Temperature Reset Timer')}</span></div>
                    <div class="dbt-timer-display" id="dbt-tipp-sec">30s</div>
                    <div style="font-size:0.74rem;color:var(--dbt-sub);text-align:center;" id="dbt-tipp-cue">${isExerciseCard ? L('短暫活動後，跟著計時器做「吸氣 4 秒 · 吐氣 6 秒」，吐氣時同步放軟肩膀與下巴', 'After brief movement, breathe 4s in · 6s out and drop your shoulders & jaw on each exhale.') : L('以微涼水或冷敷袋輕敷眼眶周圍 30 秒，啟動潛水反射幫助心跳緩降（若有心律不整或低血壓請改用涼水洗手）', 'Hold a cool cloth near your eyes/cheeks for 30s to engage the dive reflex (skip icy plunges if you have heart/BP conditions).')}</div>
                    <div style="display:flex;justify-content:center;gap:8px;">
                        <button class="dbt-btn primary" id="dbt-tipp-start">${L('開始 30 秒計時', 'Start 30s Timer')}</button>
                        <button class="dbt-btn" id="dbt-tipp-reset">${L('重設', 'Reset')}</button>
                    </div>
                </div>
            `;
        }
        if (card.widget === 'proscons') {
            const saved = (binder.worksheets && binder.worksheets[card.id] && binder.worksheets[card.id].fields) || {};
            return `
                <div class="dbt-widget-box" id="dbt-w-pc">
                    <div class="dbt-sec-title">${ico('scale', 13)}<span>${L('DBT 四象限利弊分析工作表（自動存入本機）', 'DBT 2×2 Pros & Cons Matrix (Auto-saved)')}</span></div>
                    <div class="dbt-pc-grid">
                        <div class="dbt-pc-cell">
                            <span style="font-size:0.67rem;font-weight:800;color:var(--dbt-sub);">${L('順從衝動：好處', 'Act on Urge: Pros')}</span>
                            <input class="dbt-mini-input" data-ws="pc1" value="${escapeHTML(saved.pc1 || '')}" placeholder="${L('例如：當下好像舒爽一下', 'e.g., Brief relief...')}">
                        </div>
                        <div class="dbt-pc-cell">
                            <span style="font-size:0.67rem;font-weight:800;color:#C86D58;">${L('順從衝動：代價', 'Act on Urge: Cons')}</span>
                            <input class="dbt-mini-input" data-ws="pc2" value="${escapeHTML(saved.pc2 || '')}" placeholder="${L('例如：事後後悔或傷關係', 'e.g., Regret later...')}">
                        </div>
                        <div class="dbt-pc-cell">
                            <span style="font-size:0.67rem;font-weight:800;color:var(--dbt-accent);">${L('忍住用技能：好處', 'Resist & Cope: Pros')}</span>
                            <input class="dbt-mini-input" data-ws="pc3" value="${escapeHTML(saved.pc3 || '')}" placeholder="${L('例如：明天會感謝自己', 'e.g., Proud tomorrow...')}">
                        </div>
                        <div class="dbt-pc-cell">
                            <span style="font-size:0.67rem;font-weight:800;color:var(--dbt-sub);">${L('忍住用技能：辛苦處', 'Resist & Cope: Cons')}</span>
                            <input class="dbt-mini-input" data-ws="pc4" value="${escapeHTML(saved.pc4 || '')}" placeholder="${L('例如：前 10 分鐘很難熬', 'e.g., Hard for 10 mins...')}">
                        </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:4px;">
                        <span id="dbt-ws-status" style="font-size:0.7rem;color:var(--dbt-accent);">${Object.values(saved).some(Boolean) ? L('已於本機留存草稿，也會同步至諮商回顧', 'Saved locally & ready for Therapy Prep') : ''}</span>
                        <button type="button" class="dbt-btn" id="dbt-ws-copy" style="padding:3px 9px;font-size:0.7rem;">${ico('copy', 11)}<span>${L('複製摘要', 'Copy')}</span></button>
                    </div>
                </div>
            `;
        }
        if (card.widget === 'facts') {
            const saved = (binder.worksheets && binder.worksheets[card.id] && binder.worksheets[card.id].fields) || {};
            return `
                <div class="dbt-widget-box" id="dbt-w-facts">
                    <div class="dbt-sec-title">${ico('search', 13)}<span>${L('檢查事實三步驟快速檢核（自動存入本機）', 'Check the Facts Quick Reflection (Auto-saved)')}</span></div>
                    <input class="dbt-mini-input" data-ws="f1" value="${escapeHTML(saved.f1 || '')}" placeholder="${L('1. 客觀發生的事實是什麼？（限錄影機拍得到的）', '1. Objective prompting event (camera facts only)...')}">
                    <input class="dbt-mini-input" data-ws="f2" value="${escapeHTML(saved.f2 || '')}" placeholder="${L('2. 我腦中加進去的猜測或災難化想法是什麼？', '2. Assumptions or catastrophes my mind added...')}">
                    <input class="dbt-mini-input" data-ws="f3" value="${escapeHTML(saved.f3 || '')}" placeholder="${L('3. 有沒有另一個更中性、合理的解釋？', '3. One alternative, balanced interpretation...')}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:4px;">
                        <span id="dbt-ws-status" style="font-size:0.7rem;color:var(--dbt-accent);">${Object.values(saved).some(Boolean) ? L('已於本機留存草稿，也會同步至諮商回顧', 'Saved locally & ready for Therapy Prep') : ''}</span>
                        <button type="button" class="dbt-btn" id="dbt-ws-copy" style="padding:3px 9px;font-size:0.7rem;">${ico('copy', 11)}<span>${L('複製摘要', 'Copy')}</span></button>
                    </div>
                </div>
            `;
        }
        if (card.widget === 'dearman') {
            const saved = (binder.worksheets && binder.worksheets[card.id] && binder.worksheets[card.id].fields) || {};
            const isManCard = card.id === 11;
            return `
                <div class="dbt-widget-box" id="dbt-w-dm">
                    <div class="dbt-sec-title">${ico('message', 13)}<span>${isManCard ? L('MAN 態度演練筆記（自動存檔）', 'MAN Stance Builder (Auto-saved)') : L('DEAR MAN 溝通草稿產生器（自動存檔）', 'DEAR MAN Script Builder (Auto-saved)')}</span></div>
                    ${isManCard ? `
                        <input class="dbt-mini-input" id="dbt-dm-d" data-ws="d" value="${escapeHTML(saved.d || '')}" placeholder="${L('M 保持正念（跳針重申核心目標）：我理解你的想法，不過我還是需要…', 'M (Mindful / Broken Record): I hear you, and I still need...')}">
                        <input class="dbt-mini-input" id="dbt-dm-e" data-ws="e" value="${escapeHTML(saved.e || '')}" placeholder="${L('A 展現自信（平穩語氣與眼神）：我會用平靜堅定的語速說出界線…', 'A (Appear Confident): Steady tone, calm posture, no over-apologizing...')}">
                        <input class="dbt-mini-input" id="dbt-dm-a" data-ws="a" value="${escapeHTML(saved.a || '')}" placeholder="${L('N 彈性協商（互惠退一步）：如果這週不行，我們可以改約…', 'N (Negotiate): If this week is tight, what would work for both of us?')}">
                        <input class="dbt-mini-input" id="dbt-dm-r" data-ws="r" value="${escapeHTML(saved.r || '')}" placeholder="${L('備忘（我想守住的核心底線）：…', 'Anchor note (my key boundary)...')}">
                    ` : `
                        <input class="dbt-mini-input" id="dbt-dm-d" data-ws="d" value="${escapeHTML(saved.d || '')}" placeholder="${L('D 描述事實：這週有三件臨時加進來的任務…', 'D (Describe): We added three extra tasks this week...')}">
                        <input class="dbt-mini-input" id="dbt-dm-e" data-ws="e" value="${escapeHTML(saved.e || '')}" placeholder="${L('E 表達感受：我感到有些吃不消…', 'E (Express): I feel stretched thin right now...')}">
                        <input class="dbt-mini-input" id="dbt-dm-a" data-ws="a" value="${escapeHTML(saved.a || '')}" placeholder="${L('A 清楚請求：我希望把其中一項延到下週三…', 'A (Assert): Could we move one deadline to Wednesday?')}">
                        <input class="dbt-mini-input" id="dbt-dm-r" data-ws="r" value="${escapeHTML(saved.r || '')}" placeholder="${L('R 說明好處：這樣我能把品質顧好，大家更順利。', 'R (Reinforce): That way I can deliver quality work smoothly.')}">
                    `}
                    <div id="dbt-dm-out" style="font-size:0.75rem;background:var(--dbt-surface-soft);padding:8px 10px;border-radius:10px;line-height:1.5;color:var(--dbt-ink);display:none;"></div>
                    <div style="display:flex;gap:6px;">
                        <button type="button" class="dbt-btn primary" id="dbt-dm-gen" style="flex:1;">${L('組合成溫和草稿', 'Build Script')}</button>
                        <button type="button" class="dbt-btn" id="dbt-dm-copy" style="display:none;">${L('複製', 'Copy')}</button>
                    </div>
                </div>
            `;
        }
        if (card.widget === 'soothe') {
            const senses = [
                { id: 'sight', lbl: L('視覺', 'Vision'), tip: L('看看窗外雲朵、植物葉脈、或一張讓你安心的相片 30 秒。', 'Gaze softly at clouds, a green leaf, or a calming photo for 30 seconds.') },
                { id: 'hear', lbl: L('聽覺', 'Hearing'), tip: L('聽一首輕柔純音樂、雨聲，或安靜聽周遭微風。', 'Listen to gentle instrumental music, soft rain, or calming ambient sounds.') },
                { id: 'smell', lbl: L('嗅覺', 'Smell'), tip: L('聞一聞熱茶、護手霜、咖啡香或剛洗好的衣物。', 'Breathe in warm tea, hand lotion, coffee aroma, or fresh clean linen.') },
                { id: 'taste', lbl: L('味覺', 'Taste'), tip: L('慢慢喝一口溫熱開水、花草茶，或專心含一塊小點心。', 'Sip warm herbal tea or water slowly, noticing every gentle note.') },
                { id: 'touch', lbl: L('觸覺', 'Touch'), tip: L('用溫水洗手、蓋上柔軟毛毯、或雙手輕輕抱住自己肩膀。', 'Wash your hands with warm water, wrap in a soft blanket, or hug your shoulders.') }
            ];
            return `
                <div class="dbt-widget-box" id="dbt-w-soothe">
                    <div class="dbt-sec-title">${ico('heart', 13)}<span>${L('五感自我安撫選擇器（點選一個感官）', '5-Sense Self-Soothe Picker (Choose a sense)')}</span></div>
                    <div class="dbt-sense-row">
                        ${senses.map((s, i) => `<button class="dbt-pill ${i === 0 ? 'active' : ''}" data-sense-tip="${escapeHTML(s.tip)}">${s.lbl}</button>`).join('')}
                    </div>
                    <div id="dbt-sense-out" style="font-size:0.78rem;background:var(--dbt-surface-soft);padding:9px 11px;border-radius:10px;line-height:1.5;">${senses[0].tip}</div>
                </div>
            `;
        }
        return '';
    };

    // --- Interactive Card Detail & Practice Modal ---
    const openDetailModal = (card, wrapper) => {
        clearInterval(tippInterval);
        tippInterval = null;
        state.detailCardId = card.id;
        const meta = getMeta(card.type);
        const host = wrapper.querySelector('#dbt-modal-host');
        const isSaved = (binder.bookmarks || []).includes(card.id);
        const pCnt = (binder.practiced && binder.practiced[card.id]) || 0;

        host.innerHTML = `
            <div class="dbt-lightbox" id="dbt-lb-bg">
                <div class="dbt-modal-card" style="--mod-col:var(--dbt-mod-${card.type}, ${meta.color});" id="dbt-modal-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <span class="dbt-badge-tag" style="color:var(--dbt-mod-${card.type}, ${meta.color});background:var(--dbt-bg-${card.type}, ${meta.bg});">${meta.title} · #${card.id}</span>
                        <button class="dbt-btn" id="dbt-close-modal" style="padding:4px 9px;" aria-label="${L('關閉', 'Close')}">${ico('close', 13)}</button>
                    </div>

                    <div style="display:flex;align-items:center;gap:12px;">
                        <div style="width:68px;height:68px;flex-shrink:0;">${meta.icon}</div>
                        <div>
                            <div style="font-size:1.15rem;font-weight:900;color:var(--dbt-mod-${card.type}, ${meta.color});">${cardTitle(card)}</div>
                            <div style="font-size:0.73rem;color:var(--dbt-sub);margin-top:2px;">${escapeHTML(cardSub(card))}</div>
                        </div>
                    </div>

                    <div class="dbt-sec-box">
                        <div class="dbt-sec-title">${ico('lightbulb', 13)}<span>${L('核心概念（DBT 原典）', 'Core DBT Skill')}</span></div>
                        <div>${cardDesc(card)}</div>
                    </div>

                    <div class="dbt-sec-box">
                        <div class="dbt-sec-title">${ico('compass', 13)}<span>${L('什麼時候使用', 'When to Use')}</span></div>
                        <div>${cardWhen(card)}</div>
                    </div>

                    <div class="dbt-sec-box">
                        <div class="dbt-sec-title">${ico('check', 13)}<span>${L('練習步驟', 'Step-by-Step')}</span></div>
                        <ol style="margin:4px 0 0 18px;padding:0;display:flex;flex-direction:column;gap:4px;">
                            ${cardSteps(card).map(st => `<li>${escapeHTML(st)}</li>`).join('')}
                        </ol>
                    </div>

                    ${buildWidgetHTML(card)}

                    <div class="dbt-action-bar">
                        <button class="dbt-btn" id="dbt-bm-btn">${ico(isSaved ? 'starFilled' : 'star', 13)}<span>${isSaved ? L('已收藏', 'Saved') : L('收藏技能', 'Save')}</span></button>
                        <button class="dbt-btn primary" id="dbt-log-btn">${ico('check', 13)}<span id="dbt-log-lbl">${L(`我練習了 (${pCnt})`, `Practiced (${pCnt})`)}</span></button>
                        <button class="dbt-btn" id="dbt-png-btn">${ico('download', 13)}<span>${L('存應對卡 PNG', 'Save Card PNG')}</span></button>
                    </div>
                </div>
            </div>
        `;

        let binderDirty = false;
        const close = () => {
            clearInterval(tippInterval);
            tippInterval = null;
            state.detailCardId = null;
            host.innerHTML = '';
            if (binderDirty) {
                if (state.view === 'BINDER') {
                    const st = wrapper.querySelector('#dbt-stage');
                    if (st) renderBinder(st, wrapper);
                } else if (state.phase === 'SUMMARY') {
                    render();
                }
            }
        };
        host.querySelector('#dbt-close-modal').onclick = close;
        host.querySelector('#dbt-lb-bg').onclick = (e) => { if (e.target.id === 'dbt-lb-bg') close(); };

        // Auto-persist DBT worksheet inputs (proscons, facts, dearman) into SafeStorage & Therapy Prep
        const wsInputs = host.querySelectorAll('[data-ws]');
        if (wsInputs.length) {
            const syncWorksheet = () => {
                const fields = {};
                wsInputs.forEach((inp) => { fields[inp.dataset.ws] = inp.value.trim(); });
                const summary = Object.values(fields).filter(Boolean).join(L(' / ', ' / '));
                binder.worksheets = binder.worksheets || {};
                if (summary) {
                    binder.worksheets[card.id] = { cardTitle: cardTitle(card), fields, summary, updatedAt: Date.now() };
                } else {
                    delete binder.worksheets[card.id];
                }
                saveBinder();
                const stEl = host.querySelector('#dbt-ws-status');
                if (stEl) stEl.textContent = summary ? L('已自動存入本機草稿', 'Auto-saved locally') : '';
            };
            wsInputs.forEach((inp) => inp.addEventListener('input', syncWorksheet));
            const wsCopy = host.querySelector('#dbt-ws-copy');
            if (wsCopy) {
                wsCopy.onclick = async () => {
                    syncWorksheet();
                    const summary = (binder.worksheets[card.id] && binder.worksheets[card.id].summary) || '';
                    if (!summary) return;
                    const ok = window.SafeClipboard ? await window.SafeClipboard.copy(`${cardTitle(card)}\n${summary}`) : false;
                    wsCopy.querySelector('span').textContent = ok ? L('已複製', 'Copied') : L('失敗', 'Failed');
                    schedule(() => { const sp = wsCopy.querySelector('span'); if (sp) sp.textContent = L('複製摘要', 'Copy'); }, 1500);
                };
            }
        }

        // Wire Interactive Widgets
        if (card.widget === 'stop') {
            host.querySelectorAll('[data-stop-idx]').forEach(el => {
                el.onclick = () => {
                    el.classList.toggle('done');
                    playSound('ratchet');
                    if (host.querySelectorAll('[data-stop-idx].done').length === 4) {
                        playSound('chime');
                        window.SafeFX?.burst(el, { count: 14, shape: 'star', colors: [meta.color, '#7A9F6E', '#F4DC9A'], speed: 3.8 });
                    }
                };
            });
        } else if (card.widget === 'tipp') {
            let left = 30;
            let lastTippPhase = '';
            const secEl = host.querySelector('#dbt-tipp-sec');
            const cueEl = host.querySelector('#dbt-tipp-cue');
            const startBtn = host.querySelector('#dbt-tipp-start');
            const updateTippCue = () => {
                const elapsed = 30 - left;
                const cycle = elapsed % 10;
                const phase = cycle < 4 ? 'in' : 'out';
                if (phase !== lastTippPhase && left > 0) {
                    lastTippPhase = phase;
                    window.SafeAudio?.tone({ freq: phase === 'in' ? 432 : 324, dur: 0.25, vol: 0.05 });
                    window.triggerHaptic?.(10);
                }
                cueEl.textContent = phase === 'in'
                    ? L('溫和吸氣… (4 秒)', 'Gentle inhale... (4s)')
                    : L('慢慢拉長吐氣… (6 秒)', 'Slow, longer exhale... (6s)');
            };
            startBtn.onclick = () => {
                if (tippInterval) {
                    clearInterval(tippInterval); tippInterval = null;
                    startBtn.textContent = L('繼續計時', 'Resume');
                    return;
                }
                if (left <= 0) { left = 30; lastTippPhase = ''; }
                startBtn.textContent = L('暫停', 'Pause');
                updateTippCue();
                tippInterval = setInterval(() => {
                    left--;
                    secEl.textContent = `${Math.max(0, left)}s`;
                    if (left <= 0) {
                        clearInterval(tippInterval); tippInterval = null;
                        lastTippPhase = '';
                        startBtn.textContent = L('再做一次 30 秒', 'Run 30s Again');
                        cueEl.textContent = L('完成 30 秒降溫循環，留意看看心跳與肩膀是否柔和了一些。', '30 seconds complete! Notice if your heart rate and shoulders feel slightly softer.');
                        playSound('chime');
                        return;
                    }
                    updateTippCue();
                }, 1000);
            };
            host.querySelector('#dbt-tipp-reset').onclick = () => {
                clearInterval(tippInterval); tippInterval = null;
                left = 30; lastTippPhase = ''; secEl.textContent = '30s';
                startBtn.textContent = L('開始 30 秒計時', 'Start 30s Timer');
                cueEl.textContent = L('冷敷臉頰 30 秒，或搭配「吸氣 4 秒 · 吐氣 6 秒」節奏呼吸', 'Hold cool pack for 30s or follow paced breathing (4s in · 6s out).');
            };
        } else if (card.widget === 'dearman') {
            const out = host.querySelector('#dbt-dm-out');
            const cpBtn = host.querySelector('#dbt-dm-copy');
            host.querySelector('#dbt-dm-gen').onclick = () => {
                const d = host.querySelector('#dbt-dm-d').value.trim();
                const e = host.querySelector('#dbt-dm-e').value.trim();
                const a = host.querySelector('#dbt-dm-a').value.trim();
                const r = host.querySelector('#dbt-dm-r').value.trim();
                const joined = [d, e, a, r].filter(Boolean).join(L('。', ' '));
                if (!joined) {
                    out.textContent = L('請先填入至少一格內容，系統會幫你組合成平穩有禮的溝通草稿。', 'Fill in at least one field above to assemble your calm script.');
                    out.style.display = 'block';
                    return;
                }
                out.textContent = joined;
                out.style.display = 'block';
                cpBtn.style.display = 'inline-flex';
                playSound('chime');
            };
            cpBtn.onclick = async () => {
                const ok = window.SafeClipboard
                    ? await window.SafeClipboard.copy(out.textContent)
                    : (navigator.clipboard?.writeText ? await navigator.clipboard.writeText(out.textContent).then(() => true).catch(() => false) : false);
                cpBtn.textContent = ok ? L('已複製！', 'Copied!') : L('複製失敗', 'Copy failed');
                schedule(() => { cpBtn.textContent = L('複製', 'Copy'); }, 1500);
            };
        } else if (card.widget === 'soothe') {
            const out = host.querySelector('#dbt-sense-out');
            host.querySelectorAll('[data-sense-tip]').forEach(btn => {
                btn.onclick = () => {
                    host.querySelectorAll('[data-sense-tip]').forEach(b => b.classList.toggle('active', b === btn));
                    out.textContent = btn.dataset.senseTip;
                    playSound('ratchet');
                };
            });
        }

        // Bookmark / Log Practice / Export PNG
        host.querySelector('#dbt-bm-btn').onclick = () => {
            binderDirty = true;
            binder.bookmarks = binder.bookmarks || [];
            const i = binder.bookmarks.indexOf(card.id);
            if (i >= 0) binder.bookmarks.splice(i, 1);
            else binder.bookmarks.push(card.id);
            saveBinder();
            const nowSaved = binder.bookmarks.includes(card.id);
            host.querySelector('#dbt-bm-btn').innerHTML = `${ico(nowSaved ? 'starFilled' : 'star', 13)}<span>${nowSaved ? L('已收藏', 'Saved') : L('收藏技能', 'Save')}</span>`;
            playSound('ratchet');
        };
        host.querySelector('#dbt-log-btn').onclick = (e) => {
            binderDirty = true;
            binder.practiced = binder.practiced || {};
            binder.practiced[card.id] = (binder.practiced[card.id] || 0) + 1;
            saveBinder();
            const cnt = binder.practiced[card.id];
            host.querySelector('#dbt-log-lbl').textContent = L(`我練習了 (${cnt})`, `Practiced (${cnt})`);
            const chip = wrapper.querySelector('#dbt-stat-chip');
            if (chip) chip.textContent = L(`已練習 ${totalPracticed()} 次`, `Practiced ${totalPracticed()}x`);
            playSound('chime');
            window.SafeFX?.burst(e.currentTarget, { count: 14, shape: ['star', 'leaf'], colors: [meta.color, '#7A9F6E', '#F4DC9A'], speed: 3.8 });
            window.SafeSanctuary?.recordActivity({
                featureId: 'dbt_cards',
                labelZh: `DBT：${card.title}`,
                labelEn: `DBT: ${card.titleEn}`,
                dewdrops: 3
            });
        };
        host.querySelector('#dbt-png-btn').onclick = () => exportCopingCardPNG(card);
    };

    window.currentFeatureCleanup = () => {
        timers.clearAll();
        clearInterval(tippInterval);
        tippInterval = null;
    };

    render();
};
