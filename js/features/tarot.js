/*
 * Safe Space - Tarot Feature Module (v3.0 Full Bilingual zh-TW / en)
 * Card meanings, knowledge base, themes and spreads are loaded from ./js/data/tarot-deck.json via SafeData.
 */

renderers.renderTarot = (container) => {
    const dataBank = window.SafeData && window.SafeData.get('tarot');
    if (!dataBank) {
        if (window.SafeData) {
            window.SafeData.load('tarot', './js/data/tarot-deck.json')
                .then(() => renderers.renderTarot(container))
                .catch(() => {});
        }
        return;
    }

    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;
    const ico = (name, size = 18) => window.SafeUI.ico(name, size);
    const db = window.tarotDetails || dataBank.cards || {};

    const locCard = (id) => {
        const raw = db[id];
        if (!raw) return null;
        if (isEn() && raw.en) return { ...raw, ...raw.en, meanings: raw.en.meanings || raw.meanings };
        return raw;
    };

    const THEME_ICONS = { daily: 'sun', love: 'heart', work: 'compass', decision: 'sparkles', soul: 'moon' };
    const KNOWLEDGE_ICONS = {
        elements: 'flame',
        numerology: 'hash',
        astrology: 'sparkles',
        chakras: 'lotus',
        jung: 'brain',
        guide: 'book',
        others: 'crown'
    };
    const tarotKnowledgeBase = {};
    Object.entries(dataBank.knowledge || {}).forEach(([k, sec]) => {
        const secTitle = (isEn() ? (sec.titleEn || sec.title) : sec.title || '').trim();
        const secDesc = isEn() ? (sec.descEn || sec.desc || '') : (sec.desc || '');
        const items = (sec.items || []).map(it => ({
            ...it,
            title: isEn() ? (it.titleEn || it.title) : it.title,
            rank: isEn() ? (it.rankEn || it.rank) : it.rank,
            archetype: isEn() ? (it.archetypeEn || it.archetype) : it.archetype,
            desc: isEn() ? (it.descEn || it.desc) : it.desc
        }));
        const kIcon = sec.iconKey || KNOWLEDGE_ICONS[k] || 'sparkles';
        tarotKnowledgeBase[k] = {
            ...sec,
            title: `${ico(kIcon, sec.iconSize || 18)} <span>${secTitle}</span>`,
            desc: secDesc,
            items
        };
    });

    const themes = {};
    Object.entries(dataBank.themes || {}).forEach(([k, th]) => {
        const iconName = th.iconKey || THEME_ICONS[k] || 'sparkles';
        themes[k] = {
            ...th,
            name: isEn() ? (th.nameEn || th.name) : th.name,
            desc: isEn() ? (th.descEn || th.desc) : th.desc,
            icon: ico(iconName, th.iconSize || 28)
        };
    });

    const spreads = {};
    Object.entries(dataBank.spreads || {}).forEach(([k, sp]) => {
        spreads[k] = {
            ...sp,
            name: isEn() ? (sp.nameEn || sp.name) : sp.name,
            desc: isEn() ? (sp.descEn || sp.desc) : sp.desc,
            labels: isEn() ? (sp.labelsEn || sp.labels) : sp.labels
        };
    });

    let state = {
        mode: 'reading',
        step: 'step-theme',
        theme: 'daily',
        spreadKey: 'one',
        deck: [],
        selectedIndices: [],
        currentResultCards: [],
        isShuffling: false,
        focusedCardIndex: -1
    };

    const getCardEngName = (id) => {
        if (id.startsWith('m')) {
            const majors = ["The Fool","The Magician","The High Priestess","The Empress","The Emperor","The Hierophant","The Lovers","The Chariot","Strength","The Hermit","Wheel of Fortune","Justice","The Hanged Man","Death","Temperance","The Devil","The Tower","The Star","The Moon","The Sun","Judgement","The World"];
            const idx = parseInt(id.substring(1), 10);
            return majors[idx] || "Major Arcana";
        }
        const suitMap = { wa: 'Wands', cu: 'Cups', sw: 'Swords', pe: 'Pentacles' };
        const s = suitMap[id.substring(0, 2)];
        const v = id.substring(2);
        let rank = v;
        if (v === '01') rank = 'Ace';
        else if (v === '11' || v === 'pa') rank = 'Page';
        else if (v === '12' || v === 'kn') rank = 'Knight';
        else if (v === '13' || v === 'qu') rank = 'Queen';
        else if (v === '14' || v === 'ki') rank = 'King';
        else rank = parseInt(v, 10).toString();
        return `${rank} of ${s}`;
    };

    container.innerHTML = `
        <div id="tarot-app">
            <div class="tarot-toolbar">
                <button id="btn-floating-library" class="floating-library-btn" title="${L('打開圖書館', 'Open Library')}">
                    ${ico('book', 16)} <span>${L('心靈圖書館', 'Tarot Library')}</span>
                </button>
            </div>

            <div id="tarot-main-stage">
                <div id="step-theme" class="wizard-container fade-enter">
                    <h3>${L('想探索哪方面的指引？', 'What area would you like to explore?')}</h3>
                    <div class="selection-grid" id="theme-grid"></div>
                </div>
                <div id="step-spread" class="wizard-container hidden fade-enter">
                    <h3>${L('選擇適合的牌陣', 'Choose Your Spread')}</h3>
                    <div class="selection-grid spread-grid-layout" id="spread-grid"></div>
                    <button class="btn-secondary" id="btn-back-theme">${L('返回', 'Back')}</button>
                </div>
                <div id="step-play" class="wizard-container hidden fade-enter">
                    <h3 id="play-instruction" style="margin-bottom:10px;">${L('請靜下心...', 'Take a slow breath...')}</h3>
                    <div class="tarot-table" id="card-table"></div>

                    <div id="mobile-selection-control" class="hidden">
                        <div class="slider-label">${L('左右滑動，尋找最有感覺的牌', 'Slide to focus the card that calls to you')}</div>
                        <input type="range" min="0" max="77" value="39" class="card-slider" id="card-picker-slider" aria-label="${L('滑動選擇塔羅牌', 'Slide to pick a Tarot card')}">
                        <button id="btn-confirm-selection" style="display:inline-flex;align-items:center;gap:6px;">${ico('sparkles', 16)} <span>${L('確認選擇', 'Draw Card')}</span></button>
                    </div>

                    <button class="btn-primary btn-pulse" id="btn-action" style="margin-top:-20px;">${L('開始洗牌', 'Shuffle Deck')}</button>
                </div>
                <div id="step-result" class="wizard-container hidden fade-enter">
                    <h3>${L('指引已顯現', 'Your Reading')}</h3>
                    <div class="spread-result-container" id="result-area"></div>

                    <div id="journal-section" class="hidden">
                        <h4 style="display:flex;align-items:center;gap:6px;">${ico('pencil', 16)} <span>${L('塔羅日記', 'Tarot Journal')}</span></h4>
                        <textarea id="journal-input" placeholder="${L('看著這幾張牌，閉上眼睛深呼吸...它們帶給你什麼感覺？寫下來，這也是療癒的一部分。', 'Take a calm breath as you look at your card... What feelings or reflections come up?')}"></textarea>
                        <div style="text-align:right; margin-top:10px;">
                            <span id="save-msg" role="status" aria-live="polite" style="margin-right:10px; color:var(--text-sub); font-size:0.85rem; font-weight:700;"></span>
                            <button class="btn-primary" id="btn-save-journal" style="font-size:0.9rem; padding:8px 24px;">${L('保存日記', 'Save Entry')}</button>
                        </div>
                    </div>
                    <div style="margin-top:40px; margin-bottom: 40px;">
                        <button class="btn-secondary" id="btn-restart">${L('重新占卜', 'New Reading')}</button>
                    </div>
                </div>
            </div>

            <div id="tarot-library" class="hidden fade-enter">
                <div class="library-sticky-header">
                    <div class="library-tabs">
                        <button class="lib-tab active" data-tab="cards">${L('牌卡圖鑑', '78 Cards')}</button>
                        <button class="lib-tab" data-tab="knowledge">${L('塔羅知識', 'Guide')}</button>
                        <button class="lib-tab" data-tab="journal">${L('塔羅日記', 'Journal')}</button>
                    </div>

                    <div class="library-filters" id="lib-card-filters">
                        <button class="filter-btn active" data-filter="all">${L('全部', 'All')}</button>
                        <button class="filter-btn" data-filter="major">${L('大牌', 'Major')}</button>
                        <button class="filter-btn" data-filter="court">${L('宮廷牌', 'Court')}</button>
                        <button class="filter-btn" data-filter="wands">${L('權杖', 'Wands')}</button>
                        <button class="filter-btn" data-filter="cups">${L('聖杯', 'Cups')}</button>
                        <button class="filter-btn" data-filter="swords">${L('寶劍', 'Swords')}</button>
                        <button class="filter-btn" data-filter="pentacles">${L('錢幣', 'Pentacles')}</button>
                    </div>
                </div>

                <div class="library-content-container">
                    <div class="library-grid" id="library-grid"></div>
                    <div class="knowledge-grid hidden" id="knowledge-grid"></div>
                    <div class="journal-list hidden" id="journal-list"></div>
                </div>
            </div>
        </div>

        <div id="card-detail-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-label="${L('塔羅牌卡詳細解析', 'Tarot Card Detail')}">
            <div class="modal-content">
                <button type="button" class="close-modal" aria-label="${L('關閉牌卡解析', 'Close card detail')}">&times;</button>
                <div style="text-align:center; margin-bottom:15px;">
                    <img id="modal-card-img" src="" alt="${L('塔羅牌面細節', 'Tarot Card Detail')}" style="width:140px; border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.15);">
                </div>
                <h3 id="modal-title" style="text-align:center; color:var(--text-main); margin-bottom:5px; font-size:1.3rem;"></h3>
                <div class="tags" id="modal-tags" style="text-align:center; color:var(--text-sub); font-size:0.9rem; margin-bottom:25px;"></div>
                <div class="guidance-box">
                    <strong id="modal-theme-title" style="color:var(--text-main); display:flex; align-items:center; gap:6px; margin-bottom:5px;">${ico('lightbulb', 16)} <span>${L('指引：', 'Guidance:')}</span></strong>
                    <span id="modal-theme-content" style="line-height:1.7; color:var(--text-main);"></span>
                </div>
                <div style="margin-top:25px;">
                    <span class="section-title">${L('牌面意象', 'Imagery')}</span>
                    <p id="modal-desc" style="font-size:0.95rem; color:var(--text-main); line-height:1.7; margin-bottom:15px;"></p>
                    <span class="section-title">${L('正位解析', 'Upright Meaning')}</span>
                    <p id="modal-upright" style="font-size:0.95rem; color:var(--text-main); line-height:1.7; margin-bottom:15px;"></p>
                    <span class="section-title">${L('逆位解析', 'Reversed Meaning')}</span>
                    <p id="modal-reversed" style="font-size:0.95rem; color:var(--text-main); line-height:1.7;"></p>
                </div>
                <div class="info-grid-bottom">
                    <div class="info-item"><strong style="display:flex;align-items:center;gap:4px;">${ico('flame', 14)} ${L('元素', 'Element')}</strong><span id="modal-element"></span></div>
                    <div class="info-item"><strong style="display:flex;align-items:center;gap:4px;">${ico('sparkles', 14)} ${L('占星', 'Astrology')}</strong><span id="modal-astro"></span></div>
                    <div class="info-item"><strong style="display:flex;align-items:center;gap:4px;">${ico('hash', 14)} ${L('數字', 'Number')}</strong><span id="modal-num"></span></div>
                    <div class="info-item"><strong style="display:flex;align-items:center;gap:4px;">${ico('lotus', 14)} ${L('脈輪', 'Chakra')}</strong><span id="modal-chakra"></span></div>
                </div>
            </div>
        </div>
    `;

    const initDeckData = () => {
        let deck = [];
        for (let i = 0; i <= 21; i++) deck.push({ id: `m${i.toString().padStart(2, '0')}`, file: `ar${i.toString().padStart(2, '0')}.jpg`, type: 'major' });
        const suits = [{ code: 'wa' }, { code: 'cu' }, { code: 'sw' }, { code: 'pe' }];
        suits.forEach(s => {
            for (let i = 1; i <= 14; i++) {
                let suffix = i.toString().padStart(2, '0');
                let type = 'number';
                if (i === 11) { suffix = 'pa'; type = 'court'; }
                if (i === 12) { suffix = 'kn'; type = 'court'; }
                if (i === 13) { suffix = 'qu'; type = 'court'; }
                if (i === 14) { suffix = 'ki'; type = 'court'; }
                deck.push({ id: `${s.code}${suffix}`, file: `${s.code}${suffix}.jpg`, type });
            }
        });
        return deck;
    };
    const fullDeckData = initDeckData();

    let navStack = ['step-theme'];
    let timers = window.createScopedTimerPool();
    const resetTimers = () => { timers.clearAll(); timers = window.createScopedTimerPool(); };
    const scheduleTarot = (fn, ms) => timers.after(fn, ms);
    const isValidCardFile = (f) => typeof f === 'string' && /^[a-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(f);
    const playTarotSfx = (kind = 'pick') => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        if (kind === 'shuffle') {
            window.SafeAudio?.noise({ dur: 0.24, vol: 0.08, filterType: 'bandpass', freq: 1400, endFreq: 2400, q: 1.8 });
        } else if (kind === 'reveal') {
            window.SafeAudio?.chord([392, 493.88, 587.33], { type: 'sine', dur: 0.45, vol: 0.06, stagger: 0.06 });
        } else {
            window.SafeAudio?.tone({ freq: 520, endFreq: 680, type: 'sine', dur: 0.14, vol: 0.06, attack: 0.008 });
        }
    };

    const handleNavigation = (targetId, pushToStack = true) => {
        if (state.step === 'step-play' && targetId !== 'step-play') {
            resetTimers();
            state.isShuffling = false;
        }
        ['step-theme', 'step-spread', 'step-play', 'step-result'].forEach(sid => {
            const el = container.querySelector(`#${sid}`);
            if (!el) return;
            el.classList.add('hidden');
            el.classList.remove('fade-enter');
        });
        const mainStage = container.querySelector('#tarot-main-stage');
        const libraryEl = container.querySelector('#tarot-library');
        const detailModalEl = container.querySelector('#card-detail-modal');
        if (!mainStage || !libraryEl || !detailModalEl) return;
        libraryEl.classList.add('hidden');
        detailModalEl.classList.add('hidden');

        if (targetId === 'library') {
            state.mode = 'library';
            mainStage.classList.add('hidden');
            libraryEl.classList.remove('hidden');
            void libraryEl.offsetWidth;
            libraryEl.classList.add('fade-enter');

            const btn = container.querySelector('#btn-floating-library');
            if (btn) {
                btn.classList.add('active-mode');
                btn.innerHTML = `${ico('arrowLeft', 16)} <span>${L('返回', 'Back')}</span>`;
            }
        } else {
            state.mode = 'reading';
            state.step = targetId;
            mainStage.classList.remove('hidden');
            const el = container.querySelector(`#${targetId}`);
            if (!el) return;
            el.classList.remove('hidden');
            void el.offsetWidth;
            el.classList.add('fade-enter');

            const btn = container.querySelector('#btn-floating-library');
            if (btn) {
                btn.classList.remove('active-mode');
                btn.innerHTML = `${ico('book', 17)} <span>${L('心靈圖書館', 'Tarot Library')}</span>`;
            }
        }

        const libraryScrollArea = container.querySelector('.library-content-container');
        if (libraryScrollArea) libraryScrollArea.scrollTop = 0;

        if (pushToStack) {
            if (targetId === 'step-theme') {
                navStack = ['step-theme'];
            } else if (targetId === 'step-result' && navStack[navStack.length - 1] === 'step-play') {
                navStack[navStack.length - 1] = 'step-result';
            } else if (navStack[navStack.length - 1] !== targetId) {
                navStack.push(targetId);
            }
        }
    };

    window.currentFeatureBack = () => {
        const detailModalEl = container.querySelector('#card-detail-modal');
        if (detailModalEl && !detailModalEl.classList.contains('hidden')) {
            detailModalEl.classList.add('hidden');
            return true;
        }
        if (navStack.length > 1) {
            navStack.pop();
            const prev = navStack[navStack.length - 1] || 'step-theme';
            handleNavigation(prev, false);
            return true;
        }
        return false;
    };

    window.currentFeatureCleanup = () => {
        timers.clearAll();
    };

    const selectTheme = (key) => {
        state.theme = key;
        renderSpreads(themes[key].allowedSpreads);
        handleNavigation('step-spread');
    };
    const selectSpread = (key) => {
        state.spreadKey = key;
        prepareTable();
    };

    const renderThemes = () => {
        const grid = container.querySelector('#theme-grid');
        grid.innerHTML = Object.entries(themes).map(([key, val]) => `
            <div class="selection-card" data-theme-key="${key}" role="button" tabindex="0" aria-label="${escapeHTML(val.name)}">
                <div class="selection-icon">${val.icon}</div>
                <div class="selection-title">${val.name}</div>
                <div class="selection-desc">${val.desc}</div>
            </div>
        `).join('');
        grid.querySelectorAll('[data-theme-key]').forEach((card) => {
            card.onclick = () => selectTheme(card.dataset.themeKey);
            card.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectTheme(card.dataset.themeKey); }
            });
        });
    };

    const renderSpreads = (allowedKeys) => {
        let entries = Object.entries(spreads);
        if (allowedKeys) entries = entries.filter(([k]) => allowedKeys.includes(k));
        const grid = container.querySelector('#spread-grid');
        grid.innerHTML = entries.map(([key, val]) => `
            <div class="selection-card" data-spread-key="${key}" role="button" tabindex="0" aria-label="${escapeHTML(val.name)}">
                <div class="selection-title">${val.name}</div>
                <div class="selection-desc">${val.desc}</div>
                <div class="spread-structure-list">${val.labels.map(l => `<span>• ${l}</span>`).join(' &nbsp; ')}</div>
            </div>
        `).join('');
        grid.querySelectorAll('[data-spread-key]').forEach((card) => {
            card.onclick = () => selectSpread(card.dataset.spreadKey);
            card.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectSpread(card.dataset.spreadKey); }
            });
        });
    };

    const prepareTable = () => {
        resetTimers();
        handleNavigation('step-play');
        const table = container.querySelector('#card-table');
        const btn = container.querySelector('#btn-action');
        const instruction = container.querySelector('#play-instruction');
        const sliderCtrl = container.querySelector('#mobile-selection-control');

        sliderCtrl.classList.add('hidden');
        table.innerHTML = ''; state.selectedIndices = []; state.currentResultCards = []; state.deck = [...fullDeckData]; state.isShuffling = false;

        for (let i = 0; i < 78; i++) {
            const card = document.createElement('div');
            card.className = 'tarot-card';
            card.style.transform = `translate(${(Math.random() - 0.5) * 10}px, ${(Math.random() - 0.5) * 10}px)`;
            card.innerHTML = `<div class="card-back"></div>`;
            table.appendChild(card);
        }
        instruction.textContent = L('請靜下心，準備好開始', 'Settle your breath when ready');
        btn.textContent = L('開始洗牌', 'Shuffle Deck');
        btn.style.display = 'block';
        btn.onclick = runShuffle;
    };

    const runShuffle = () => {
        if (state.isShuffling) return;
        state.isShuffling = true;
        window.resumeAudioContext?.();
        playTarotSfx('shuffle');
        const cards = container.querySelectorAll('.tarot-card');
        const btn = container.querySelector('#btn-action');
        btn.style.display = 'none';

        cards.forEach(c => {
            const rx = (Math.random() - 0.5) * 200, ry = (Math.random() - 0.5) * 200, rr = (Math.random() - 0.5) * 720;
            c.style.transition = 'transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)';
            c.style.transform = `translate(${rx}px, ${ry}px) rotate(${rr}deg)`;
        });
        scheduleTarot(() => {
            cards.forEach(c => c.style.transform = `translate(0,0) rotate(0deg)`);
            for (let i = state.deck.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = state.deck[i]; state.deck[i] = state.deck[j]; state.deck[j] = tmp;
            }
            scheduleTarot(fanOut, 800);
        }, 800);
    };

    const fanOut = () => {
        const table = container.querySelector('#card-table');
        const cards = Array.from(table.children);
        const count = spreads[state.spreadKey].count;
        container.querySelector('#play-instruction').innerHTML = L(
            `請憑直覺選取 <strong>${count}</strong> 張牌`,
            `Choose <strong>${count}</strong> ${count > 1 ? 'cards' : 'card'} intuitively`
        );

        const isMobile = window.innerWidth < 600;
        const totalDisplay = 78;
        const angleSpan = isMobile ? 116 : 160;
        const startAngle = -(angleSpan / 2);
        const tableH = table.clientHeight || (isMobile ? 235 : 340);
        const radius = isMobile ? Math.min(126, Math.max(96, tableH * 0.48)) : 250;
        // Center the fan cleanly inside #card-table so cards never sink behind the mobile slider panel
        const yOffset = isMobile ? Math.round(Math.min(108, Math.max(76, tableH * 0.42))) : 100;

        cards.forEach((card, i) => {
            card.style.transition = 'transform 0.6s var(--ease-paper, ease-out)';
            const angle = startAngle + (i / (totalDisplay - 1)) * angleSpan;
            const rad = ((angle - 90) * Math.PI) / 180;
            const x = radius * Math.cos(rad);
            const y = radius * Math.sin(rad) + yOffset;
            const baseTransform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;

            card.dataset.baseTransform = baseTransform;
            card.dataset.index = i;
            card.style.transform = baseTransform;
            card.style.zIndex = 10 + i;
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', isMobile ? '-1' : '0');
            card.setAttribute('aria-label', L(`第 ${i + 1} 張塔羅牌`, `Tarot Card ${i + 1}`));

            card.onmouseenter = () => {
                if (!card.classList.contains('picked') && !isMobile) {
                    card.classList.add('hover-active');
                    card.style.zIndex = 1000;
                    card.style.transform = `${baseTransform} translateY(-25px) scale(1.1)`;
                }
            };
            card.onmouseleave = () => {
                if (!card.classList.contains('picked') && !isMobile) {
                    card.classList.remove('hover-active');
                    card.style.zIndex = 10 + i;
                    card.style.transform = baseTransform;
                }
            };
            card.onclick = (e) => {
                if (!isMobile) { e.stopPropagation(); pickCard(card, i); }
            };
            card.onkeydown = (e) => {
                if (!isMobile && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    pickCard(card, i);
                }
            };
        });

        function highlightCard(idx) {
            if (state.selectedIndices.includes(idx)) return;
            state.focusedCardIndex = idx;
            cards.forEach((c, i) => {
                if (c.classList.contains('picked')) return;
                if (i === idx) {
                    c.classList.add('active-focus');
                    c.style.zIndex = 2000;
                    c.style.transform = `${c.dataset.baseTransform} translateY(-40px) scale(1.2)`;
                } else {
                    c.classList.remove('active-focus');
                    c.style.zIndex = 10 + i;
                    c.style.transform = c.dataset.baseTransform;
                }
            });
        }

        if (isMobile) {
            const sliderControl = container.querySelector('#mobile-selection-control');
            const slider = container.querySelector('#card-picker-slider');
            const confirmBtn = container.querySelector('#btn-confirm-selection');

            sliderControl.classList.remove('hidden');
            slider.value = 39;
            state.focusedCardIndex = 39;
            highlightCard(39);

            slider.oninput = (e) => {
                const idx = parseInt(e.target.value, 10);
                if (idx !== state.focusedCardIndex) window.triggerHaptic?.(5);
                highlightCard(idx);
            };
            confirmBtn.onclick = () => {
                const c = cards[state.focusedCardIndex];
                if (c && !c.classList.contains('picked')) {
                    pickCard(c, state.focusedCardIndex);
                    const limit = spreads[state.spreadKey].count;
                    if (state.selectedIndices.length < limit) {
                        for (let step = 1; step < cards.length; step++) {
                            const cand = (state.focusedCardIndex + step) % cards.length;
                            if (!state.selectedIndices.includes(cand)) {
                                slider.value = cand;
                                highlightCard(cand);
                                break;
                            }
                        }
                    }
                }
            };
            cards.forEach((c, i) => {
                c.onclick = (e) => {
                    e.stopPropagation();
                    slider.value = i;
                    highlightCard(i);
                };
            });
        }
    };

    const pickCard = (cardEl, index) => {
        const limit = spreads[state.spreadKey].count;
        if (state.selectedIndices.length >= limit) return;
        if (state.selectedIndices.includes(index)) return;
        window.resumeAudioContext?.();
        playTarotSfx('pick');
        window.triggerHaptic?.(24);

        cardEl.classList.add('picked');
        cardEl.classList.remove('hover-active', 'active-focus');

        const isMobile = window.innerWidth < 600;
        const liftY = isMobile ? -60 : -80;

        cardEl.style.transform = `${cardEl.dataset.baseTransform} translateY(${liftY}px) scale(1.15)`;
        cardEl.style.zIndex = 200 + state.selectedIndices.length;
        cardEl.style.boxShadow = '0 0 30px rgba(212, 163, 115, 0.9)';
        cardEl.style.border = '2px solid #fff';

        state.selectedIndices.push(index);

        if (state.selectedIndices.length === limit) {
            container.querySelector('#mobile-selection-control').classList.add('hidden');
            scheduleTarot(revealResult, 1000);
        }
    };

    const revealResult = () => {
        playTarotSfx('reveal');
        window.SafeSanctuary?.recordActivity({ featureId: 'tarot', labelZh: '塔羅牌陣靜心指引', labelEn: 'Tarot Reading Reflection', dewdrops: 1, silent: true });
        handleNavigation('step-result');
        const resultArea = container.querySelector('#result-area');
        const labels = spreads[state.spreadKey].labels;
        resultArea.innerHTML = '';
        state.currentResultCards = [];

        let cardNames = [];
        state.selectedIndices.forEach((deckIndex, i) => {
            const cardData = state.deck[deckIndex];
            const isReversed = Math.random() < 0.3;
            const label = labels[i] || `Position ${i + 1}`;
            state.currentResultCards.push({ ...cardData, isReversed, label });
            const info = locCard(cardData.id) || { name: getCardEngName(cardData.id) };
            cardNames.push(`${info.name}${isReversed ? L('(逆)', ' (Rev)') : ''}`);

            const wrapper = document.createElement('div');
            wrapper.className = 'spread-position';
            wrapper.innerHTML = `<div class="position-label">${label}</div>`;
            const cardDiv = document.createElement('div');
            cardDiv.className = 'result-card';
            cardDiv.setAttribute('role', 'button');
            cardDiv.setAttribute('tabindex', '0');
            cardDiv.setAttribute('aria-label', `${label}: ${info.name}`);
            const img = document.createElement('img');
            img.src = `./images/tarot/${cardData.file}`;
            img.alt = info.name;
            if (isReversed) img.style.transform = 'rotate(180deg)';

            cardDiv.appendChild(img);
            cardDiv.onclick = () => showDetail(cardData.id, isReversed, true);
            cardDiv.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); showDetail(cardData.id, isReversed, true); }
            });
            wrapper.appendChild(cardDiv);
            resultArea.appendChild(wrapper);
        });

        const jSec = container.querySelector('#journal-section');
        if (jSec) {
            jSec.classList.remove('hidden');
            const d = new Date();
            const themeLabel = themes[state.theme]?.name || L('塔羅指引', 'Tarot Reading');
            state.activeJournalKey = `tarot_journal_${d.getFullYear()}_${d.getMonth() + 1}_${d.getDate()}_${state.theme}_${Date.now()}`;
            const defaultText = L(
                `[${themeLabel}] ${cardNames.join('、')}\n\n我的感受與覺察：`,
                `[${themeLabel}] ${cardNames.join(', ')}\n\nMy reflection:`
            );
            container.querySelector('#journal-input').value = defaultText;
        }
    };

    const showDetail = (id, isReversed, isReading) => {
        const modal = container.querySelector('#card-detail-modal');
        const data = locCard(id) || { name: getCardEngName(id), keywords: [] };
        const img = modal.querySelector('#modal-card-img');
        const file = id.startsWith('m') ? `ar${id.substring(1)}.jpg` : `${id}.jpg`;
        img.src = `./images/tarot/${file}`;
        img.alt = `${data.name}${isReversed ? L(' (逆位)', ' (Reversed)') : ''}`;
        img.style.transform = isReversed ? 'rotate(180deg)' : '';

        modal.querySelector('#modal-title').textContent = `${data.name}${isReversed ? L(' (逆位)', ' (Reversed)') : ''}`;
        modal.querySelector('#modal-tags').innerHTML = (data.keywords || []).map(k => `#${escapeHTML(k)}`).join('  ');

        const themeTitle = modal.querySelector('#modal-theme-title');
        const themeContent = modal.querySelector('#modal-theme-content');

        if (isReading) {
            const tName = themes[state.theme]?.name || '';
            let text = '';
            if (state.theme === 'decision') {
                const workBit = data.meanings && data.meanings.work;
                const mindBit = data.meanings && data.meanings.mind;
                const baseBit = data.guidance || (data.meanings && data.meanings.daily) || data.upright || '';
                text = [workBit || baseBit, mindBit && mindBit !== workBit ? mindBit : ''].filter(Boolean).join(' ');
            } else {
                const tKey = state.theme === 'soul' ? 'mind' : state.theme;
                text = (data.meanings && data.meanings[tKey])
                    || (data.meanings && data.meanings.daily)
                    || data.guidance || data.upright || '';
            }
            if (isReversed && data.reversed) {
                text = `${L('【逆位提醒】', '[Reversed Perspective] ')}${data.reversed}${text ? `\n\n${L('【主題延伸】', '[Theme Context] ')}${text}` : ''}`;
            }
            themeTitle.innerHTML = `${ico('lightbulb', 16)} <span>${L(`給你的${tName}指引：`, `${tName} Guidance:`)}</span>`;
            themeContent.style.whiteSpace = 'pre-line';
            themeContent.textContent = text || L('請信任你的直覺。', 'Trust your gentle intuition.');
        } else {
            themeTitle.innerHTML = `${ico('compass', 16)} <span>${L('行動指引：', 'Gentle Guidance:')}</span>`;
            const advice = isReversed && data.reversed ? data.reversed : (data.guidance || (data.meanings && data.meanings.daily) || data.upright);
            themeContent.style.whiteSpace = 'pre-line';
            themeContent.textContent = advice || '';
        }

        modal.querySelector('#modal-desc').textContent = data.imageDesc || L('暫無描述', 'No imagery description');
        modal.querySelector('#modal-upright').textContent = data.upright || '';
        modal.querySelector('#modal-reversed').textContent = data.reversed || '';
        modal.querySelector('#modal-element').textContent = data.element || '-';
        modal.querySelector('#modal-astro').textContent = data.astrology || '-';
        modal.querySelector('#modal-num').textContent = data.numerology || '-';
        modal.querySelector('#modal-chakra').textContent = data.chakra || '-';

        modal.classList.remove('hidden');
        if (releaseModalTrap) { releaseModalTrap(); releaseModalTrap = null; }
        if (window.SafeUI?.trapFocus) releaseModalTrap = window.SafeUI.trapFocus(modal, closeDetailModal);
    };

    const renderLibraryCards = (filter = 'all') => {
        const grid = container.querySelector('#library-grid');
        grid.innerHTML = '';
        let delayCounter = 0;

        fullDeckData.forEach(c => {
            let match = false;
            if (filter === 'all') match = true;
            else if (filter === 'major' && c.type === 'major') match = true;
            else if (filter === 'court' && c.type === 'court') match = true;
            else if (filter === 'wands' && c.id.startsWith('wa')) match = true;
            else if (filter === 'cups' && c.id.startsWith('cu')) match = true;
            else if (filter === 'swords' && c.id.startsWith('sw')) match = true;
            else if (filter === 'pentacles' && c.id.startsWith('pe')) match = true;

            if (match) {
                const el = document.createElement('div');
                el.className = 'library-card';
                el.setAttribute('role', 'button');
                el.setAttribute('tabindex', '0');
                el.style.animationDelay = `${Math.min(delayCounter * 20, 300)}ms`;
                const cardInfo = locCard(c.id) || { name: getCardEngName(c.id) };
                el.setAttribute('aria-label', cardInfo.name);
                el.innerHTML = `<img src="./images/tarot/${c.file}" alt="${escapeHTML(cardInfo.name)}" loading="lazy">`;
                el.onclick = () => showDetail(c.id, false, false);
                el.addEventListener('keydown', (ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); showDetail(c.id, false, false); }
                });
                grid.appendChild(el);
                delayCounter++;
            }
        });
    };

    const renderKnowledge = () => {
        const grid = container.querySelector('#knowledge-grid');
        grid.innerHTML = '';

        Object.values(tarotKnowledgeBase).forEach(section => {
            const card = document.createElement('div');
            card.className = 'knowledge-card';

            let contentHTML = '';
            if (section.subType === 'grid') {
                contentHTML = `<div class="k-sub-grid">
                    ${section.items.map(sub => `
                        <div class="k-sub-card">
                            <div class="k-sub-title">${sub.rank || sub.title}</div>
                            <div class="k-sub-desc">${sub.desc} ${sub.archetype ? `<br><small>${L('原型', 'Archetype')}: ${sub.archetype}</small>` : ''}</div>
                        </div>
                    `).join('')}
                </div>`;
            } else {
                contentHTML = section.items.map(item => `
                    <div class="k-item">
                        <div class="k-item-title">${item.title}</div>
                        <div class="k-item-desc">${item.desc}</div>
                    </div>
                `).join('');
            }

            card.innerHTML = `
                <button type="button" class="k-header" style="width:100%;border:none;font-family:inherit;text-align:left;" aria-expanded="false">
                    <div class="k-main-title">${section.title}</div>
                    <div class="k-icon">▼</div>
                </button>
                <div class="k-body">
                    <div class="k-content-pad">
                        ${section.desc ? `<p style="margin-bottom:20px; color:var(--text-sub); font-size:0.9rem;">${section.desc}</p>` : ''}
                        ${contentHTML}
                    </div>
                </div>
            `;

            card.querySelector('.k-header').onclick = () => {
                const isActive = card.classList.contains('active');
                grid.querySelectorAll('.knowledge-card').forEach(c => {
                    c.classList.remove('active');
                    c.querySelector('.k-header')?.setAttribute('aria-expanded', 'false');
                });
                if (!isActive) {
                    card.classList.add('active');
                    card.querySelector('.k-header')?.setAttribute('aria-expanded', 'true');
                }
            };
            grid.appendChild(card);
        });
    };

    const renderJournal = () => {
        const list = container.querySelector('#journal-list');
        list.innerHTML = '';

        const parseKeyDate = (k) => {
            const p = k.split('_');
            const tsTail = Number(p[p.length - 1]);
            if (p.length >= 6 && Number.isFinite(tsTail) && tsTail > 1000000000000) return tsTail;
            const y = Number(p[2]) || 0, m = Number(p[3]) || 1, d = Number(p[4]) || 1;
            return Date.UTC(y, Math.max(0, m - 1), d);
        };
        const keys = SafeStorage.keys('tarot_journal_').sort((a, b) => parseKeyDate(b) - parseKeyDate(a));

        if (keys.length === 0) {
            list.innerHTML = `<div class="j-empty">${L('還沒有寫過日記喔，快去試試「今日運勢」吧！', 'No journal entries yet—try a Daily Energy draw!')}</div>`;
            return;
        }

        const entriesHtml = [];
        keys.forEach(key => {
            const valRaw = SafeStorage.getText(key, '');
            if (!valRaw) return;

            let text = '';
            let cards = [];
            try {
                const parsed = JSON.parse(valRaw);
                if (typeof parsed === 'object' && parsed !== null) {
                    text = parsed.text || '';
                    cards = parsed.cards || [];
                } else { text = valRaw; }
            } catch (e) { text = valRaw; }

            const parts = key.split('_');
            const dateStr = `${parts[2]} / ${parts[3]} / ${parts[4]}`;
            const safeCards = Array.isArray(cards) ? cards.filter(c => c && isValidCardFile(c.file)) : [];
            let imgHtml = '', namesHtml = '';

            if (safeCards.length > 0) {
                if (safeCards.length === 1) {
                    const c = safeCards[0];
                    const cInfo = locCard(c.id);
                    const cName = (cInfo && cInfo.name) || getCardEngName(c.id);
                    imgHtml = `<img class="j-card-img" src="./images/tarot/${escapeHTML(c.file)}" alt="${escapeHTML(cName)}" style="width:100px; transform: ${c.isReversed ? 'rotate(180deg)' : 'none'}" data-jcard-id="${escapeHTML(c.id)}" data-jcard-rev="${c.isReversed ? '1' : '0'}">`;
                } else {
                    imgHtml = `<div class="j-img-grid">
                        ${safeCards.map(c => {
                            const cInfo = locCard(c.id);
                            const cName = (cInfo && cInfo.name) || getCardEngName(c.id);
                            return `<img class="j-card-img" src="./images/tarot/${escapeHTML(c.file)}" alt="${escapeHTML(cName)}" style="transform: ${c.isReversed ? 'rotate(180deg)' : 'none'}" data-jcard-id="${escapeHTML(c.id)}" data-jcard-rev="${c.isReversed ? '1' : '0'}">`;
                        }).join('')}
                    </div>`;
                }
                namesHtml = safeCards.map(c => {
                    const info = locCard(c.id) || { name: L('未知牌卡', 'Unknown Card') };
                    return `${escapeHTML(info.name)} ${c.isReversed ? L('(逆)', '(Rev)') : ''} <span>${escapeHTML(getCardEngName(c.id))}</span>`;
                }).join('<br>');
            } else {
                imgHtml = `<div class="j-card-empty">${L('無圖片', 'No Image')}</div>`;
                namesHtml = L('未記錄牌卡', 'No Cards Saved');
            }

            entriesHtml.push(`
                <div class="journal-entry">
                    <div class="j-left">${imgHtml}</div>
                    <div class="j-right">
                        <div class="j-meta-header" style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                             <div>
                                 <div class="j-date">${escapeHTML(dateStr)}</div>
                                 <div class="j-card-names">${namesHtml}</div>
                             </div>
                             <button type="button" class="filter-btn" style="padding:4px 10px;font-size:0.74rem;" data-jdel-key="${escapeHTML(key)}" aria-label="${L('刪除此筆塔羅日記', 'Delete this Tarot journal entry')}" title="${L('刪除日記', 'Delete entry')}">${ico('trash', 12)}</button>
                        </div>
                        <div class="j-text">${escapeHTML(text)}</div>
                    </div>
                </div>
            `);
        });
        list.innerHTML = entriesHtml.join('');
        list.querySelectorAll('[data-jcard-id]').forEach((imgEl) => {
            imgEl.setAttribute('role', 'button');
            imgEl.setAttribute('tabindex', '0');
            imgEl.onclick = () => showDetail(imgEl.dataset.jcardId, imgEl.dataset.jcardRev === '1', false);
            imgEl.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); showDetail(imgEl.dataset.jcardId, imgEl.dataset.jcardRev === '1', false); }
            });
        });
        list.querySelectorAll('[data-jdel-key]').forEach((delBtn) => {
            delBtn.onclick = async () => {
                const ok = await window.SafeUI.confirm({
                    title: L('刪除塔羅日記', 'Delete Tarot Entry'),
                    body: L('確定要刪除這筆塔羅日記嗎？刪除後無法復原。', 'Delete this Tarot journal entry? This cannot be undone.'),
                    confirmLabel: L('確定刪除', 'Delete'),
                    cancelLabel: L('保留', 'Keep'),
                    danger: true
                });
                if (!ok) return;
                SafeStorage.remove(delBtn.dataset.jdelKey);
                renderJournal();
            };
        });
    };

    const switchLibTab = (tabName) => {
        state.libTab = tabName;
        container.querySelectorAll('.lib-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));

        const cardGrid = container.querySelector('#library-grid');
        const kGrid = container.querySelector('#knowledge-grid');
        const jList = container.querySelector('#journal-list');
        const filters = container.querySelector('#lib-card-filters');

        cardGrid.classList.add('hidden'); kGrid.classList.add('hidden'); jList.classList.add('hidden'); filters.classList.add('hidden');

        if (tabName === 'cards') {
            cardGrid.classList.remove('hidden');
            filters.classList.remove('hidden');
            container.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
            renderLibraryCards('all');
        } else if (tabName === 'knowledge') {
            kGrid.classList.remove('hidden');
            renderKnowledge();
        } else if (tabName === 'journal') {
            jList.classList.remove('hidden');
            renderJournal();
        }
    };

    const toggleLibrary = () => {
        if (state.mode === 'reading') {
            handleNavigation('library');
            switchLibTab('cards');
        } else {
            if (navStack.length > 1) {
                navStack.pop();
                handleNavigation(navStack[navStack.length - 1] || 'step-theme', false);
            } else {
                handleNavigation('step-theme', false);
            }
        }
    };

    container.querySelector('#btn-floating-library').onclick = toggleLibrary;
    container.querySelector('#btn-back-theme').onclick = () => handleNavigation('step-theme');
    container.querySelector('#btn-restart').onclick = () => handleNavigation('step-theme');

    container.querySelectorAll('.lib-tab').forEach(btn => btn.onclick = (e) => switchLibTab(e.target.dataset.tab));

    container.querySelectorAll('.filter-btn').forEach(btn => {
        btn.onclick = (e) => {
            container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderLibraryCards(e.target.dataset.filter);
        };
    });

    let releaseModalTrap = null;
    const closeDetailModal = () => {
        container.querySelector('#card-detail-modal')?.classList.add('hidden');
        if (releaseModalTrap) { releaseModalTrap(); releaseModalTrap = null; }
    };
    container.querySelector('.close-modal').onclick = closeDetailModal;
    container.querySelector('#card-detail-modal').onclick = (e) => {
        if (e.target === container.querySelector('#card-detail-modal')) closeDetailModal();
    };

    container.querySelector('#btn-save-journal').onclick = () => {
        const d = new Date();
        const key = state.activeJournalKey || `tarot_journal_${d.getFullYear()}_${d.getMonth() + 1}_${d.getDate()}_${state.theme}_${Date.now()}`;
        state.activeJournalKey = key;
        const text = container.querySelector('#journal-input').value;
        const dataToSave = { text, theme: state.theme, cards: state.currentResultCards || [] };
        const saved = SafeStorage.setJSON(key, dataToSave);
        if (saved) window.SafeSanctuary?.recordActivity({ featureId: 'tarot', labelZh: '塔羅心靈日記', labelEn: 'Tarot Journal', dewdrops: 2 });
        const msg = container.querySelector('#save-msg');
        msg.innerHTML = saved
            ? `${ico('check', 14)} ${L('已保存日記', 'Saved!')}`
            : L('儲存空間已滿，無法保存', 'Storage full');
        scheduleTarot(() => { if (msg) msg.innerHTML = ''; }, 2000);
    };

    renderThemes();
};
