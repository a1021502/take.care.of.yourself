/*
 * Safe Space - Feature: SOS Safety Net (20x Bilingual & Time-Locked Future Letters Edition)
 * Region Switcher (TW/HK/SG-MY/JP/US) + 3-Step Panic Stabilization Pod +
 * 5-4-3-2-1 Grounding Lighthouse + EMDR Butterfly Hug 2.0 + Quick SOS Templates + Trusted Contacts +
 * 3 Wax-Sealed Comfort Letters + Scheduled Time-Locked Future Letters (.ics phone alarm + browser Notification + mailto:) +
 * Full 6-Step Stanley-Brown Safety Plan + Dough-Illustrated Safety Pocket Card PNG Export.
 */

renderers.renderSos = (container) => {
    const STORE_KEY = 'safeSpaceSosPlanV2';
    const LEGACY_KEY = 'safeSpaceSosPlan';
    const FUTURE_KEY = 'safeSpaceFutureLettersV1';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;

    const REGIONS = {
        TW: {
            label: L('台灣', 'Taiwan'),
            note: L('撥通不知道怎麼開口？照唸就好：「你好，我現在心情很亂、有點撐不住，可以陪我說說話嗎？」', 'Not sure what to say? Read this: "Hi, I feel overwhelmed right now and could really use someone to talk with."'),
            lines: [
                { num: '1925', lbl: L('安心專線 24h', '1925 Care 24h') },
                { num: '1995', lbl: L('生命線 24h', 'Lifeline 24h') },
                { num: '1980', lbl: L('張老師專線', 'Teacher Chang') },
                { num: '119', lbl: L('緊急救護', 'Emergency') }
            ]
        },
        HK: {
            label: L('香港', 'Hong Kong'),
            note: L('香港 24 小時免費支援，亦可搜尋「Open 噏」使用純文字線上輔導。', 'Free 24/7 Hong Kong support; text chat also available via OpenUp.'),
            lines: [
                { num: '18111', lbl: L('情緒通 24h', '18111 24h') },
                { num: '23892222', lbl: L('撒瑪利亞', 'Samaritans') },
                { num: '23820000', lbl: L('防止自殺會', 'SPS 24h') },
                { num: '999', lbl: L('緊急求助', 'Emergency') }
            ]
        },
        SGMY: {
            label: L('新馬', 'SG / MY'),
            note: L('新加坡 SOS 24h (1-767) 與馬來西亞 Befrienders 24h (03-7627-2929) 皆完全保密。', 'Confidential 24/7 care via SOS Singapore (1-767) & Befrienders Malaysia (03-7627-2929).'),
            lines: [
                { num: '1767', lbl: L('新加坡 SOS', 'SOS SG') },
                { num: '0376272929', lbl: L('大馬 Befrienders', 'Befrienders MY') },
                { num: '995', lbl: L('新加坡救護', 'SG Emerg.') },
                { num: '999', lbl: L('大馬緊急', 'MY Emerg.') }
            ]
        },
        JP: {
            label: L('日本', 'Japan'),
            note: L('よりそいホットライン（0120-279-338）24 時間無料，另支援多語種轉接。', 'Yorisoi Hotline (0120-279-338, 24/7 free multilingual support) & TELL Lifeline.'),
            lines: [
                { num: '0120279338', lbl: 'よりそい 24h' },
                { num: '0570064556', lbl: L('こころの健康', 'Kokoro Line') },
                { num: '0357740992', lbl: 'TELL EN' },
                { num: '119', lbl: L('緊急救急', 'Emergency') }
            ]
        },
        US: {
            label: L('美國', 'US / Global'),
            note: L('可直撥 988 或傳簡訊 HOME 至 741741 獲得 24h 免費文字危機輔導。', 'Call or text 988 (24/7 Suicide & Crisis Lifeline) or text HOME to 741741.'),
            lines: [
                { num: '988', lbl: 'Crisis 24h' },
                { num: '741741', lbl: 'Text HOME', sms: 'HOME' },
                { num: '18009506264', lbl: 'NAMI Line' },
                { num: '911', lbl: 'Emergency' }
            ]
        }
    };

    const GROUNDING_STEPS = [
        { n: 5, sense: L('看見 5 個東西', '5 Things You See'), tip: L('環顧四周的物品或顏色', 'Look around for shapes or colors'), ph: L('例：米白牆壁、綠茶杯…', 'e.g., cream wall, tea mug…') },
        { n: 4, sense: L('觸碰 4 種感覺', '4 Things You Feel'), tip: L('雙腳踩地、衣物或椅背', 'Feet on floor, blanket, chair'), ph: L('例：涼涼桌面、軟棉被…', 'e.g., cool desk, soft sleeve…') },
        { n: 3, sense: L('聽見 3 個聲音', '3 Things You Hear'), tip: L('環境聲或自己的呼吸聲', 'Ambient hum or your own breath'), ph: L('例：風扇聲、遠處車聲…', 'e.g., fan hum, distant traffic…') },
        { n: 2, sense: L('聞到 2 種氣味', '2 Things You Smell'), tip: L('空氣、茶香或衣物味道', 'Fresh air, soap, tea aroma'), ph: L('例：肥皂味、微微咖啡香…', 'e.g., mild soap, warm tea…') },
        { n: 1, sense: L('給自己 1 個溫柔動作', '1 Gentle Act for Yourself'), tip: L('喝口水或開始蝴蝶擁抱', 'Sip water or cross arms gently'), ph: L('例：雙手輕拍肩膀…', 'e.g., gentle shoulder tap…') }
    ];

    const DEFAULT_TEXTS = [
        { level: L('輕度陪伴', 'Gentle Check-in'), text: L('嗨，我今天狀態有點低落，不需要給建議，方便回我一句話或傳張貼圖陪我一下嗎？', 'Hey, feeling a bit low today. No advice needed—could you send a quick hi or sticker to keep me company?') },
        { level: L('中度恐慌', 'Anxious / Panic'), text: L('我現在有點焦慮恐慌、腦袋很亂，方便跟我聊聊日常小事幫我轉移一下注意力嗎？', 'My mind is racing and I feel pretty anxious right now. Could we chat about something small and ordinary to help me ground?') },
        { level: L('緊急求助', 'Urgent Support'), text: L('我現在狀態很不好、覺得快撐不住了，請問你現在方便通個電話或在身邊陪我一下嗎？', 'I am having a really hard time right now and struggling to cope. Are you free for a quick call or to stay with me for a bit?') },
        { level: L('禮貌暫離', 'Need Recharge'), text: L('不好意思，我今天的心理電量先耗盡了，需要先安靜休息一下，等我恢復一點再好好回覆你。', 'My social battery is running empty today—I need some quiet rest and will reply warmly once I recharge.') },
        { level: L('需要空間', 'Gentle Space'), text: L('謝謝你關心我，我現在有點容易被淹沒，給我一點獨處冷靜的時間就好，沒事的。', 'Thank you for caring about me. I feel a bit overloaded right now and just need a little quiet solo space to settle.') },
        { level: L('純粹傾聽', 'Just Listen'), text: L('我現在不想解決問題，可以麻煩你單純聽我講三分鐘、最後跟我說聲辛苦了就好嗎？', 'I do not need solutions right now—could you just listen for three minutes and remind me I am doing okay?') }
    ];

    const LETTER_THEMES = [
        {
            id: 'overwhelmed', label: L('撐不下去時', 'Overwhelmed'),
            def: L('親愛的你，如果你打開了這封信，代表此刻真的非常辛苦。請記得：這陣情緒海浪一定會退去，你不需要現在把所有問題解決，只要先呼吸、喝口水、撥打畫面上方的免費安心熱線或找信任的人，安然度過這十分鐘就已經非常勇敢了。', 'Dear you, if you opened this letter, this moment must feel truly heavy. Remember: every emotional wave eventually crests and recedes. You do not have to solve everything tonight—just breathe, sip water, reach out, and get through the next ten minutes.')
        },
        {
            id: 'selfblame', label: L('非常自責時', 'Self-Blame'),
            def: L('此刻內在批判的聲音一定很大聲吧。但犯錯或狀態不好並不等於你是一個糟糕的人。你只是在當下用盡了當時能拿出的所有力氣。試著像安慰最好的朋友那樣，把手放胸口對自己說：這一次沒關係，我還在學。', 'Your inner critic sounds loud right now, yet making a mistake or having a hard day never means you are broken. You did what you could with the stamina you had. Rest a hand on your chest and whisper as you would to a dear friend: it is okay—I am still learning.')
        },
        {
            id: 'lonely', label: L('感到孤單時', 'Lonely'),
            def: L('覺得全世界只剩自己一個人的夜晚特別漫長。就算現在感覺孤單，你依然值得被好好接住與對待。你以前走過很多看似過不去的暗夜，今天也一樣，先把燈留著、替自己蓋好被子，明天我們再慢慢走。', 'Nights that feel isolating stretch long. Even when loneliness whispers otherwise, you remain worthy of warmth and care. You have crossed dark nights before; keep a soft lamp on, pull up a warm blanket, and take tomorrow one gentle step at a time.')
        }
    ];

    const toLocalInput = (d) => {
        const p = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
    };
    const defaultUnlockInput = () => {
        const d = new Date(Date.now() + 7 * 86400e3);
        d.setSeconds(0, 0);
        return toLocalInput(d);
    };
    const formatCountdown = (ts) => {
        const diff = ts - Date.now();
        if (diff <= 0) return L('時間已到 · 可拆封', 'Unlocked · Ready to read');
        const m = Math.floor(diff / 60000);
        const days = Math.floor(m / 1440);
        const hrs = Math.floor((m % 1440) / 60);
        if (days > 0) return L(`倒數 ${days} 天 ${hrs} 小時`, `${days}d ${hrs}h left`);
        if (hrs > 0) return L(`倒數 ${hrs} 小時 ${m % 60} 分`, `${hrs}h ${m % 60}m left`);
        return L(`倒數 ${Math.max(1, m)} 分鐘`, `${Math.max(1, m)}m left`);
    };
    const downloadICS = (letter) => {
        const dt = new Date(letter.unlockAt);
        const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
        const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
        const summary = L(`平安空間 · 拆開寄給未來的信：${letter.title}`, `Safe Space · Open Future Letter: ${letter.title}`);
        const privateNote = L(
            '約定時間到了！請打開「平安空間 -> 安全網 SOS -> 寄給未來的信」拆封這封過去留給自己的悄悄話。（為守護隱私，行事曆不含信件內文）',
            'Your scheduled letter has arrived! Open Safe Space -> Safety Net SOS -> Future Letters to unseal it privately. (Letter body omitted from calendar for privacy.)'
        );
        const ics = [
            'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Safe Space//Future Letter//EN',
            'BEGIN:VEVENT', `UID:safespace-fl-${letter.id}@safespace.local`,
            `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(dt)}`, `DTEND:${fmt(new Date(dt.getTime() + 15 * 60000))}`,
            `SUMMARY:${esc(summary)}`, `DESCRIPTION:${esc(privateNote)}`,
            'BEGIN:VALARM', 'TRIGGER:-PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${esc(summary)}`, 'END:VALARM',
            'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `safe-space-future-letter-${letter.id}.ics`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    };
    const makeMailto = (letter) => {
        const to = encodeURIComponent(letter.email || '');
        const when = new Date(letter.unlockAt).toLocaleString(isEn() ? 'en-US' : 'zh-TW');
        const subj = encodeURIComponent(L(`【平安空間・寄給未來的信】${letter.title}`, `[Safe Space Future Letter] ${letter.title}`));
        const body = encodeURIComponent(`${letter.body}\n\n(${L('約定開啟時間：', 'Scheduled for: ')}${when})`);
        return `mailto:${to}?subject=${subj}&body=${body}`;
    };

    const loadPlan = () => {
        const v2 = SafeStorage.getJSON(STORE_KEY, null);
        if (v2 && v2.letters) return v2;
        const v1 = SafeStorage.getJSON(LEGACY_KEY, {});
        return {
            region: isEn() ? 'US' : 'TW',
            contacts: Array.isArray(v1.contacts) ? v1.contacts : [],
            customTexts: [],
            signals: v1.signals || '',
            coolDown: v1.coolDown || '',
            safePlace: v1.safePlace || '',
            askPeople: '',
            proInfo: '',
            safeEnv: '',
            letters: {
                overwhelmed: { text: v1.letter || '', isDefault: !v1.letter, sealed: true },
                selfblame: { text: '', isDefault: true, sealed: true },
                lonely: { text: '', isDefault: true, sealed: true }
            }
        };
    };

    const isSosSandbox = Boolean(window.SafePrivacyLock && typeof window.SafePrivacyLock.isSosOnlyLocked === 'function' && window.SafePrivacyLock.isSosOnlyLocked());
    const initTab = isSosSandbox ? 'ground' : (window.__SAFE_SOS_INITIAL_TAB__ || window.__sosInitialTab || 'ground');
    window.__SAFE_SOS_INITIAL_TAB__ = null;
    window.__sosInitialTab = null;

    let state = {
        tab: initTab,
        litBeads: new Set(),
        senseNotes: {},
        butterflyOn: false,
        butterflySpeedMs: 1100,
        butterflyTimbre: 'soft',
        butterflySide: 'L',
        butterflyTaps: 0,
        letterTab: 'overwhelmed',
        editingLetter: false,
        podStep: 1,
        plan: loadPlan(),
        futureLetters: SafeStorage.getJSON(FUTURE_KEY, []),
        flDatetime: defaultUnlockInput(),
        flEmail: ''
    };

    let butterflyTimer = null;
    let podTimer = null;
    let podAnchorTimer = null;
    let podBfTimer = null;
    let harborRaf = null;
    let podCanvasRaf = null;
    let podRipples = [];
    let podBfSide = null;

    const savePlan = () => SafeStorage.setJSON(STORE_KEY, state.plan);

    const playCalmPulse = (freq = 320, pan = 0, timbre = 'soft') => {
        window.SafeAudio?.tone({
            freq, pan,
            type: timbre === 'marimba' ? 'triangle' : 'sine',
            vol: timbre === 'marimba' ? 0.11 : 0.085,
            attack: timbre === 'marimba' ? 0.01 : 0.04,
            dur: timbre === 'marimba' ? 0.25 : 0.42
        });
    };

    const stopButterfly = () => {
        state.butterflyOn = false;
        if (butterflyTimer) { clearInterval(butterflyTimer); butterflyTimer = null; }
        container.querySelector('#sos-wing-l')?.classList.remove('pulse');
        container.querySelector('#sos-wing-r')?.classList.remove('pulse');
        const btn = container.querySelector('#sos-bf-toggle');
        if (btn) btn.textContent = L('啟動蝴蝶擁抱節拍', 'Start Butterfly Hug Pulse');
    };

    const startButterfly = () => {
        stopButterfly();
        state.butterflyOn = true;
        state.butterflyTaps = 0;
        container.querySelector('#sos-bf-checkin')?.classList.remove('show');
        const btn = container.querySelector('#sos-bf-toggle');
        if (btn) btn.textContent = L('暫停節拍（0 / 24 拍）', 'Pause Pulse (0 / 24)');

        const tick = () => {
            if (!state.butterflyOn) return;
            state.butterflyTaps++;
            const isLeft = state.butterflySide === 'L';
            container.querySelector('#sos-wing-l')?.classList.toggle('pulse', isLeft);
            container.querySelector('#sos-wing-r')?.classList.toggle('pulse', !isLeft);
            const fL = state.butterflyTimbre === 'marimba' ? 392.00 : 261.63;
            const fR = state.butterflyTimbre === 'marimba' ? 440.00 : 293.66;
            playCalmPulse(isLeft ? fL : fR, isLeft ? -0.78 : 0.78, state.butterflyTimbre);
            window.triggerHaptic?.(14);
            state.butterflySide = isLeft ? 'R' : 'L';
            if (btn) btn.textContent = L(`暫停節拍（${state.butterflyTaps} / 24 拍）`, `Pause Pulse (${state.butterflyTaps} / 24)`);
            if (state.butterflyTaps >= 24) {
                stopButterfly();
                container.querySelector('#sos-bf-checkin')?.classList.add('show');
            }
        };
        tick();
        butterflyTimer = setInterval(tick, state.butterflySpeedMs);
    };

    const updateLighthouseVisual = () => {
        const ratio = state.litBeads.size / 15;
        const beam = container.querySelector('#sos-beam-poly');
        const sun = container.querySelector('#sos-dawn-sun');
        const wave = container.querySelector('#sos-wave-path');
        const row = container.querySelector('#sos-lh-row');
        const status = container.querySelector('#sos-ground-status');
        if (beam) beam.setAttribute('opacity', (0.14 + ratio * 0.8).toFixed(2));
        if (sun) sun.setAttribute('opacity', Math.max(0, (ratio - 0.35) * 1.4).toFixed(2));
        if (wave) {
            const amp = Math.max(1, 10 - ratio * 8.5);
            wave.setAttribute('d', `M8 75 Q26 ${75 - amp} 45 75 T82 75`);
        }
        if (row) row.classList.toggle('dawn', ratio >= 0.65);
        if (status) {
            status.textContent = state.litBeads.size >= 15
                ? L('海面平靜、燈塔與晨光已完全點亮！你已穩穩回到此時此刻的安全港灣。', 'Calm waters and sunrise achieved! You are safely anchored right here in the present.')
                : L(`已點亮 ${state.litBeads.size} / 15 顆著陸星光 · 每點亮一顆，海浪就更平靜一點`, `${state.litBeads.size} / 15 grounding lights lit · Each tap calms the waves.`);
        }
    };

    const renderLifelineRegion = () => {
        const reg = REGIONS[state.plan.region] || REGIONS.TW;
        const grid = container.querySelector('#sos-lifeline-grid');
        const script = container.querySelector('#sos-script-line');
        if (grid) {
            grid.innerHTML = reg.lines.map(l => {
                const href = l.sms ? `sms:${l.num}?&body=${encodeURIComponent(l.sms)}` : `tel:${l.num}`;
                return `
                <a class="sos-call-card" href="${href}">
                    <span class="sos-call-num">${l.num}</span>
                    <span class="sos-call-lbl">${escapeHTML(l.lbl)}</span>
                </a>`;
            }).join('');
        }
        if (script) script.textContent = reg.note;
        const podCalls = container.querySelector('#sos-pod-calls');
        if (podCalls) {
            const podLines = state.plan.region === 'SG' ? reg.lines.slice(0, 2) : reg.lines.slice(0, 1);
            podCalls.innerHTML = podLines.map(l => {
                const href = l.sms ? `sms:${l.num}?&body=${encodeURIComponent(l.sms)}` : `tel:${l.num}`;
                return `<a class="sos-pill-btn" href="${href}" style="text-decoration:none;background:#A94735;border-color:#A94735;color:#FFFFFF;">${ico('phone', 13)}<span>${escapeHTML(L(`直撥 ${l.lbl} ${l.num}`, `Call ${l.lbl} ${l.num}`))}</span></a>`;
            }).join('');
        }
        container.querySelectorAll('.sos-reg-btn').forEach(b => b.classList.toggle('active', b.dataset.reg === state.plan.region));
    };

    const buildHTML = () => {
        container.innerHTML = `
            <div class="sos-app">
                <div class="sos-lifeline-bar">
                    <div class="sos-region-row">
                        <div class="sos-region-pills">
                            ${Object.entries(REGIONS).map(([k, r]) => `<button class="sos-reg-btn ${k === state.plan.region ? 'active' : ''}" data-reg="${k}">${r.label}</button>`).join('')}
                        </div>
                        <button class="sos-pod-launch" id="sos-pod-open">${ico('shield', 12)}<span>${L('一鍵恐慌急救艙', 'Panic Calm Pod')}</span></button>
                    </div>
                    <div class="sos-lifeline-grid" id="sos-lifeline-grid"></div>
                    <div class="sos-script-line" id="sos-script-line"></div>
                </div>

                <div class="sos-tabs">
                    <button type="button" class="sos-tab ${state.tab === 'ground' ? 'active' : ''}" data-tab="ground">${L('先站穩當下', 'Ground Now')}</button>
                    <button type="button" class="sos-tab ${state.tab === 'help' ? 'active' : ''}" data-tab="help" ${isSosSandbox ? 'style="display:none;"' : ''}>${L('求救與名單', 'Reach Out')}</button>
                    <button type="button" class="sos-tab ${state.tab === 'plan' ? 'active' : ''}" data-tab="plan" ${isSosSandbox ? 'style="display:none;"' : ''}>${L('安全計畫與未來信', 'Plan & Letters')}</button>
                </div>
                ${isSosSandbox ? `<div style="margin:0 2px 6px;padding:7px 11px;border-radius:12px;background:var(--sos-surface-soft);border:1px solid var(--sos-border);font-size:0.74rem;color:var(--sos-sub);display:flex;align-items:center;gap:6px;">${ico('lock', 13)}<span>${L('目前為免密碼緊急安撫沙盒：僅開放 24 小時熱線與當下著陸工具，私人安全計畫與未來信已受密碼保護。', 'No-PIN Crisis Sandbox: Hotlines & grounding are ready; private letters and personal contacts stay locked.')}</span></div>` : ''}

                <!-- Tab 1 -->
                <div class="sos-panel-scroll ${state.tab === 'ground' ? '' : 'hidden'}" id="sos-p-ground">
                    <div class="sos-card">
                        <div class="sos-card-title">
                            <span style="display:flex;align-items:center;gap:5px;">${ico('shield', 15)}<span>${L('5-4-3-2-1 感官著陸燈塔', '5-4-3-2-1 Grounding Lighthouse')}</span></span>
                            <button class="sos-pill-btn" id="sos-reset-ground" style="padding:3px 9px;font-size:0.68rem;">${L('重置燈光', 'Reset')}</button>
                        </div>
                        <div class="sos-lighthouse-row" id="sos-lh-row">
                            <canvas class="sos-harbor-canvas" id="sos-harbor-canvas"></canvas>
                            <svg id="sos-lighthouse-svg" width="78" height="72" viewBox="0 0 90 86" fill="none" style="flex-shrink:0;">
                                <circle id="sos-dawn-sun" cx="18" cy="22" r="11" fill="#F5DE93" opacity="0"/>
                                <path id="sos-wave-path" d="M8 75 Q26 65 45 75 T82 75" stroke="#6E8F9F" stroke-width="2.6" stroke-linecap="round" fill="none"/>
                                <path d="M32 72 L37 30 H49 L54 72 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.1" stroke-linejoin="round"/>
                                <rect x="35" y="44" width="16" height="8" fill="#D67D68" opacity="0.78"/>
                                <rect x="35" y="20" width="16" height="10" rx="2" fill="#F5E6C8" stroke="#5C5552" stroke-width="2"/>
                                <path d="M33 20 L43 10 L53 20 Z" fill="#D67D68" stroke="#5C5552" stroke-width="2" stroke-linejoin="round"/>
                                <circle cx="43" cy="25" r="3" fill="#D4A373"/>
                            </svg>
                            <div style="font-size:0.75rem;line-height:1.45;color:var(--sos-ink);" id="sos-ground-status"></div>
                        </div>

                        ${GROUNDING_STEPS.map((st, si) => `
                            <div class="sos-ground-step">
                                <div class="sos-ground-head">
                                    <span>${st.sense}</span>
                                    <span style="font-size:0.68rem;color:var(--sos-sub);font-weight:500;">${st.tip}</span>
                                </div>
                                <div class="sos-ground-row">
                                    <div class="sos-beads">
                                        ${Array.from({ length: st.n }, (_, bi) => {
                                            const key = `${si}_${bi}`;
                                            return `<button class="sos-bead ${state.litBeads.has(key) ? 'lit' : ''}" data-bead="${key}">${bi + 1}</button>`;
                                        }).join('')}
                                    </div>
                                    <input type="text" class="sos-sense-note" data-snote="${si}" placeholder="${escapeHTML(st.ph)}" maxlength="24">
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="sos-card">
                        <div class="sos-card-title">
                            <span style="display:flex;align-items:center;gap:5px;">${ico('heartFilled', 15)}<span>${L('EMDR 蝴蝶擁抱雙側穩定', 'EMDR Butterfly Hug')}</span></span>
                            <div style="display:flex;gap:4px;flex-wrap:wrap;">
                                <button class="sos-pill-btn ${state.butterflySpeedMs === 1500 ? 'active' : ''}" data-bf-spd="1500" style="padding:2px 7px;font-size:0.66rem;">${L('極慢', 'Slow')}</button>
                                <button class="sos-pill-btn ${state.butterflySpeedMs === 1100 ? 'active' : ''}" data-bf-spd="1100" style="padding:2px 7px;font-size:0.66rem;">${L('穩定', 'Steady')}</button>
                                <button class="sos-pill-btn ${state.butterflySpeedMs === 850 ? 'active' : ''}" data-bf-spd="850" style="padding:2px 7px;font-size:0.66rem;">${L('輕柔', 'Light')}</button>
                                <button class="sos-pill-btn" id="sos-bf-timbre" style="padding:2px 7px;font-size:0.66rem;">${L('音色：柔和', 'Tone: Soft')}</button>
                            </div>
                        </div>
                        <div style="font-size:0.75rem;color:var(--sos-sub);line-height:1.45;">
                            ${L('雙手交叉輕放肩膀，戴上耳機有左右立體聲交替引導；每完成 24 下會溫柔暫停讓你核對呼吸。', 'Cross hands gently over shoulders; headphones give stereo left-right cues, pausing calmly after 24 taps.')}
                        </div>
                        <div class="sos-butterfly-stage">
                            <div class="sos-wing-lamp" id="sos-wing-l"><span>${L('左肩', 'Left')}</span><span style="font-size:0.62rem;">${L('輕拍', 'Tap')}</span></div>
                            <svg width="64" height="64" viewBox="0 0 100 100" fill="none">
                                <path d="M50 16C30 16 12 31 12 60C12 84 26 94 50 94C74 94 88 84 88 60C88 31 70 16 50 16Z" fill="#FFFFFF" stroke="#5C5552" stroke-width="2.5"/>
                                <circle cx="28" cy="60" r="4" fill="#FFD1DC" opacity="0.9"/><circle cx="72" cy="60" r="4" fill="#FFD1DC" opacity="0.9"/>
                                <path d="M32 52 Q37 48 42 52 M58 52 Q63 48 68 52" stroke="#5C5552" stroke-width="2.4" stroke-linecap="round"/>
                                <path d="M22 72 Q50 62 72 80 M78 72 Q50 62 28 80" stroke="#7A9F6E" stroke-width="4" stroke-linecap="round"/>
                            </svg>
                            <div class="sos-wing-lamp" id="sos-wing-r"><span>${L('右肩', 'Right')}</span><span style="font-size:0.62rem;">${L('輕拍', 'Tap')}</span></div>
                        </div>
                        <div class="sos-bf-checkin" id="sos-bf-checkin">
                            ${L('已完成一組 24 下雙側穩定！先深長吐一口氣，感覺一下胸口是否鬆開了一點？需要可以再按一次繼續。', '24 gentle bilateral taps complete! Take one slow exhale and notice if your chest feels a little softer.')}
                        </div>
                        <button class="sos-pill-btn primary" id="sos-bf-toggle">${L('啟動蝴蝶擁抱節拍', 'Start Butterfly Hug Pulse')}</button>
                    </div>
                </div>

                <!-- Tab 2 -->
                <div class="sos-panel-scroll ${state.tab === 'help' ? '' : 'hidden'}" id="sos-p-help">
                    <div class="sos-card">
                        <div class="sos-card-title">${ico('copy', 14)}<span>${L('免組織語言 · 一鍵複製求救與界線句', 'One-Tap Support & Boundary Scripts')}</span></div>
                        <div id="sos-msg-list" style="display:flex;flex-direction:column;gap:7px;"></div>
                        <div style="display:flex;gap:6px;margin-top:2px;">
                            <input type="text" class="sos-input" id="sos-custom-msg" placeholder="${L('自訂一句你常用的求救或暫離訊息…', 'Add your own go-to message…')}" maxlength="80">
                            <button class="sos-pill-btn primary" id="sos-add-msg" style="flex-shrink:0;">${L('新增', 'Add')}</button>
                        </div>
                    </div>

                    <div class="sos-card">
                        <div class="sos-card-title">${ico('phone', 14)}<span>${L('我的安全守護名單（最多 4 位 · 撥號與簡訊）', 'Trusted Circle (Up to 4 · Call & SMS)')}</span></div>
                        <div id="sos-contacts-list" style="display:flex;flex-direction:column;gap:7px;"></div>
                        <div id="sos-add-contact-form" style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                                <input type="text" class="sos-input" id="sos-c-name" placeholder="${L('信任對象稱呼', 'Name')}" maxlength="16">
                                <input type="tel" class="sos-input" id="sos-c-phone" placeholder="${L('聯絡電話', 'Phone number')}" maxlength="18">
                            </div>
                            <input type="text" class="sos-input" id="sos-c-note" placeholder="${L('他平常總會怎麼安慰我（選填）', 'How they comfort you (optional)')}" maxlength="40">
                            <button class="sos-pill-btn primary" id="sos-c-add">${ico('plus', 13)}<span>${L('加入守護名單', 'Add Contact')}</span></button>
                        </div>
                    </div>
                </div>

                <!-- Tab 3 -->
                <div class="sos-panel-scroll ${state.tab === 'plan' ? '' : 'hidden'}" id="sos-p-plan">
                    <!-- Scheduled Time-Locked Future Letters Vault -->
                    <div class="sos-card">
                        <div class="sos-card-title">${ico('clock', 15)}<span>${L('寄給未來的時光信（指定時間 + 行事曆通知 + Email）', 'Time-Locked Future Letters (Alarm & Email)')}</span></div>
                        <input type="text" class="sos-input" id="sos-fl-title" placeholder="${L('信件標題（例：給一個月後的自己）', 'Letter title (e.g. For myself next month)')}" maxlength="40">
                        <textarea class="sos-textarea" id="sos-fl-body" placeholder="${L('寫下想對未來的自己說的話…', 'Write a gentle note to your future self…')}"></textarea>
                        <div class="sos-fl-presets">
                            ${[['1h', L('+1小時', '+1h')], ['1d', L('+1天', '+1d')], ['7d', L('+1週', '+1w')], ['30d', L('+1個月', '+1m')], ['90d', L('+3個月', '+3m')], ['365d', L('+1年', '+1y')]].map(([k, lbl]) =>
                                `<button type="button" class="sos-pill-btn" data-sos-flpre="${k}" style="padding:3px 9px;font-size:0.7rem;">${lbl}</button>`
                            ).join('')}
                        </div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                            <input type="datetime-local" class="sos-input" id="sos-fl-dt" aria-label="${L('解封開啟日期與時間', 'Unlock date and time')}" value="${escapeHTML(state.flDatetime)}">
                            <input type="email" class="sos-input" id="sos-fl-email" placeholder="${L('收信 Email（選填）', 'Your email (optional)')}">
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
                            <button type="button" class="sos-pill-btn" id="sos-fl-notif">${ico('bell', 12)} <span>${L('允許瀏覽器通知', 'Allow Browser Alert')}</span></button>
                            <button type="button" class="sos-pill-btn primary" id="sos-fl-seal">${ico('lock', 12)} <span>${L('封蠟排程寄出', 'Seal & Schedule')}</span></button>
                        </div>
                        <div id="sos-fl-list" style="display:flex;flex-direction:column;gap:7px;margin-top:4px;"></div>
                    </div>

                    <div class="sos-card">
                        <div class="sos-card-title">${ico('mail', 15)}<span>${L('三封火漆信 · 給不同脆弱時刻的自己', '3 Comfort Letters for Tender Moments')}</span></div>
                        <div class="sos-letter-tabs">
                            ${LETTER_THEMES.map(lt => `<button class="sos-pill-btn ${lt.id === state.letterTab ? 'active' : ''}" data-ltheme="${lt.id}" style="padding:5px 4px;font-size:0.7rem;">${lt.label}</button>`).join('')}
                        </div>
                        <div id="sos-letter-zone"></div>
                    </div>

                    <div class="sos-card">
                        <div class="sos-card-title">
                            <span style="display:flex;align-items:center;gap:5px;">${ico('shield', 15)}<span>${L('完整 6 步 Stanley-Brown 安全計畫', '6-Step Stanley-Brown Safety Plan')}</span></span>
                            <button class="sos-pill-btn primary" id="sos-export-card" style="padding:4px 10px;font-size:0.7rem;">${ico('download', 12)}<span>${L('匯出急救小卡 PNG', 'Export Card PNG')}</span></button>
                        </div>
                        <div><div style="font-size:0.73rem;font-weight:800;margin-bottom:3px;">${L('1. 我的情緒預警訊號', '1. My Warning Signs')}</div><textarea class="sos-textarea" id="sos-p-signals" placeholder="${L('呼吸變淺、不斷自責、想把自己關起來…', 'Shallow breath, looping self-criticism, withdrawing…')}">${escapeHTML(state.plan.signals || '')}</textarea></div>
                        <div><div style="font-size:0.73rem;font-weight:800;margin-bottom:3px;">${L('2. 獨自就能做的降溫策略', '2. Solo Coping Strategies')}</div><textarea class="sos-textarea" id="sos-p-cool" placeholder="${L('冰水洗臉、打開 4-7-8 呼吸、抱緊溫熱棉被…', 'Cool water splash, 4-7-8 breathing, weighted blanket…')}">${escapeHTML(state.plan.coolDown || '')}</textarea></div>
                        <div><div style="font-size:0.73rem;font-weight:800;margin-bottom:3px;">${L('3. 讓我安心的空間或轉移注意力處', '3. Safe Places & Calming Distractions')}</div><textarea class="sos-textarea" id="sos-p-safe" placeholder="${L('書桌暖黃小燈、巷口咖啡館、去超商散步…', 'Warm desk lamp, neighborhood cafe, quiet walk…')}">${escapeHTML(state.plan.safePlace || '')}</textarea></div>
                        <div><div style="font-size:0.73rem;font-weight:800;margin-bottom:3px;">${L('4. 可以求助的親友名單與聯絡方式', '4. Trusted People to Contact')}</div><textarea class="sos-textarea" id="sos-p-people" placeholder="${L('好友小安、姐姐、同組夥伴…', 'Close friend, sibling, supportive colleague…')}">${escapeHTML(state.plan.askPeople || '')}</textarea></div>
                        <div><div style="font-size:0.73rem;font-weight:800;margin-bottom:3px;">${L('5. 專業諮商／醫療資源備忘', '5. Professional & Crisis Contacts')}</div><textarea class="sos-textarea" id="sos-p-pro" placeholder="${L('心理師姓名、身心科診所電話、1925…', 'Therapist, clinic number, 988 / 1925…')}">${escapeHTML(state.plan.proInfo || '')}</textarea></div>
                        <div><div style="font-size:0.73rem;font-weight:800;margin-bottom:3px;">${L('6. 讓環境更安全的方法 ＆ 留住我的一件小事', '6. Making My Space Safer & One Reason to Stay')}</div><textarea class="sos-textarea" id="sos-p-env" placeholder="${L('把危險物品收遠、家裡貓咪還在等我餵罐頭…', 'Keep space gentle & safe, my pet waiting for dinner…')}">${escapeHTML(state.plan.safeEnv || '')}</textarea></div>
                    </div>
                </div>

                <!-- Full-Screen Panic Stabilization Pod -->
                <div class="sos-pod-overlay" id="sos-pod-overlay">
                    <canvas class="sos-pod-canvas" id="sos-pod-canvas"></canvas>
                    <div class="sos-pod-top">
                        <div class="sos-pod-steps">
                            <div class="sos-pod-dot" id="sos-pd-1"></div>
                            <div class="sos-pod-dot" id="sos-pd-2"></div>
                            <div class="sos-pod-dot" id="sos-pd-3"></div>
                        </div>
                        <button class="sos-pill-btn" id="sos-pod-close" style="background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.22);color:#FFFFFF;">${ico('close', 13)}<span>${L('離開急救艙', 'Exit Pod')}</span></button>
                    </div>
                    <div class="sos-pod-center" id="sos-pod-center"></div>
                    <div class="sos-pod-footer" id="sos-pod-footer" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;width:100%;">
                        <span id="sos-pod-calls" style="display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:center;"></span>
                        <button class="sos-pill-btn primary" id="sos-pod-next">${L('下一步引導', 'Next Step')}</button>
                    </div>
                </div>
            </div>
        `;
    };

    const stopPodTimers = () => {
        clearInterval(podTimer); podTimer = null;
        clearInterval(podAnchorTimer); podAnchorTimer = null;
        clearInterval(podBfTimer); podBfTimer = null;
        podBfSide = null;
        container.querySelector('#sos-pod-wl')?.classList.remove('pulse');
        container.querySelector('#sos-pod-wr')?.classList.remove('pulse');
    };

    const startHarborCanvas = () => {
        const cv = container.querySelector('#sos-harbor-canvas');
        if (!cv) return;
        const c2d = cv.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const loop = (now) => {
            const groundTab = container.querySelector('#sos-p-ground');
            const podOpen = container.querySelector('#sos-pod-overlay')?.classList.contains('open');
            if (document.hidden || podOpen || (groundTab && groundTab.classList.contains('hidden'))) {
                if (!window.SafeFX?.prefersReducedMotion?.()) harborRaf = requestAnimationFrame(loop);
                return;
            }
            const w = cv.clientWidth || 320, h = cv.clientHeight || 86;
            if (cv.width !== Math.floor(w * dpr) || cv.height !== Math.floor(h * dpr)) {
                cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
                c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            c2d.clearRect(0, 0, w, h);
            const calm = state.litBeads.size / 15;
            const sweep = Math.sin(now * 0.0012) * 0.18;
            let beamX = 54, beamY = 24;
            const lhSvg = container.querySelector('#sos-lighthouse-svg');
            if (lhSvg) {
                const cvR = cv.getBoundingClientRect();
                const svgR = lhSvg.getBoundingClientRect();
                if (svgR.width > 0 && cvR.width > 0) {
                    beamX = (svgR.left - cvR.left) + svgR.width * (43 / 90);
                    beamY = (svgR.top - cvR.top) + svgR.height * (25 / 86);
                }
            }
            c2d.save();
            const bg = c2d.createLinearGradient(beamX, beamY, w, beamY + sweep * 120);
            bg.addColorStop(0, `rgba(245, 222, 147, ${0.14 + calm * 0.32})`);
            bg.addColorStop(1, 'rgba(245, 222, 147, 0)');
            c2d.fillStyle = bg;
            c2d.beginPath(); c2d.moveTo(beamX, beamY); c2d.lineTo(w, Math.max(0, beamY - 22) + sweep * 90); c2d.lineTo(w, beamY + 30 + sweep * 90); c2d.closePath(); c2d.fill();
            c2d.restore();
            const amp = 7.5 - calm * 5.8;
            for (let l = 0; l < 2; l++) {
                c2d.beginPath(); c2d.moveTo(0, h);
                for (let x = 0; x <= w; x += 12) {
                    const y = h - 14 - l * 6 + Math.sin(x * 0.045 + now * (0.003 - calm * 0.0016) + l * 2) * amp;
                    c2d.lineTo(x, y);
                }
                c2d.lineTo(w, h); c2d.closePath();
                c2d.fillStyle = calm > 0.6
                    ? (l === 0 ? 'rgba(122, 159, 110, 0.2)' : 'rgba(212, 163, 115, 0.16)')
                    : (l === 0 ? 'rgba(110, 143, 159, 0.24)' : 'rgba(72, 92, 112, 0.16)');
                c2d.fill();
            }
            if (!window.SafeFX?.prefersReducedMotion?.()) harborRaf = requestAnimationFrame(loop);
        };
        harborRaf = requestAnimationFrame(loop);
    };

    const startPodCanvas = () => {
        if (podCanvasRaf) cancelAnimationFrame(podCanvasRaf);
        const cv = container.querySelector('#sos-pod-canvas');
        if (!cv) return;
        const c2d = cv.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const flakes = Array.from({ length: 28 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.5, vy: 0.002 + Math.random() * 0.003, ph: Math.random() * 6.28 }));
        const loop = (now) => {
            const ov = container.querySelector('#sos-pod-overlay');
            if (!ov || !ov.classList.contains('open')) { podCanvasRaf = null; return; }
            if (document.hidden) { podCanvasRaf = requestAnimationFrame(loop); return; }
            const w = cv.clientWidth || 360, h = cv.clientHeight || 560;
            if (cv.width !== Math.floor(w * dpr) || cv.height !== Math.floor(h * dpr)) {
                cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
                c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            c2d.clearRect(0, 0, w, h);
            if (state.podStep === 1) {
                for (let i = podRipples.length - 1; i >= 0; i--) {
                    const rp = podRipples[i]; rp.r += 2.6; rp.life -= 0.018;
                    if (rp.life <= 0) { podRipples.splice(i, 1); continue; }
                    c2d.strokeStyle = `rgba(155, 197, 139, ${rp.life * 0.65})`;
                    c2d.lineWidth = 2.4;
                    c2d.beginPath(); c2d.arc(w / 2, h / 2, rp.r, 0, Math.PI * 2); c2d.stroke();
                }
            } else if (state.podStep === 2) {
                flakes.forEach(f => {
                    f.y += f.vy; if (f.y > 1.04) { f.y = -0.04; f.x = Math.random(); }
                    const px = f.x * w + Math.sin(now * 0.002 + f.ph) * 14;
                    c2d.fillStyle = `rgba(164, 214, 236, ${0.35 + 0.35 * Math.sin(now * 0.003 + f.ph)})`;
                    c2d.beginPath(); c2d.arc(px, f.y * h, f.r, 0, Math.PI * 2); c2d.fill();
                });
            } else if (state.podStep === 3 && podBfSide) {
                const cx = podBfSide === 'L' ? w * 0.22 : w * 0.78;
                const g = c2d.createRadialGradient(cx, h * 0.5, 10, cx, h * 0.5, w * 0.48);
                g.addColorStop(0, 'rgba(155, 197, 139, 0.25)'); g.addColorStop(1, 'rgba(155, 197, 139, 0)');
                c2d.fillStyle = g; c2d.fillRect(0, 0, w, h);
            }
            if (!window.SafeFX?.prefersReducedMotion?.()) podCanvasRaf = requestAnimationFrame(loop);
        };
        podCanvasRaf = requestAnimationFrame(loop);
    };

    const renderPodStep = () => {
        stopPodTimers();
        const center = container.querySelector('#sos-pod-center');
        const nextBtn = container.querySelector('#sos-pod-next');
        if (!center) return;
        [1, 2, 3].forEach(n => container.querySelector(`#sos-pd-${n}`)?.classList.toggle('active', n <= state.podStep));

        if (state.podStep === 1) {
            if (nextBtn) nextBtn.textContent = L('下一步：冰敷降溫', 'Next: Cool Down');
            center.innerHTML = `
                <div style="font-size:1.12rem;font-weight:900;">${L('第一步：雙腳踩穩地板', 'Step 1: Feel Both Feet Grounded')}</div>
                <div style="font-size:0.84rem;color:#C8C2BC;line-height:1.55;">${L('你現在是安全的。把腳掌平貼地面，同時用手指長按下方綠光圓圈 5 秒，把意識帶回身體。', 'You are safe right now. Rest both feet flat on the floor and press & hold the circle for 5 seconds.')}</div>
                <button class="sos-anchor-pad" id="sos-pod-anchor">
                    <span id="sos-anchor-lbl">${L('按住這裡穩定', 'Hold to Ground')}</span>
                    <span style="font-size:0.78rem;opacity:0.8;" id="sos-anchor-sec">0.0 / 5.0s</span>
                </button>
            `;
            const pad = center.querySelector('#sos-pod-anchor');
            const secEl = center.querySelector('#sos-anchor-sec');
            const lblEl = center.querySelector('#sos-anchor-lbl');
            let held = 0;
            pad.addEventListener('pointerdown', (e) => {
                e.preventDefault(); window.resumeAudioContext?.();
                try { pad.setPointerCapture(e.pointerId); } catch (err) {}
                if (held >= 5) held = 0;
                pad.classList.add('holding');
                if (lblEl) lblEl.textContent = L('按住這裡穩定', 'Hold to Ground');
                playCalmPulse(220, 0, 'soft');
                clearInterval(podAnchorTimer);
                podAnchorTimer = setInterval(() => {
                    held += 0.1;
                    if (Math.round(held * 10) % 5 === 0) podRipples.push({ r: 64, life: 1 });
                    if (secEl) secEl.textContent = `${Math.min(5, held).toFixed(1)} / 5.0s`;
                    if (held >= 5) {
                        clearInterval(podAnchorTimer); pad.classList.remove('holding');
                        if (lblEl) lblEl.textContent = L('做得好！已站穩', 'Grounded!');
                        playCalmPulse(392, 0, 'soft'); window.triggerHaptic?.([14, 30, 18]);
                    }
                }, 100);
            });
            const rel = (e) => {
                window.SafeUI?.safeReleasePointer(pad, e && e.pointerId);
                pad.classList.remove('holding'); clearInterval(podAnchorTimer);
            };
            pad.addEventListener('pointerup', rel); pad.addEventListener('pointercancel', rel);
        } else if (state.podStep === 2) {
            if (nextBtn) nextBtn.textContent = L('下一步：蝴蝶擁抱', 'Next: Butterfly Hug');
            let iceSec = 30;
            let iceRunning = false;
            center.innerHTML = `
                <div style="font-size:1.12rem;font-weight:900;">${L('第二步：DBT 溫度降速（TIPP）', 'Step 2: DBT Temperature Reset (TIPP)')}</div>
                <div style="font-size:0.84rem;color:#C8C2BC;line-height:1.55;">${L('若手邊有冷水或冰毛巾，可輕敷眼眶周圍或手腕 30 秒，啟動哺乳動物潛水反射幫助心跳緩降。', 'Hold cool water or a chilled cloth near your eyes/wrists for 30s to gently engage the dive reflex.')}</div>
                <div style="font-size:0.74rem;color:#F4DC9A;background:rgba(244,220,154,0.12);border:1px solid rgba(244,220,154,0.28);border-radius:11px;padding:7px 10px;line-height:1.5;">
                    ${L('安全提醒：若有心律不整、低血壓、雷諾氏症或飲食疾患病史，請勿用冰水浸臉，改以微涼水輕拍雙手或握涼水杯即可。', 'Safety note: If you have a heart rhythm condition, low blood pressure, Raynaud’s, or an eating disorder, skip icy face plunges—simply rinse hands with cool water instead.')}
                </div>
                <button type="button" class="sos-ice-ring" id="sos-ice-ring" style="cursor:pointer;">
                    <span id="sos-ice-t">30s</span>
                    <span id="sos-ice-sub" style="font-size:0.72rem;font-weight:700;">${L('準備好後點擊開始', 'Tap to Start 30s')}</span>
                </button>
            `;
            const ringBtn = center.querySelector('#sos-ice-ring');
            if (ringBtn) {
                ringBtn.onclick = () => {
                    if (iceRunning) return;
                    iceRunning = true;
                    iceSec = 30;
                    const subEl = center.querySelector('#sos-ice-sub');
                    if (subEl) subEl.textContent = L('涼感降溫中…', 'Cooling Down…');
                    playCalmPulse(340, 0, 'soft');
                    podTimer = setInterval(() => {
                        iceSec--;
                        const el = center.querySelector('#sos-ice-t');
                        if (el) el.textContent = iceSec > 0 ? `${iceSec}s` : L('完成', 'Done');
                        if (iceSec <= 0) {
                            clearInterval(podTimer); podTimer = null; iceRunning = false;
                            if (subEl) subEl.textContent = L('再計一次 30s', 'Run Again');
                            playCalmPulse(432, 0, 'soft');
                        }
                    }, 1000);
                };
            }
        } else {
            if (nextBtn) nextBtn.textContent = L('我好一點了，回到燈塔', 'Feeling Steadier · Return');
            let rem = 60, side = 'L';
            center.innerHTML = `
                <div style="font-size:1.12rem;font-weight:900;">${L('第三步：60 秒穩定蝴蝶擁抱', 'Step 3: 60s Butterfly Hug')}</div>
                <div style="font-size:0.84rem;color:#C8C2BC;line-height:1.55;">${L('雙手交叉輕放胸前肩膀，跟著光球左右緩慢交替輕拍。恐慌高峰很快就會退潮。', 'Cross hands softly over shoulders and alternate slow gentle taps with the light. Panic peaks always pass.')}</div>
                <div style="display:flex;gap:36px;align-items:center;margin:6px 0;">
                    <div class="sos-wing-lamp" id="sos-pod-wl" style="background:rgba(255,255,255,0.08);color:#EFEAE4;">${L('左拍', 'Left')}</div>
                    <div style="font-size:1.2rem;font-weight:900;color:#9BC58B;" id="sos-pod-rem">60s</div>
                    <div class="sos-wing-lamp" id="sos-pod-wr" style="background:rgba(255,255,255,0.08);color:#EFEAE4;">${L('右拍', 'Right')}</div>
                </div>
            `;
            const pulsePodBf = () => {
                const isL = side === 'L'; podBfSide = side;
                center.querySelector('#sos-pod-wl')?.classList.toggle('pulse', isL);
                center.querySelector('#sos-pod-wr')?.classList.toggle('pulse', !isL);
                playCalmPulse(isL ? 261.63 : 293.66, isL ? -0.8 : 0.8, 'soft');
                window.triggerHaptic?.(14);
                side = isL ? 'R' : 'L';
            };
            pulsePodBf();
            podBfTimer = setInterval(pulsePodBf, 1250);
            podTimer = setInterval(() => {
                rem--;
                const rEl = center.querySelector('#sos-pod-rem');
                if (rEl) rEl.textContent = rem > 0 ? `${rem}s` : L('安穩', 'Steady');
                if (rem <= 0) stopPodTimers();
            }, 1000);
        }
    };

    const renderMessages = () => {
        const list = container.querySelector('#sos-msg-list');
        if (!list) return;
        const customArr = state.plan.customTexts || [];
        const allMsgs = [
            ...customArr.map((m, ci) => ({ ...m, isCustom: true, customIdx: ci })),
            ...DEFAULT_TEXTS.map((m) => ({ ...m, isCustom: false }))
        ];
        list.innerHTML = allMsgs.map((m, i) => `
            <div class="sos-msg-item">
                <div class="sos-msg-text">${escapeHTML(m.text)}</div>
                <div class="sos-msg-foot">
                    <span>${escapeHTML(m.isCustom ? L('我的自訂句', 'Custom') : m.level)}</span>
                    <div style="display:flex;gap:5px;align-items:center;">
                        <button type="button" class="sos-pill-btn" style="padding:3px 9px;font-size:0.68rem;" data-copy-idx="${i}">${ico('copy', 11)}<span>${L('一鍵複製', 'Copy')}</span></button>
                        ${m.isCustom ? `<button type="button" class="sos-pill-btn" style="padding:3px 7px;font-size:0.68rem;" data-del-msg="${m.customIdx}" aria-label="${L('刪除自訂訊息', 'Delete custom message')}">${ico('trash', 11)}</button>` : ''}
                    </div>
                </div>
            </div>
        `).join('');
        list.querySelectorAll('[data-copy-idx]').forEach(btn => {
            btn.onclick = async () => {
                const msg = allMsgs[parseInt(btn.dataset.copyIdx, 10)];
                if (!msg) return;
                const ok = window.SafeClipboard ? await window.SafeClipboard.copy(msg.text) : false;
                btn.innerHTML = ok ? `${ico('check', 11)}<span>${L('已複製', 'Copied')}</span>` : `${ico('copy', 11)}<span>${L('失敗', 'Error')}</span>`;
                setTimeout(() => { btn.innerHTML = `${ico('copy', 11)}<span>${L('一鍵複製', 'Copy')}</span>`; }, 1800);
            };
        });
        list.querySelectorAll('[data-del-msg]').forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.dataset.delMsg, 10);
                if (idx >= 0 && state.plan.customTexts) {
                    state.plan.customTexts.splice(idx, 1);
                    savePlan();
                    renderMessages();
                }
            };
        });
    };

    const renderContacts = () => {
        const list = container.querySelector('#sos-contacts-list');
        const form = container.querySelector('#sos-add-contact-form');
        if (!list) return;
        const contacts = state.plan.contacts || [];
        if (form) form.style.display = contacts.length >= 4 ? 'none' : 'flex';
        if (contacts.length === 0) {
            list.innerHTML = `<div style="font-size:0.76rem;color:var(--sos-sub);">${L('平時先存下 1–4 位信任對象，危急時一鍵撥號或直接開啟簡訊。', 'Save 1–4 trusted people ahead of time for one-tap calling or SMS when needed.')}</div>`;
            return;
        }
        list.innerHTML = contacts.map((c, i) => {
            const safeTel = sanitizePhone(c.phone);
            return `
            <div class="sos-contact-row">
                <div>
                    <div style="font-weight:900;font-size:0.88rem;">${escapeHTML(c.name)}</div>
                    ${c.note ? `<div style="font-size:0.71rem;color:var(--sos-sub);">"${escapeHTML(c.note)}"</div>` : ''}
                </div>
                <div style="display:flex;gap:5px;align-items:center;">
                    <a class="sos-pill-btn primary" href="tel:${safeTel}" style="text-decoration:none;padding:4px 9px;font-size:0.7rem;">${ico('phone', 12)}<span>${L('撥打', 'Call')}</span></a>
                    <a class="sos-pill-btn" href="sms:${safeTel}" style="text-decoration:none;padding:4px 9px;font-size:0.7rem;">${ico('mail', 12)}<span>${L('簡訊', 'SMS')}</span></a>
                    <button type="button" class="sos-pill-btn" style="padding:4px 7px;" data-del-c="${i}" aria-label="${L(`刪除聯絡人 ${escapeHTML(c.name)}`, `Remove contact ${escapeHTML(c.name)}`)}">${ico('trash', 11)}</button>
                </div>
            </div>`;
        }).join('');
        list.querySelectorAll('[data-del-c]').forEach(btn => {
            btn.onclick = () => {
                state.plan.contacts.splice(parseInt(btn.dataset.delC, 10), 1);
                savePlan(); renderContacts();
            };
        });
    };

    const renderFutureLettersList = () => {
        const listEl = container.querySelector('#sos-fl-list');
        if (!listEl) return;
        state.futureLetters = SafeStorage.getJSON(FUTURE_KEY, []);
        if (state.futureLetters.length === 0) {
            listEl.innerHTML = `<div style="font-size:0.74rem;color:var(--sos-sub);">${L('尚未封存未來時光信。寫一封給未來某天的自己，時間到就會收到通知喔！', 'No scheduled letters yet. Seal one for a future date and get reminded when it unlocks!')}</div>`;
            return;
        }
        listEl.innerHTML = state.futureLetters.map((fl, i) => {
            const isDue = fl.unlockAt <= Date.now();
            return `
                <div class="sos-fl-item ${isDue ? 'due' : ''}">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                        <strong style="font-size:0.84rem;">${escapeHTML(fl.title)}</strong>
                        <span class="sos-fl-badge ${isDue ? '' : 'locked'}">${formatCountdown(fl.unlockAt)}</span>
                    </div>
                    <div style="font-size:0.71rem;color:var(--sos-sub);">${L('開啟時間：', 'Unlocks: ')}${escapeHTML(new Date(fl.unlockAt).toLocaleString(isEn() ? 'en-US' : 'zh-TW'))}</div>
                    ${(isDue && fl.opened) ? `<div style="font-size:0.82rem;line-height:1.58;white-space:pre-wrap;padding-top:5px;border-top:1px dashed var(--sos-border);">${escapeHTML(fl.body)}</div>` : ''}
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                        ${isDue && !fl.opened ? `<button type="button" class="sos-pill-btn primary" style="padding:4px 10px;font-size:0.7rem;" data-sfl-open="${i}">${ico('sparkles', 11)}<span>${L('拆開讀信', 'Open Letter')}</span></button>` : ''}
                        <button type="button" class="sos-pill-btn" style="padding:4px 9px;font-size:0.7rem;" data-sfl-ics="${i}">${ico('bell', 11)}<span>${L('手機行事曆鬧鈴 (.ics)', 'Calendar Alarm (.ics)')}</span></button>
                        <a class="sos-pill-btn" href="${makeMailto(fl)}" style="text-decoration:none;padding:4px 9px;font-size:0.7rem;">${ico('mail', 11)}<span>${L('Email 草稿', 'Email Draft')}</span></a>
                        <button type="button" class="sos-pill-btn" style="padding:4px 7px;" data-sfl-del="${i}" aria-label="${L('刪除此封未來信', 'Delete scheduled letter')}">${ico('trash', 11)}</button>
                    </div>
                </div>
            `;
        }).join('');
        listEl.querySelectorAll('[data-sfl-open]').forEach(b => {
            b.onclick = () => {
                const idx = parseInt(b.dataset.sflOpen, 10);
                if (state.futureLetters[idx]) {
                    state.futureLetters[idx].opened = true;
                    SafeStorage.setJSON(FUTURE_KEY, state.futureLetters);
                    window.updateDueFutureLettersBanner?.();
                    playCalmPulse(440, 0, 'soft');
                    renderFutureLettersList();
                }
            };
        });
        listEl.querySelectorAll('[data-sfl-ics]').forEach(b => {
            b.onclick = () => {
                const fl = state.futureLetters[parseInt(b.dataset.sflIcs, 10)];
                if (fl) downloadICS(fl);
            };
        });
        listEl.querySelectorAll('[data-sfl-del]').forEach(b => {
            b.onclick = () => {
                const removed = state.futureLetters.splice(parseInt(b.dataset.sflDel, 10), 1)[0];
                if (removed && removed.id) window.SafeNative?.cancelFutureLetter(removed.id);
                SafeStorage.setJSON(FUTURE_KEY, state.futureLetters);
                window.updateDueFutureLettersBanner?.();
                renderFutureLettersList();
            };
        });
    };

    const renderLetterZone = () => {
        const zone = container.querySelector('#sos-letter-zone');
        if (!zone) return;
        const theme = LETTER_THEMES.find(t => t.id === state.letterTab) || LETTER_THEMES[0];
        if (!state.plan.letters[state.letterTab]) {
            state.plan.letters[state.letterTab] = { text: '', isDefault: true, sealed: true };
        }
        const lObj = state.plan.letters[state.letterTab];
        const letterDisplayText = (lObj.isDefault || !lObj.text) ? theme.def : lObj.text;

        if (state.editingLetter) {
            zone.innerHTML = `
                <textarea class="sos-textarea" id="sos-letter-edit" aria-label="${L('安心信內容', 'Comfort letter content')}" style="min-height:105px;">${escapeHTML(letterDisplayText)}</textarea>
                <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:7px;">
                    <button class="sos-pill-btn" id="sos-letter-cancel">${L('取消', 'Cancel')}</button>
                    <button class="sos-pill-btn primary" id="sos-letter-seal">${ico('lock', 12)}<span>${L('封入火漆信封', 'Seal Envelope')}</span></button>
                </div>
            `;
            zone.querySelector('#sos-letter-cancel').onclick = () => { state.editingLetter = false; renderLetterZone(); };
            zone.querySelector('#sos-letter-seal').onclick = () => {
                const val = zone.querySelector('#sos-letter-edit').value.trim();
                state.plan.letters[state.letterTab] = {
                    text: val || theme.def,
                    isDefault: !val,
                    sealed: true
                };
                state.editingLetter = false;
                savePlan(); renderLetterZone();
            };
        } else if (lObj.sealed) {
            zone.innerHTML = `
                <button type="button" class="sos-envelope" id="sos-open-letter" style="width:100%;font-family:inherit;color:inherit;">
                    <div class="sos-wax-btn">${ico('heartFilled', 18)}</div>
                    <strong style="font-size:0.88rem;">${L(`點擊拆開【${theme.label}】的安心信`, `Tap to Open: "${theme.label}"`)}</strong>
                    <span style="font-size:0.71rem;color:var(--sos-sub);">${L('這封信由平靜時的你親手留下，只在需要時開啟', 'Left by calmer you—open whenever you need warmth')}</span>
                </button>
            `;
            zone.querySelector('#sos-open-letter').onclick = () => {
                lObj.sealed = false;
                playCalmPulse(392, 0, 'soft');
                window.SafeFX?.burst(zone.querySelector('#sos-open-letter'), {
                    count: 16, shape: ['star', 'petal'], colors: ['#D67D68', '#D4A373', '#F4DC9A'], speed: 3.8
                });
                renderLetterZone();
            };
        } else {
            zone.innerHTML = `
                <div style="background:var(--sos-surface-soft);border-left:3px solid var(--sos-gold);padding:11px 13px;border-radius:0 13px 13px 0;font-family:'Noto Serif TC',serif;font-size:0.88rem;line-height:1.72;white-space:pre-wrap;">${escapeHTML(letterDisplayText)}</div>
                <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:7px;">
                    <button class="sos-pill-btn" id="sos-re-seal">${ico('lock', 11)}<span>${L('重新封存', 'Reseal')}</span></button>
                    <button class="sos-pill-btn" id="sos-edit-letter">${ico('pencil', 11)}<span>${L('改寫此信', 'Edit')}</span></button>
                </div>
            `;
            zone.querySelector('#sos-re-seal').onclick = () => { lObj.sealed = true; savePlan(); renderLetterZone(); };
            zone.querySelector('#sos-edit-letter').onclick = () => { state.editingLetter = true; renderLetterZone(); };
        }
    };

    const exportSafetyPocketCard = () => {
        const c = document.createElement('canvas');
        c.width = 820; c.height = 840;
        const ctx = c.getContext('2d');
        window.SafeCanvasExport.drawFramedCard(ctx, c.width, c.height, {
            bg: '#FCFAF7', borderColor: '#4E6E44', borderWidth: 5, inset: 18,
            doughTheme: 'shield'
        });

        ctx.fillStyle = '#524B48';
        ctx.font = 'bold 25px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('平安空間 · 個人安心急救隨身卡', 'SAFE SPACE · POCKET SAFETY PLAN'), 46, 68, 560);

        const reg = REGIONS[state.plan.region] || REGIONS.TW;
        ctx.fillStyle = '#A94735';
        ctx.font = 'bold 16px "Zen Maru Gothic", sans-serif';
        const hotText = L(`危機與支持熱線（${reg.label}）：`, `Crisis & Support Lines (${reg.label}): `) + reg.lines.map(l => `${l.lbl} ${l.num}`).join(' / ');
        const hotLines = window.SafeCanvasExport.wrapLines(ctx, hotText, 530).slice(0, 2);
        let y = 104;
        hotLines.forEach((ln) => { ctx.fillText(ln, 46, y); y += 22; });
        y = Math.max(154, y + 12);

        const contactsStr = (state.plan.contacts || []).map(x => `${x.name} ${x.phone}`).join(' / ');
        const circleVal = [contactsStr, state.plan.askPeople].filter(Boolean).join(' · ') || L('撥打上方免費危機熱線或找信任的朋友', 'Call a trusted friend or 24h helpline');
        const sections = [
            [L('1. 情緒預警訊號', '1. Warning Signs'), state.plan.signals || L('感覺呼吸變淺或情緒快被淹沒時，先停下來', 'Pause when breath feels shallow or thoughts race')],
            [L('2. 立刻降溫小事', '2. Quick Cooling Steps'), state.plan.coolDown || L('冷水洗臉、4-7-8 慢呼吸、雙手交叉蝴蝶擁抱', 'Cool water splash, 4-7-8 breathing, Butterfly Hug')],
            [L('3. 安心空間', '3. Safe Places'), state.plan.safePlace || L('回到熟悉安靜的角落，替自己倒一杯溫水', 'Move to a quiet cozy corner and sip warm water')],
            [L('4. 我的守護名單與求助人', '4. Trusted Circle'), circleVal],
            [L('5. 專業醫療與諮商資源', '5. Professional Support'), state.plan.proInfo || L('聯繫信任的心理師、醫師或 24 小時危機專線', 'Contact your therapist, clinic, or 24h lifeline')],
            [L('6. 安全環境與活下去的錨點', '6. Safe Environment & Reasons to Stay'), state.plan.safeEnv || L('暫時遠離危險物品；這陣海浪一定會退潮，你不必獨自撐著', 'Keep harmful items out of reach; this wave will pass')]
        ];

        // Reserve bottom 90px Safe Print Zone so section text NEVER collides with bottom-left Dough badge
        const maxContentY = c.height - 96;
        sections.forEach(([title, val]) => {
            if (y > maxContentY - 40) return;
            ctx.fillStyle = '#4E6E44';
            ctx.font = 'bold 16px "Zen Maru Gothic", sans-serif';
            ctx.fillText(title, 46, y);
            ctx.fillStyle = '#524B48';
            ctx.font = '15px "Zen Maru Gothic", sans-serif';
            const wrapped = window.SafeCanvasExport.wrapLines(ctx, String(val).replace(/\n/g, ' '), 724).slice(0, 2);
            wrapped.forEach((ln, idx) => { ctx.fillText(ln, 46, y + 22 + idx * 20); });
            y += 32 + wrapped.length * 20 + 12;
        });

        // Clean museum footer signature line (right of Dough seal)
        ctx.fillStyle = '#66605C';
        ctx.font = '13px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('你不必獨自承受這陣浪 · Safe Space', 'You never have to ride this wave alone · Safe Space'), 108, c.height - 46);

        window.SafeCanvasExport.savePNG(c, `safe-space-sos-card-${Date.now()}.png`, { title: L('個人安心急救隨身卡', 'Pocket Safety Card') });
    };

    const bindEvents = () => {
        container.querySelectorAll('.sos-reg-btn').forEach(btn => {
            btn.onclick = () => { state.plan.region = btn.dataset.reg; savePlan(); renderLifelineRegion(); };
        });

        const podOv = container.querySelector('#sos-pod-overlay');
        container.querySelector('#sos-pod-open').onclick = () => {
            stopButterfly(); state.podStep = 1; podOv.classList.add('open'); renderPodStep(); startPodCanvas();
        };
        container.querySelector('#sos-pod-close').onclick = () => { stopPodTimers(); podOv.classList.remove('open'); };
        container.querySelector('#sos-pod-next').onclick = () => {
            if (state.podStep < 3) { state.podStep++; renderPodStep(); }
            else { stopPodTimers(); podOv.classList.remove('open'); }
        };

        container.querySelectorAll('.sos-tab').forEach(btn => {
            btn.onclick = () => {
                if (isSosSandbox && btn.dataset.tab !== 'ground') return;
                state.tab = btn.dataset.tab;
                container.querySelectorAll('.sos-tab').forEach(b => b.classList.toggle('active', b === btn));
                ['ground', 'help', 'plan'].forEach(id => container.querySelector(`#sos-p-${id}`).classList.toggle('hidden', id !== state.tab));
                if (state.tab !== 'ground') stopButterfly();
                if (state.tab === 'plan') renderFutureLettersList();
            };
        });

        container.querySelectorAll('.sos-bead').forEach(btn => {
            btn.onclick = () => {
                window.resumeAudioContext?.();
                const k = btn.dataset.bead;
                if (state.litBeads.has(k)) { state.litBeads.delete(k); btn.classList.remove('lit'); }
                else {
                    state.litBeads.add(k); btn.classList.add('lit');
                    playCalmPulse(280 + state.litBeads.size * 20, 0, 'soft');
                    window.SafeFX?.ripple(btn, '#D4A373', 34);
                    if (state.litBeads.size === 15) {
                        window.SafeFX?.burst(container.querySelector('#sos-lh-row'), { count: 22, shape: ['star', 'petal'], colors: ['#F4DC9A', '#7A9F6E', '#D4A373'], speed: 4.5 });
                        window.SafeSanctuary?.recordActivity({ featureId: 'sos', labelZh: '安全網五感著陸', labelEn: 'SOS 5-4-3-2-1 Grounding', dewdrops: 3 });
                    }
                    window.triggerHaptic?.(11);
                }
                updateLighthouseVisual();
            };
        });
        container.querySelector('#sos-reset-ground').onclick = () => {
            state.litBeads.clear();
            state.senseNotes = {};
            container.querySelectorAll('.sos-bead').forEach(b => b.classList.remove('lit'));
            container.querySelectorAll('.sos-sense-note').forEach(inp => { inp.value = ''; });
            updateLighthouseVisual();
        };

        container.querySelector('#sos-bf-toggle').onclick = () => {
            window.resumeAudioContext?.();
            if (state.butterflyOn) stopButterfly(); else startButterfly();
        };
        container.querySelectorAll('[data-bf-spd]').forEach(btn => {
            btn.onclick = () => {
                state.butterflySpeedMs = parseInt(btn.dataset.bfSpd, 10);
                container.querySelectorAll('[data-bf-spd]').forEach(b => b.classList.toggle('active', b === btn));
                if (state.butterflyOn) startButterfly();
            };
        });
        container.querySelector('#sos-bf-timbre').onclick = (e) => {
            state.butterflyTimbre = state.butterflyTimbre === 'soft' ? 'marimba' : 'soft';
            e.currentTarget.textContent = state.butterflyTimbre === 'soft' ? L('音色：柔和', 'Tone: Soft') : L('音色：木琴', 'Tone: Marimba');
        };

        container.querySelector('#sos-add-msg').onclick = () => {
            const inp = container.querySelector('#sos-custom-msg');
            const val = inp.value.trim();
            if (!val) return;
            state.plan.customTexts = state.plan.customTexts || [];
            state.plan.customTexts.unshift({ level: L('我的自訂句', 'Custom'), text: val });
            savePlan(); inp.value = ''; renderMessages();
        };

        container.querySelector('#sos-c-add').onclick = () => {
            const nameInp = container.querySelector('#sos-c-name');
            const phoneInp = container.querySelector('#sos-c-phone');
            const noteInp = container.querySelector('#sos-c-note');
            const name = nameInp.value.trim();
            const phone = phoneInp.value.trim();
            const note = noteInp.value.trim();
            const cleanTel = sanitizePhone(phone);
            if (!name || cleanTel.length < 3) {
                if (!name) nameInp.style.borderColor = '#A94735';
                if (cleanTel.length < 3) phoneInp.style.borderColor = '#A94735';
                return;
            }
            nameInp.style.borderColor = '';
            phoneInp.style.borderColor = '';
            state.plan.contacts = state.plan.contacts || [];
            state.plan.contacts.push({ name, phone: cleanTel, note });
            savePlan();
            nameInp.value = '';
            phoneInp.value = '';
            noteInp.value = '';
            renderContacts();
        };

        // Time-locked Future Letters controls
        const flDelay = { '1h': 3600e3, '1d': 86400e3, '7d': 7 * 86400e3, '30d': 30 * 86400e3, '90d': 90 * 86400e3, '365d': 365 * 86400e3 };
        const flDtInp = container.querySelector('#sos-fl-dt');
        container.querySelectorAll('[data-sos-flpre]').forEach(btn => {
            btn.onclick = () => {
                const target = new Date(Date.now() + (flDelay[btn.dataset.sosFlpre] || 7 * 86400e3));
                target.setSeconds(0, 0);
                state.flDatetime = toLocalInput(target);
                if (flDtInp) flDtInp.value = state.flDatetime;
                container.querySelectorAll('[data-sos-flpre]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });
        container.querySelector('#sos-fl-notif').onclick = async (e) => {
            const btn = e.currentTarget;
            if (typeof Notification === 'undefined') {
                btn.innerHTML = `${ico('bell', 12)} <span>${L('請用 .ics 行事曆鬧鈴', 'Use .ics Alarm')}</span>`;
                return;
            }
            try {
                const perm = await Notification.requestPermission();
                btn.classList.toggle('primary', perm === 'granted');
                btn.innerHTML = `${ico('bell', 12)} <span>${perm === 'granted' ? L('已開啟到期通知', 'Alerts On') : L('可下載 .ics 鬧鈴', 'Use .ics Alarm')}</span>`;
            } catch (err) {}
        };
        container.querySelector('#sos-fl-seal').onclick = () => {
            const titleEl = container.querySelector('#sos-fl-title');
            const bodyEl = container.querySelector('#sos-fl-body');
            const emailEl = container.querySelector('#sos-fl-email');
            const body = bodyEl.value.trim();
            if (!body) return;
            const parsed = Date.parse(flDtInp.value);
            const unlockAt = Number.isFinite(parsed) ? parsed : (Date.now() + 7 * 86400e3);
            const letter = {
                id: Date.now(),
                title: titleEl.value.trim() || L('給未來自己的一封信', 'A Note to Future Me'),
                body,
                email: emailEl.value.trim(),
                unlockAt,
                createdAt: Date.now(),
                notified: false,
                opened: false
            };
            state.futureLetters = SafeStorage.getJSON(FUTURE_KEY, []);
            state.futureLetters.unshift(letter);
            SafeStorage.setJSON(FUTURE_KEY, state.futureLetters);
            window.SafeNative?.scheduleFutureLetter(letter).catch(() => {});
            titleEl.value = ''; bodyEl.value = '';
            playCalmPulse(440, 0, 'soft');
            window.SafeFX?.burst(container.querySelector('#sos-fl-seal'), { count: 16, shape: ['star', 'petal'], colors: ['#D67D68', '#D4A373', '#7A9F6E'] });
            renderFutureLettersList();
        };

        container.querySelectorAll('[data-ltheme]').forEach(btn => {
            btn.onclick = () => {
                state.letterTab = btn.dataset.ltheme;
                state.editingLetter = false;
                container.querySelectorAll('[data-ltheme]').forEach(b => b.classList.toggle('active', b === btn));
                renderLetterZone();
            };
        });

        const bindField = (sel, key) => {
            const el = container.querySelector(sel);
            if (el) el.addEventListener('input', () => { state.plan[key] = el.value; savePlan(); });
        };
        bindField('#sos-p-signals', 'signals');
        bindField('#sos-p-cool', 'coolDown');
        bindField('#sos-p-safe', 'safePlace');
        bindField('#sos-p-people', 'askPeople');
        bindField('#sos-p-pro', 'proInfo');
        bindField('#sos-p-env', 'safeEnv');

        container.querySelector('#sos-export-card').onclick = exportSafetyPocketCard;

        window.currentFeatureBack = () => {
            if (podOv.classList.contains('open')) { stopPodTimers(); podOv.classList.remove('open'); return true; }
            return false;
        };
        window.currentFeatureCleanup = () => {
            stopButterfly();
            stopPodTimers();
            if (harborRaf) cancelAnimationFrame(harborRaf);
            if (podCanvasRaf) cancelAnimationFrame(podCanvasRaf);
        };
    };

    buildHTML();
    renderLifelineRegion();
    renderMessages();
    renderContacts();
    renderFutureLettersList();
    renderLetterZone();
    updateLighthouseVisual();
    startHarborCanvas();
    bindEvents();
};
