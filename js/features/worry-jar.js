/*
 * Safe Space - Feature: Worry Jar (v3.0 10x Apothecary Celestial Vault & Courage Wall)
 * 3 distinct antique apothecary glass jar silhouettes (Botanical Sleep / Victorian Work / Celestial Future) +
 * Layered hand-blown glass refraction, woodgrain apothecary shelf, braided twine + swinging parchment tag,
 * scalloped wax seal + 10x Nightcap Sleeping Dough Guardian + 10x 3D Origami Stars/Fireflies/Marbles/Cranes +
 * 3-step manual fold ritual + Reality-Check Courage Medal Wall.
 * 100% Bilingual (zh-TW / en). Zero color emoji.
 */

renderers.renderWorryJar = (container) => {
    const STORE_KEY = 'safeSpaceWorryJarV2';
    const LEGACY_KEY = 'safeSpaceWorryJarData';
    const ico = (name, size = 13) => window.SafeUI.ico(name, size);
    const L = window.SafeUI.L;

    const JARS = [
        {
            id: 'sleep',
            name: L('今晚先睡覺', 'Sleep Tonight'),
            tag: L('安眠', 'SLEEP'),
            tintTop: 'rgba(232, 244, 228, 0.56)',
            tintBot: 'rgba(182, 214, 174, 0.42)',
            darkTop: 'rgba(66, 86, 68, 0.46)',
            darkBot: 'rgba(44, 62, 48, 0.6)',
            caustic: 'rgba(155, 197, 139, 0.25)',
            accent: '#7A9F6E',
            ribbon: '#9BC58B'
        },
        {
            id: 'work',
            name: L('人際與工作', 'Work & Social'),
            tag: L('日常', 'DAILY'),
            tintTop: 'rgba(222, 236, 246, 0.56)',
            tintBot: 'rgba(170, 202, 222, 0.42)',
            darkTop: 'rgba(56, 74, 88, 0.46)',
            darkBot: 'rgba(38, 52, 66, 0.6)',
            caustic: 'rgba(137, 175, 198, 0.25)',
            accent: '#6E8F9F',
            ribbon: '#8FB0C2'
        },
        {
            id: 'future',
            name: L('未來未知', 'Future Vault'),
            tag: L('未知', 'FUTURE'),
            tintTop: 'rgba(250, 238, 214, 0.6)',
            tintBot: 'rgba(226, 196, 146, 0.44)',
            darkTop: 'rgba(88, 74, 54, 0.48)',
            darkBot: 'rgba(64, 52, 36, 0.62)',
            caustic: 'rgba(232, 194, 128, 0.28)',
            accent: '#D4A373',
            ribbon: '#E3B982'
        }
    ];

    const WEIGHTS = [
        { id: 'light', label: L('微沉', 'Light'), r: 16, fill: '#D4E6CD', deep: '#88AE7B', stroke: '#58754F' },
        { id: 'mid', label: L('壓肩', 'Medium'), r: 21, fill: '#CEE1ED', deep: '#7BA0B8', stroke: '#547A8C' },
        { id: 'heavy', label: L('沉重', 'Heavy'), r: 25, fill: '#F4CFC5', deep: '#C97B68', stroke: '#A85542' }
    ];

    const SHAPES = [
        { id: 'star', label: L('摺紙星', 'Star') },
        { id: 'orb', label: L('螢火球', 'Firefly') },
        { id: 'marble', label: L('玻璃珠', 'Marble') },
        { id: 'crane', label: L('小紙鶴', 'Crane') }
    ];

    const loadVault = () => {
        const v2 = SafeStorage.getJSON(STORE_KEY, null);
        if (v2 && v2.jars) return v2;
        const v1 = SafeStorage.getJSON(LEGACY_KEY, null);
        return {
            jars: {
                sleep: { worries: (v1 && Array.isArray(v1.worries)) ? v1.worries : [], sealedUntil: v1?.sealedUntil || null, sealLabel: v1?.sealLabel || '' },
                work: { worries: [], sealedUntil: null, sealLabel: '' },
                future: { worries: [], sealedUntil: null, sealLabel: '' }
            },
            stats: (v1 && v1.stats) ? v1.stats : { dissolved: 0, solved: 0 },
            history: []
        };
    };

    const vault = loadVault();
    let state = {
        jarId: 'sleep',
        weightId: 'mid',
        shapeId: 'star',
        selectedSealOpt: 'morning',
        inspectingId: null,
        pendingFoldText: '',
        foldStep: 0
    };

    const curJar = () => vault.jars[state.jarId];
    const persist = () => SafeStorage.setJSON(STORE_KEY, vault);

    let bodies = [];
    let particles = [];
    let ambientStars = Array.from({ length: 28 }, (_, i) => ({
        rx: (i * 0.37) % 1, ry: (i * 0.29) % 0.84, r: 1 + (i % 3) * 0.65, ph: i * 1.1
    }));
    let rafId = null;
    let countdownTimer = null;
    let shakeOffsetX = 0;
    let shakeVelX = 0;
    let lidProgress = curJar().sealedUntil ? 1 : 0;

    const playGlassClink = (vol = 0.05) => {
        window.SafeAudio?.tone({ freq: 1600 + Math.random() * 900, type: 'sine', dur: 0.12, vol, attack: 0.004 });
    };

    const playPaperFold = () => {
        window.SafeAudio?.noise({ dur: 0.14, vol: 0.09, filterType: 'bandpass', freq: 2100, q: 1.8, attack: 0.006 });
    };

    const playCorkPop = (closing = true) => {
        window.SafeAudio?.tone({ freq: closing ? 240 : 150, endFreq: closing ? 110 : 380, type: 'sine', dur: 0.13, vol: 0.15, attack: 0.005 });
        window.triggerHaptic?.(18);
    };

    const formatRemaining = (untilMs) => {
        if (!untilMs || untilMs === Infinity) return '';
        const diff = untilMs - Date.now();
        if (diff <= 0) return L('約定時間已到，可安心領回檢視', 'Time is up—you may safely open and review');
        const hrs = Math.floor(diff / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        const clock = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        return L(`距離約定領回還有 ${clock}`, `Time until unlock: ${clock}`);
    };

    const getNightcapGuardianSVG = () => `
        <svg width="76" height="76" viewBox="0 0 110 110" fill="none">
            <ellipse cx="55" cy="98" rx="34" ry="6" fill="rgba(92,85,82,0.14)"/>
            <!-- Dough Spirit Body -->
            <path d="M55 28 C33 28 16 42 16 68 C16 88 30 96 55 96 C80 96 94 88 94 68 C94 42 77 28 55 28 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.6"/>
            <!-- Cozy Starry Nightcap -->
            <path d="M26 42 Q44 10 78 18 Q94 22 95 40 Q84 36 78 36 Q66 28 54 34 Q38 36 26 42 Z" fill="#7A9F6E" stroke="#58754F" stroke-width="2.2"/>
            <path d="M23 44 Q54 33 82 40" stroke="#FFFDF9" stroke-width="6" stroke-linecap="round"/>
            <path d="M23 44 Q54 33 82 40" stroke="#5C5552" stroke-width="2" stroke-linecap="round" fill="none"/>
            <circle cx="96" cy="44" r="6" fill="#F4DC9A" stroke="#5C5552" stroke-width="2"/>
            <!-- Nightcap Stars -->
            <circle cx="52" cy="24" r="2" fill="#FFF4D2"/><circle cx="70" cy="25" r="2.2" fill="#FFF4D2"/>
            <!-- Rosy Cheeks & Peaceful Closed Eyes -->
            <ellipse cx="32" cy="70" rx="7" ry="4" fill="#FFD1DC" opacity="0.9"/>
            <ellipse cx="78" cy="70" rx="7" ry="4" fill="#FFD1DC" opacity="0.9"/>
            <path d="M35 60 Q41 65 47 60 M63 60 Q69 65 75 60" stroke="#5C5552" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M50 75 Q55 79 60 75" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>
        </svg>
    `;

    const buildHTML = () => {
        container.innerHTML = `
            <div class="wj-app">
                <div class="wj-topbar">
                    <div class="wj-shelf-row">
                        ${JARS.map(j => `
                            <button class="wj-jar-tab ${j.id === state.jarId ? 'active' : ''}" data-jar="${j.id}">
                                <span>${j.name}</span>
                                <span class="wj-tab-cnt" data-jcnt="${j.id}">${vault.jars[j.id].worries.length}</span>
                            </button>
                        `).join('')}
                    </div>
                    <div class="wj-ctrl-row">
                        <button class="wj-btn" id="wj-open-list" aria-label="${L('以文字清單檢視罐內煩惱', 'Inspect jar worries as an accessible list')}">${ico('book', 13)}<span>${L('罐內清單', 'Jar List')}</span></button>
                        <button class="wj-btn" id="wj-open-wall">${ico('crown', 13)}<span id="wj-wall-lbl">${L('勇氣勳章牆', 'Courage Wall')} (${vault.stats.dissolved + vault.stats.solved})</span></button>
                        <button class="wj-btn primary" id="wj-seal-toggle">${ico('lock', 13)}<span>${L('旋蓋封蠟託管', 'Wax-Seal Jar')}</span></button>
                    </div>
                </div>

                <div class="wj-jar-stage" id="wj-jar-stage">
                    <canvas class="wj-jar-canvas" id="wj-canvas"></canvas>
                    <div class="wj-seal-banner" id="wj-seal-banner">${L('拖曳搖晃玻璃罐看星雲漩渦；點擊任一顆即可打開檢視', 'Drag to shake the jar & swirl stardust; tap any token inside to inspect.')}</div>

                    <!-- Interactive Manual 3-Step Fold Ritual Overlay -->
                    <div class="wj-fold-overlay" id="wj-fold-overlay">
                        <div style="font-size:0.84rem;font-weight:900;color:var(--wj-accent);" id="wj-fold-caption">${L('點擊紙張第 1 摺：把沉重感輕輕對折', 'Tap to Fold #1: Gently fold the weight in half')}</div>
                        <div class="wj-fold-paper" id="wj-fold-paper"></div>
                        <div style="display:flex;gap:8px;">
                            <button class="wj-btn" id="wj-fold-skip">${L('快速投入', 'Quick Drop')}</button>
                            <button class="wj-btn" id="wj-fold-cancel">${L('取消', 'Cancel')}</button>
                        </div>
                    </div>
                </div>

                <div class="wj-dock">
                    <div class="wj-opt-row">
                        <div class="wj-pills">
                            ${WEIGHTS.map(w => `<button class="wj-w-pill ${w.id === state.weightId ? 'active' : ''}" data-w="${w.id}" style="--w-col:${w.stroke};">${w.label}</button>`).join('')}
                        </div>
                        <div class="wj-pills">
                            ${SHAPES.map(s => `<button class="wj-w-pill ${s.id === state.shapeId ? 'active' : ''}" data-sh="${s.id}">${s.label}</button>`).join('')}
                        </div>
                    </div>
                    <div class="wj-input-row">
                        <input type="text" class="wj-input" id="wj-input" maxlength="48" placeholder="${L('寫下煩惱，親手摺疊封存入罐…', 'Write a worry to fold & store inside...')}">
                        <button class="wj-btn primary" id="wj-drop-btn">${L('摺紙投入', 'Fold & Drop')}</button>
                    </div>
                </div>

                <!-- Timed Seal Modal -->
                <div class="wj-modal" id="wj-seal-modal">
                    <div class="wj-modal-card">
                        <strong style="display:flex;align-items:center;gap:6px;">${ico('lock', 15)}<span>${L('設定本罐保管期限（邊界承諾）', 'Set Jar Safekeeping Timer')}</span></strong>
                        <div style="font-size:0.78rem;color:var(--wj-sub);line-height:1.5;">${L('時間到之前，由戴睡帽的麵糰守護者幫你守著，你擁有安心不思考這件事的權利。', 'Until the timer ends, the Sleeping Dough Guardian watches over this jar so you have permission to rest.')}</div>
                        <div class="wj-time-grid">
                            <button class="wj-time-opt active" data-topt="2h">${L('2 小時後再看', 'In 2 Hours')}</button>
                            <button class="wj-time-opt" data-topt="morning">${L('明天早上 09:00', 'Tomorrow 09:00')}</button>
                            <button class="wj-time-opt" data-topt="3days">${L('三天後檢視', 'In 3 Days')}</button>
                            <button class="wj-time-opt" data-topt="forever">${L('永久安心寄放', 'Keep Forever')}</button>
                        </div>
                        <div style="display:flex;justify-content:flex-end;gap:8px;">
                            <button class="wj-btn" id="wj-seal-cancel">${L('先不要', 'Cancel')}</button>
                            <button class="wj-btn primary" id="wj-seal-confirm">${ico('check', 13)}<span>${L('壓上蠟封', 'Press Wax Seal')}</span></button>
                        </div>
                    </div>
                </div>

                <!-- Anti-Peek Guardian Modal -->
                <div class="wj-modal" id="wj-peek-modal">
                    <div class="wj-modal-card" style="text-align:center;align-items:center;">
                        ${getNightcapGuardianSVG()}
                        <strong style="font-size:0.98rem;">${L('還沒到約定領回時間喔', 'Not quite time to open yet')}</strong>
                        <div id="wj-peek-msg" style="font-size:0.8rem;color:var(--wj-sub);line-height:1.5;"></div>
                        <div style="display:flex;gap:8px;width:100%;justify-content:center;margin-top:4px;">
                            <button class="wj-btn primary" id="wj-peek-stay">${L('繼續交給守護者', 'Leave With Guardian')}</button>
                            <button class="wj-btn" id="wj-peek-force">${L('現在打開看看', 'Open Now')}</button>
                        </div>
                    </div>
                </div>

                <!-- Inspect Worry Modal -->
                <div class="wj-modal" id="wj-inspect-modal">
                    <div class="wj-modal-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;">
                            <strong style="display:flex;align-items:center;gap:6px;">${ico('starFilled', 15)}<span>${L('拆開這份煩惱託管', 'Unfold Stored Worry')}</span></strong>
                            <span style="font-size:0.72rem;color:var(--wj-sub);" id="wj-insp-date"></span>
                        </div>
                        <div id="wj-insp-text" style="background:var(--wj-surface-soft);padding:12px 14px;border-radius:14px;font-size:0.92rem;line-height:1.55;"></div>
                        <div style="font-size:0.75rem;color:var(--wj-sub);">${L('現在回頭看看，這件事後來怎麼樣了？', 'Looking back now, what happened with this worry?')}</div>
                        <div style="display:flex;flex-direction:column;gap:6px;">
                            <button class="wj-btn primary" id="wj-act-dissolve" style="justify-content:center;">${ico('sparkles', 13)}<span>${L('其實沒發生／沒那麼可怕（化為星塵）', 'Never happened / much milder (Turn to Stardust)')}</span></button>
                            <button class="wj-btn" id="wj-act-solved" style="justify-content:center;border-color:var(--wj-gold);color:var(--wj-gold);">${ico('check', 13)}<span>${L('我已經處理完畢！收入勇氣牆', 'I handled it! Add to Courage Wall')}</span></button>
                            <button class="wj-btn" id="wj-act-keep" style="justify-content:center;">${L('還在意，先繼續安心放著', 'Still on my mind, keep stored')}</button>
                        </div>
                    </div>
                </div>

                <!-- Accessible Jar Worry List Modal (Keyboard / Screen Reader Companion) -->
                <div class="wj-modal" id="wj-list-modal">
                    <div class="wj-modal-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;">
                            <strong style="display:flex;align-items:center;gap:6px;">${ico('book', 15)}<span id="wj-list-title">${L('罐內寄放清單', 'Stored Worries List')}</span></strong>
                            <button class="wj-btn" id="wj-list-close" style="padding:4px 8px;" aria-label="${L('關閉清單', 'Close list')}">${ico('close', 13)}</button>
                        </div>
                        <div id="wj-list-content" style="display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow-y:auto;"></div>
                    </div>
                </div>

                <!-- Reality-Check & Courage Medal Wall Modal -->
                <div class="wj-modal" id="wj-wall-modal">
                    <div class="wj-modal-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;">
                            <strong style="display:flex;align-items:center;gap:6px;">${ico('crown', 16)}<span>${L('現實檢核與勇氣勳章牆', 'Reality-Check & Courage Wall')}</span></strong>
                            <button class="wj-btn" id="wj-wall-close" style="padding:4px 8px;">${ico('close', 13)}</button>
                        </div>
                        <div id="wj-wall-content"></div>
                    </div>
                </div>
            </div>
        `;
    };

    let canvas, ctx, dpr = 1, W = 340, H = 260;

    const jarBounds = () => {
        const cx = W / 2 + shakeOffsetX;
        const topY = H * 0.24;
        const botY = H * 0.85;
        const halfW = Math.min(W * 0.34, 114);
        return { cx, topY, botY, halfW };
    };

    const syncBodiesFromJar = () => {
        const { cx, botY } = jarBounds();
        const worries = curJar().worries;
        bodies = worries.map((w, idx) => {
            const wm = WEIGHTS.find(x => x.id === w.weightId) || WEIGHTS[1];
            return {
                id: w.id,
                shape: w.shapeId || 'star',
                x: cx + ((idx % 5) - 2) * 22 + (Math.random() - 0.5) * 10,
                y: botY - wm.r - Math.floor(idx / 4) * 32 - 12,
                vx: 0, vy: 0, r: wm.r,
                rot: Math.random() * Math.PI * 2, vrot: 0,
                fill: wm.fill, deep: wm.deep, stroke: wm.stroke
            };
        });
    };

    // 10x Multi-faceted Worry Tokens inside the Jar
    const drawToken = (b, now) => {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);

        if (b.shape === 'orb') {
            const pulse = 0.88 + 0.12 * Math.sin(now * 0.005 + b.id);
            const g = ctx.createRadialGradient(-b.r * 0.2, -b.r * 0.2, 2, 0, 0, b.r * 1.15);
            g.addColorStop(0, '#FFFDF2');
            g.addColorStop(0.42, '#FCE8A6');
            g.addColorStop(0.76, b.fill);
            g.addColorStop(1, 'rgba(245, 222, 147, 0.18)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(0, 0, b.r * pulse, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = b.stroke; ctx.lineWidth = 1.3; ctx.stroke();
            // Inner firefly core + orbiting spark
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(0, 0, b.r * 0.28 * pulse, 0, Math.PI * 2); ctx.fill();
            const oa = now * 0.004 + b.id;
            ctx.beginPath(); ctx.arc(Math.cos(oa) * b.r * 0.55, Math.sin(oa) * b.r * 0.55, 1.8, 0, Math.PI * 2); ctx.fill();
        } else if (b.shape === 'marble') {
            const g = ctx.createRadialGradient(-b.r * 0.32, -b.r * 0.32, 2, 0, 0, b.r);
            g.addColorStop(0, '#FFFFFF');
            g.addColorStop(0.35, b.fill);
            g.addColorStop(0.85, b.deep || b.stroke);
            g.addColorStop(1, '#443E3A');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(0, 0, b.r * 0.9, 0, Math.PI * 2); ctx.fill();
            // Internal cat-eye ribbon wave
            ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-b.r * 0.55, -b.r * 0.15); ctx.quadraticCurveTo(0, b.r * 0.4, b.r * 0.55, -b.r * 0.1); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.beginPath(); ctx.ellipse(-b.r * 0.3, -b.r * 0.32, b.r * 0.24, b.r * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = b.stroke; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(0, 0, b.r * 0.9, 0, Math.PI * 2); ctx.stroke();
        } else if (b.shape === 'crane') {
            // Multi-plane folded Origami Crane with shaded wings
            ctx.lineJoin = 'round';
            // Back wing
            ctx.fillStyle = b.deep || b.stroke;
            ctx.beginPath(); ctx.moveTo(-b.r * 0.15, 0); ctx.lineTo(b.r * 0.12, -b.r * 0.92); ctx.lineTo(b.r * 0.42, 0); ctx.closePath(); ctx.fill();
            // Body & tail & head
            ctx.fillStyle = b.fill; ctx.strokeStyle = b.stroke; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-b.r * 0.98, -b.r * 0.2); ctx.lineTo(-b.r * 0.52, b.r * 0.38); ctx.lineTo(b.r * 0.52, b.r * 0.38);
            ctx.lineTo(b.r * 0.96, -b.r * 0.45); ctx.lineTo(b.r * 0.42, -b.r * 0.05); ctx.lineTo(-b.r * 0.25, -b.r * 0.82);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            // Front wing fold highlight
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath(); ctx.moveTo(-b.r * 0.45, b.r * 0.25); ctx.lineTo(-b.r * 0.22, -b.r * 0.78); ctx.lineTo(b.r * 0.25, b.r * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
            // 10x Puffed 3D Origami Lucky Star with crisp paper crease facets
            const g = ctx.createRadialGradient(-b.r * 0.2, -b.r * 0.2, 2, 0, 0, b.r);
            g.addColorStop(0, '#FFFFFF');
            g.addColorStop(0.35, b.fill);
            g.addColorStop(1, b.deep || b.stroke);
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const rad = i % 2 === 0 ? b.r : b.r * 0.54;
                const ang = (i * Math.PI) / 5 - Math.PI / 2;
                if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
                else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            }
            ctx.closePath();
            ctx.fillStyle = g; ctx.fill();
            // Stroke the star silhouette FIRST before beginPath() clears it for inner fold creases
            ctx.lineWidth = 1.7; ctx.strokeStyle = b.stroke; ctx.lineJoin = 'round'; ctx.stroke();
            // Origami fold ridges radiating from center
            ctx.strokeStyle = 'rgba(255,255,255,0.52)'; ctx.lineWidth = 1.1;
            for (let i = 0; i < 5; i++) {
                const ang = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * b.r * 0.82, Math.sin(ang) * b.r * 0.82); ctx.stroke();
            }
        }
        ctx.restore();
    };

    const traceApothecaryJar = (id, cx, topY, botY, halfW, neckW, inset = 0) => {
        const hw = halfW - inset;
        const nw = neckW - inset * 0.6;
        const ty = topY + inset * 0.4;
        const by = botY - inset;
        ctx.beginPath();
        if (id === 'work') {
            // Faceted Victorian square-shoulder apothecary bottle
            ctx.moveTo(cx - nw, ty - 14);
            ctx.lineTo(cx + nw, ty - 14);
            ctx.lineTo(cx + nw, ty + 6);
            ctx.lineTo(cx + hw, ty + 24);
            ctx.lineTo(cx + hw, by - 16);
            ctx.quadraticCurveTo(cx + hw, by, cx + hw - 18, by);
            ctx.lineTo(cx - hw + 18, by);
            ctx.quadraticCurveTo(cx - hw, by, cx - hw, by - 16);
            ctx.lineTo(cx - hw, ty + 24);
            ctx.lineTo(cx - nw, ty + 6);
            ctx.closePath();
        } else if (id === 'future') {
            // Round Celestial Alchemy Flask
            const midY = (ty + by) * 0.56;
            ctx.moveTo(cx - nw * 0.9, ty - 14);
            ctx.lineTo(cx + nw * 0.9, ty - 14);
            ctx.bezierCurveTo(cx + nw * 0.9, ty + 14, cx + hw * 1.06, ty + 24, cx + hw * 1.04, midY);
            ctx.bezierCurveTo(cx + hw * 1.02, by - 6, cx + hw * 0.65, by, cx, by);
            ctx.bezierCurveTo(cx - hw * 0.65, by, cx - hw * 1.02, by - 6, cx - hw * 1.04, midY);
            ctx.bezierCurveTo(cx - hw * 1.06, ty + 24, cx - nw * 0.9, ty + 14, cx - nw * 0.9, ty - 14);
            ctx.closePath();
        } else {
            // Classic Botanical Curved Apothecary Jar (sleep)
            ctx.moveTo(cx - nw, ty - 14);
            ctx.lineTo(cx + nw, ty - 14);
            ctx.quadraticCurveTo(cx + nw, ty + 8, cx + hw, ty + 34);
            ctx.lineTo(cx + hw, by - 24);
            ctx.quadraticCurveTo(cx + hw, by, cx + hw - 26, by);
            ctx.lineTo(cx - hw + 26, by);
            ctx.quadraticCurveTo(cx - hw, by, cx - hw, by - 24);
            ctx.lineTo(cx - hw, ty + 34);
            ctx.quadraticCurveTo(cx - nw, ty + 8, cx - nw, ty - 14);
            ctx.closePath();
        }
    };

    const drawJarAndPhysics = (now) => {
        if (document.hidden) {
            lastPhysNow = now;
            if (!destroyed) rafId = requestAnimationFrame(drawJarAndPhysics);
            return;
        }
        const isDark = document.body.classList.contains('dark-mode');
        const jarMeta = JARS.find(j => j.id === state.jarId) || JARS[0];
        const jData = curJar();
        ctx.clearRect(0, 0, W, H);

        shakeVelX += -shakeOffsetX * 0.16;
        shakeVelX *= 0.78;
        shakeOffsetX += shakeVelX;

        const targetLid = jData.sealedUntil ? 1 : 0;
        lidProgress += (targetLid - lidProgress) * 0.12;

        const { cx, topY, botY, halfW } = jarBounds();
        const neckW = halfW * 0.52;

        // Observatory cozy lamp halo & twinkling ambient stardust
        const lampG = ctx.createRadialGradient(cx, (topY + botY) * 0.5, 14, cx, (topY + botY) * 0.5, halfW * 1.9);
        lampG.addColorStop(0, isDark ? 'rgba(212, 163, 115, 0.18)' : 'rgba(244, 220, 154, 0.28)');
        lampG.addColorStop(1, 'rgba(244, 220, 154, 0)');
        ctx.fillStyle = lampG;
        ctx.fillRect(0, 0, W, H);

        ambientStars.forEach(st => {
            const a = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.0024 + st.ph));
            ctx.fillStyle = isDark ? `rgba(245, 226, 168, ${a})` : `rgba(198, 162, 92, ${a * 0.65})`;
            ctx.beginPath(); ctx.arc(st.rx * W, st.ry * H, st.r, 0, Math.PI * 2); ctx.fill();
        });

        // Warm Wooden Apothecary Shelf Surface
        const shelfY = botY + 2;
        const woodG = ctx.createLinearGradient(0, shelfY, 0, H);
        woodG.addColorStop(0, isDark ? '#453A30' : '#DFCFAF');
        woodG.addColorStop(1, isDark ? '#322922' : '#C9B391');
        ctx.fillStyle = woodG;
        ctx.fillRect(0, shelfY, W, H - shelfY);
        ctx.strokeStyle = isDark ? '#5C4D3F' : '#B59B76';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, shelfY); ctx.lineTo(W, shelfY); ctx.stroke();

        // Desk shadow + projected glass caustic stay anchored flat on the wooden shelf (never tilted into mid-air!)
        ctx.fillStyle = isDark ? 'rgba(18,14,11,0.46)' : 'rgba(74,58,44,0.16)';
        ctx.beginPath(); ctx.ellipse(cx + 3, botY + 8, halfW * 0.94, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = jarMeta.caustic;
        ctx.beginPath(); ctx.ellipse(cx + 12, botY + 11, halfW * 0.58, 5.5, 0, 0, Math.PI * 2); ctx.fill();

        // Apply subtle realistic tilt ONLY to the glass bottle & its contents
        ctx.save();
        ctx.translate(cx, botY);
        ctx.rotate(shakeOffsetX * 0.0052);
        ctx.translate(-cx, -botY);

        // Outer glass fill with subtle vertical refraction gradient
        const glassG = ctx.createLinearGradient(cx, topY, cx, botY);
        glassG.addColorStop(0, isDark ? jarMeta.darkTop : jarMeta.tintTop);
        glassG.addColorStop(1, isDark ? jarMeta.darkBot : jarMeta.tintBot);
        traceApothecaryJar(state.jarId, cx, topY, botY, halfW, neckW, 0);
        ctx.fillStyle = glassG;
        ctx.fill();

        // Thick curved glass base meniscus pool
        ctx.save();
        traceApothecaryJar(state.jarId, cx, topY, botY, halfW, neckW, 0);
        ctx.clip();
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.34)';
        ctx.beginPath(); ctx.ellipse(cx, botY - 4, halfW * 0.95, 16, 0, 0, Math.PI * 2); ctx.fill();
        // Delicate frosted botanical/celestial etching watermark on jar back wall
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(92,85,82,0.11)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, (topY + botY) * 0.56, halfW * 0.44, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, (topY + botY) * 0.56, halfW * 0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Step 2D Physics (dt-normalized so 120Hz displays match 60Hz speed)
        const dtScale = Math.min(2.0, Math.max(0.25, (now - (lastPhysNow || now - 16.67)) / 16.67));
        lastPhysNow = now;
        for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            b.vy += 0.44 * dtScale;
            b.vx += -shakeVelX * 0.24 * dtScale;
            const dampX = Math.pow(0.98, dtScale);
            const dampY = Math.pow(0.985, dtScale);
            b.vx *= dampX; b.vy *= dampY;
            b.x += b.vx * dtScale; b.y += b.vy * dtScale;
            b.rot += b.vrot * dtScale; b.vrot *= Math.pow(0.94, dtScale);

            const minX = cx - halfW + b.r + 8;
            const maxX = cx + halfW - b.r - 8;
            const maxY = botY - b.r - 9;
            const minY = topY + b.r + 14;

            if (b.x < minX) { b.x = minX; if (Math.abs(b.vx) > 2.1) playGlassClink(0.032); b.vx = -b.vx * 0.45; b.vrot += b.vy * 0.012; }
            if (b.x > maxX) { b.x = maxX; if (Math.abs(b.vx) > 2.1) playGlassClink(0.032); b.vx = -b.vx * 0.45; b.vrot -= b.vy * 0.012; }
            if (b.y > maxY) { b.y = maxY; if (b.vy > 3.1) playGlassClink(0.038); b.vy = -b.vy * 0.28; b.vx *= 0.85; }
            if (b.y < minY && lidProgress > 0.6) { b.y = minY; b.vy = Math.abs(b.vy) * 0.35; }
        }

        for (let iter = 0; iter < 3; iter++) {
            for (let i = 0; i < bodies.length; i++) {
                for (let j = i + 1; j < bodies.length; j++) {
                    const a = bodies[i], b = bodies[j];
                    const dx = b.x - a.x, dy = b.y - a.y;
                    const dist = Math.hypot(dx, dy) || 0.01;
                    const minD = a.r + b.r - 2;
                    if (dist < minD) {
                        const nx = dx / dist, ny = dy / dist;
                        const ov = (minD - dist) * 0.5;
                        a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
                        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                        if (vn < 0) {
                            const imp = -vn * 0.4;
                            a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
                            a.vrot -= imp * 0.02; b.vrot += imp * 0.02;
                        }
                    }
                }
            }
        }

        // Draw tokens + galaxy swirl particles clipped inside inner wall
        ctx.save();
        traceApothecaryJar(state.jarId, cx, topY, botY, halfW, neckW, 4);
        ctx.clip();
        bodies.forEach(b => drawToken(b, now));
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx; p.y += p.vy; p.life -= 0.02;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.col || '#E5BE67';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        ctx.restore();

        // Inner glass thickness wall outline + outer crisp outline
        traceApothecaryJar(state.jarId, cx, topY, botY, halfW, neckW, 5);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.62)';
        ctx.stroke();

        traceApothecaryJar(state.jarId, cx, topY, botY, halfW, neckW, 0);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = isDark ? '#EDE8E4' : '#5C5552';
        ctx.stroke();

        // Double Hand-Blown Glass Specular Highlights (left broad curve + right rim glint)
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.72)';
        ctx.lineWidth = 4.2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - halfW + 15, topY + 44);
        ctx.quadraticCurveTo(cx - halfW + 12, (topY + botY) * 0.56, cx - halfW + 16, botY - 34);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + halfW - 14, topY + 54);
        ctx.lineTo(cx + halfW - 14, botY - 46);
        ctx.stroke();

        // Textured Tapered Woodgrain Cork Stopper
        const corkY = (topY - 54) + lidProgress * 22;
        const corkW = neckW - 3;
        const corkG = ctx.createLinearGradient(cx - corkW, corkY, cx + corkW, corkY);
        corkG.addColorStop(0, '#C29868');
        corkG.addColorStop(0.35, '#DFBC8E');
        corkG.addColorStop(1, '#AE8254');
        ctx.fillStyle = corkG;
        ctx.strokeStyle = isDark ? '#EDE8E4' : '#5C5552';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(cx - corkW - 3, corkY);
        ctx.lineTo(cx + corkW + 3, corkY);
        ctx.lineTo(cx + corkW - 2, corkY + 25);
        ctx.lineTo(cx - corkW + 2, corkY + 25);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Cork natural grain pores
        ctx.fillStyle = 'rgba(92, 66, 38, 0.35)';
        [[-16, 6], [8, 9], [-5, 14], [18, 15], [-12, 19], [4, 5]].forEach(([px, py]) => {
            ctx.beginPath(); ctx.ellipse(cx + px, corkY + py, 2.2, 1, 0.2, 0, Math.PI * 2); ctx.fill();
        });

        // Thick Rolled Glass Neck Rim (warm translucent amber-gold edge in dark mode instead of stark white)
        ctx.fillStyle = isDark ? '#4B443D' : '#F2ECE2';
        ctx.strokeStyle = isDark ? 'rgba(232, 193, 133, 0.52)' : '#5C5552';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(cx - neckW - 6, topY - 20, (neckW + 6) * 2, 11, 5.5); ctx.fill(); ctx.stroke();

        // Braided Linen Twine Collar + Gently Swinging Parchment Apothecary Tag
        ctx.strokeStyle = '#B58E5A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - neckW - 2, topY - 6);
        ctx.quadraticCurveTo(cx, topY - 2, cx + neckW + 2, topY - 6);
        ctx.stroke();
        ctx.strokeStyle = jarMeta.ribbon;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - neckW - 1, topY - 3);
        ctx.quadraticCurveTo(cx, topY + 1, cx + neckW + 1, topY - 3);
        ctx.stroke();

        // Swinging hanging parchment tag on left shoulder (warm kraft parchment in dark mode for crisp readability)
        const swing = Math.sin(now * 0.002) * 0.05 - shakeVelX * 0.03;
        ctx.save();
        ctx.translate(cx - neckW + 2, topY - 3);
        ctx.rotate(swing);
        ctx.strokeStyle = '#B58E5A'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, 18); ctx.stroke();
        ctx.fillStyle = isDark ? '#4B423A' : '#FFF9EC';
        ctx.strokeStyle = isDark ? '#C9A875' : '#8C755A'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.roundRect(-29, 17, 36, 17, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isDark ? '#F4E6D0' : jarMeta.accent;
        ctx.font = '800 8.5px "Zen Maru Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(jarMeta.tag, -11, 28.5);
        ctx.restore();

        // Scalloped Embossed Wax Seal (stays attached to tilted jar)
        if (lidProgress > 0.45) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, (lidProgress - 0.45) * 1.9);
            const wx = cx, wy = topY + 14;
            ctx.fillStyle = jarMeta.accent;
            ctx.strokeStyle = '#5C5552'; ctx.lineWidth = 1.8;
            ctx.beginPath();
            for (let i = 0; i < 16; i++) {
                const a = (i / 16) * Math.PI * 2;
                const rad = i % 2 === 0 ? 15.5 : 13.8;
                if (i === 0) ctx.moveTo(wx + Math.cos(a) * rad, wy + Math.sin(a) * rad);
                else ctx.lineTo(wx + Math.cos(a) * rad, wy + Math.sin(a) * rad);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,253,245,0.75)'; ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(wx, wy, 9.5, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#FFFDF5';
            ctx.beginPath();
            ctx.moveTo(wx, wy - 5.5); ctx.lineTo(wx + 1.6, wy - 1.6); ctx.lineTo(wx + 5.5, wy);
            ctx.lineTo(wx + 1.6, wy + 1.6); ctx.lineTo(wx, wy + 5.5); ctx.lineTo(wx - 1.6, wy + 1.6);
            ctx.lineTo(wx - 5.5, wy); ctx.lineTo(wx - 1.6, wy - 1.6); ctx.closePath(); ctx.fill();
            ctx.restore();
        }

        ctx.restore();

        // 10x Sleeping Nightcap Dough Guardian anchored flat on the shelf (never tilts in midair & stays visible on 320px!)
        if (lidProgress > 0.45) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, (lidProgress - 0.45) * 1.9);
            const dx = Math.min(W - 26, cx + halfW + 24);
            const dy = botY - 15;
            // Warm moonlight body gradient in dark mode
            const dg = ctx.createRadialGradient(dx - 6, dy - 6, 2, dx, dy, 24);
            dg.addColorStop(0, isDark ? '#F4EDE2' : '#FFFDF9');
            dg.addColorStop(1, isDark ? '#CFC3B3' : '#EBE2D5');
            ctx.fillStyle = dg; ctx.strokeStyle = isDark ? '#4E4743' : '#5C5552'; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(dx, dy - 16);
            ctx.bezierCurveTo(dx + 22, dy - 16, dx + 26, dy + 14, dx, dy + 15);
            ctx.bezierCurveTo(dx - 26, dy + 14, dx - 22, dy - 16, dx, dy - 16);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#7A9F6E'; ctx.strokeStyle = '#58754F'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(dx - 13, dy - 11); ctx.quadraticCurveTo(dx + 2, dy - 30, dx + 19, dy - 15); ctx.quadraticCurveTo(dx + 4, dy - 14, dx - 13, dy - 11); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#F4DC9A';
            ctx.beginPath(); ctx.arc(dx + 20, dy - 13, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(245, 189, 178, 0.85)';
            ctx.beginPath(); ctx.ellipse(dx - 11, dy + 3, 4.2, 2.4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(dx + 11, dy + 3, 4.2, 2.4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#5C5552'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(dx - 9, dy - 1); ctx.quadraticCurveTo(dx - 6, dy + 2.5, dx - 3, dy - 1);
            ctx.moveTo(dx + 3, dy - 1); ctx.quadraticCurveTo(dx + 6, dy + 2.5, dx + 9, dy - 1);
            ctx.stroke();
            const zFloat = ((now * 0.015) % 16);
            ctx.fillStyle = `rgba(122, 159, 110, ${(1 - zFloat / 16) * 0.8})`;
            ctx.font = '800 9px "Zen Maru Gothic", sans-serif';
            ctx.fillText('z', dx + 16 + Math.sin(now * 0.004) * 3, dy - 22 - zFloat);
            ctx.restore();
        }
        if (!destroyed) rafId = requestAnimationFrame(drawJarAndPhysics);
    };

    const resolveSealLabel = (jData) => {
        const opt = jData && jData.sealOpt;
        if (opt === '2h') return L('2 小時後', '2 Hours');
        if (opt === 'morning') return L('明天早上 09:00', 'Tomorrow 09:00');
        if (opt === '3days') return L('三天後', '3 Days');
        if (opt === 'forever') return L('永久託管', 'Forever');
        return (jData && jData.sealLabel) || L('封蠟託管中', 'Wax-Sealed');
    };

    const refreshTopUI = () => {
        const jData = curJar();
        const isSealed = Boolean(jData.sealedUntil);
        JARS.forEach(j => {
            const el = container.querySelector(`[data-jcnt="${j.id}"]`);
            if (el) el.textContent = vault.jars[j.id].worries.length;
        });
        const wallLbl = container.querySelector('#wj-wall-lbl');
        if (wallLbl) wallLbl.textContent = `${L('勇氣勳章牆', 'Courage Wall')} (${vault.stats.dissolved + vault.stats.solved})`;

        const toggleBtn = container.querySelector('#wj-seal-toggle');
        if (toggleBtn) {
            toggleBtn.className = `wj-btn ${isSealed ? '' : 'primary'}`;
            toggleBtn.innerHTML = `${ico(isSealed ? 'unlock' : 'lock', 13)}<span>${isSealed ? L('開啟瓶蓋檢視', 'Unseal Jar') : L('旋蓋封蠟託管', 'Wax-Seal Jar')}</span>`;
        }
        const banner = container.querySelector('#wj-seal-banner');
        if (banner) {
            if (isSealed) {
                const rem = jData.sealedUntil === 'forever'
                    ? L('永久安心託管中，不必再掛心', 'Safely vaulted forever—rest easy')
                    : `${resolveSealLabel(jData)} · ${formatRemaining(jData.sealedUntil)}`;
                banner.textContent = rem;
            } else {
                banner.textContent = L('拖曳左右搖晃玻璃罐看星雲漩渦；點擊任一顆即可打開檢視', 'Drag to shake & swirl stardust; tap any token inside to inspect.');
            }
        }
    };

    let foldCommitting = false;
    let foldCommitTimer = null;
    let lastPhysNow = 0;

    const commitWorryIntoJar = (text) => {
        if (!text) return;
        const wm = WEIGHTS.find(w => w.id === state.weightId) || WEIGHTS[1];
        const d = new Date();
        const wObj = {
            id: Date.now() + Math.floor(Math.random() * 999),
            text,
            weightId: state.weightId,
            shapeId: state.shapeId,
            date: `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
        };
        curJar().worries.push(wObj);
        persist();

        const { cx, topY } = jarBounds();
        bodies.push({
            id: wObj.id,
            shape: state.shapeId,
            x: cx + (Math.random() - 0.5) * 24,
            y: topY - 12,
            vx: (Math.random() - 0.5) * 2.5,
            vy: 1.5,
            r: wm.r,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.14,
            fill: wm.fill,
            deep: wm.deep,
            stroke: wm.stroke
        });
        playGlassClink(0.09);
        window.triggerHaptic?.(14);
        refreshTopUI();
    };

    const startFoldRitual = (text) => {
        const wm = WEIGHTS.find(w => w.id === state.weightId) || WEIGHTS[1];
        state.pendingFoldText = text;
        state.foldStep = 0;
        foldCommitting = false;

        const ov = container.querySelector('#wj-fold-overlay');
        const paper = container.querySelector('#wj-fold-paper');
        const cap = container.querySelector('#wj-fold-caption');
        paper.className = 'wj-fold-paper';
        paper.style.setProperty('--fold-col', wm.fill);
        paper.textContent = text;
        cap.textContent = L('點擊紙張第 1 摺：把沉重感輕輕對折', 'Tap to Fold #1: Gently fold the weight in half');
        ov.classList.add('show');
        playPaperFold();
    };

    const advanceFoldStep = () => {
        if (foldCommitting) return;
        const ov = container.querySelector('#wj-fold-overlay');
        const paper = container.querySelector('#wj-fold-paper');
        const cap = container.querySelector('#wj-fold-caption');
        state.foldStep++;
        playPaperFold();
        window.triggerHaptic?.(10);
        window.SafeFX?.burst(paper, { count: 9, shape: 'star', colors: ['#7A9F6E', '#D4A373', '#F4DC9A'], speed: 3.1, ring: false });

        if (state.foldStep === 1) {
            paper.classList.add('step1');
            cap.textContent = L('點擊紙張第 2 摺：折成柔和的星光形狀', 'Tap to Fold #2: Shape into a soft glowing token');
        } else if (state.foldStep === 2) {
            paper.classList.add('step2');
            cap.textContent = L('最後一捏：點擊投入玻璃罐中！', 'Final pinch: Tap to drop safely into the jar!');
        } else {
            foldCommitting = true;
            paper.classList.add('step3');
            cap.textContent = L('已安穩收進玻璃罐中', 'Safely stored inside the jar');
            const toCommit = state.pendingFoldText;
            state.pendingFoldText = '';
            foldCommitTimer = setTimeout(() => {
                foldCommitTimer = null;
                foldCommitting = false;
                if (destroyed) return;
                ov.classList.remove('show');
                commitWorryIntoJar(toCommit);
            }, 340);
        }
    };

    const spawnSwirlDust = (cx, cy, count = 16) => {
        if (window.SafeFX?.prefersReducedMotion?.()) return;
        for (let i = 0; i < count; i++) {
            particles.push({
                x: cx + (Math.random() - 0.5) * 90,
                y: cy + (Math.random() - 0.5) * 80,
                vx: (Math.random() - 0.5) * 2.4,
                vy: -0.8 - Math.random() * 2.2,
                r: 1.5 + Math.random() * 2.8,
                col: i % 2 === 0 ? '#F2D68A' : '#CFE3C8',
                life: 1
            });
        }
    };

    const renderCourageWall = () => {
        const box = container.querySelector('#wj-wall-content');
        if (!box) return;
        const activeTotal = JARS.reduce((s, j) => s + vault.jars[j.id].worries.length, 0);
        const dissolved = vault.stats.dissolved;
        const solved = vault.stats.solved;
        const conquered = dissolved + solved;
        const grand = Math.max(1, conquered + activeTotal);
        const pct = Math.round((conquered / grand) * 100);
        const C = 2 * Math.PI * 34;

        box.innerHTML = `
            <div class="wj-donut-row">
                <svg width="86" height="86" viewBox="0 0 86 86" style="flex-shrink:0;">
                    <circle cx="43" cy="43" r="34" fill="none" stroke="var(--wj-border)" stroke-width="9"/>
                    <circle cx="43" cy="43" r="34" fill="none" stroke="var(--wj-accent)" stroke-width="9" stroke-linecap="round"
                        stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" transform="rotate(-90 43 43)"/>
                    <text x="43" y="48" text-anchor="middle" font-size="16" font-weight="900" fill="var(--wj-ink)">${pct}%</text>
                </svg>
                <div style="font-size:0.78rem;line-height:1.6;">
                    <div><strong>${L(`已安然度過比例：${pct}%`, `Overcome Rate: ${pct}%`)}</strong></div>
                    <div style="color:var(--wj-sub);">${L(`化為星塵（沒發生）：${dissolved} 件`, `Dissolved (Mild/Unfounded): ${dissolved}`)}</div>
                    <div style="color:var(--wj-sub);">${L(`親手解決（勇氣）：${solved} 件`, `Handled with Courage: ${solved}`)}</div>
                    <div style="color:var(--wj-sub);">${L(`目前三罐合計託管：${activeTotal} 件`, `Currently Stored: ${activeTotal}`)}</div>
                </div>
            </div>
            <div style="font-size:0.76rem;font-weight:800;margin-top:4px;">${L('最近跨過去的煩惱紀錄', 'Recently Overcome Worries')}</div>
            <div class="wj-history-list">
                ${(vault.history || []).length ? vault.history.slice(0, 12).map(h => `
                    <div class="wj-hist-item">
                        <span>${escapeHTML(h.text)}</span>
                        <span style="color:var(--wj-accent);font-weight:800;flex-shrink:0;">${h.outcome === 'solved' ? L('已解決', 'Handled') : L('已消散', 'Dissolved')}</span>
                    </div>
                `).join('') : `<div style="font-size:0.76rem;color:var(--wj-sub);padding:10px;text-align:center;">${L('當你之後打開罐子發現煩惱其實沒那麼可怕時，都會珍藏在這面牆上。', 'When you open the jar later and see how you made it through, those moments live here.')}</div>`}
            </div>
        `;
    };

    const bindEvents = () => {
        container.querySelectorAll('.wj-jar-tab').forEach(btn => {
            btn.onclick = () => {
                state.jarId = btn.dataset.jar;
                container.querySelectorAll('.wj-jar-tab').forEach(b => b.classList.toggle('active', b === btn));
                lidProgress = curJar().sealedUntil ? 1 : 0;
                syncBodiesFromJar();
                refreshTopUI();
                playGlassClink(0.06);
            };
        });

        container.querySelectorAll('[data-w]').forEach(btn => {
            btn.onclick = () => {
                state.weightId = btn.dataset.w;
                container.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });
        container.querySelectorAll('[data-sh]').forEach(btn => {
            btn.onclick = () => {
                state.shapeId = btn.dataset.sh;
                container.querySelectorAll('[data-sh]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });

        const input = container.querySelector('#wj-input');
        const startSubmit = () => {
            const val = input.value.trim();
            if (!val) return;
            // Respect wax-sealed cork: never drop worries straight through a sealed lid!
            const isSealedNow = curJar().sealedUntil === 'forever' || (curJar().sealedUntil && Date.now() < curJar().sealedUntil);
            if (isSealedNow) {
                playGlassClink(0.08);
                const tip = container.querySelector('#wj-seal-badge');
                if (tip) {
                    tip.style.transform = 'scale(1.06)';
                    setTimeout(() => { tip.style.transform = ''; }, 280);
                }
                window.SafeUI?.confirm?.({
                    title: L('這個瓶子目前正在封存休養中', 'This Jar Is Currently Wax-Sealed'),
                    body: L('封存期間不需再把新煩惱塞進來打擾自己喔！你可以切換到其他未封存的瓶子，或是選擇「先解開封蠟」再寄放。', 'While sealed, new worries stay out so your mind can rest. Switch to another jar or unseal this jar first.'),
                    confirmLabel: L('解開封蠟並繼續摺紙', 'Unseal & Fold'),
                    cancelLabel: L('維持封存', 'Keep Sealed')
                }).then((unseal) => {
                    if (unseal) {
                        curJar().sealedUntil = null;
                        curJar().sealLabel = '';
                        persist();
                        refreshTopUI();
                        startFoldRitual(val);
                    }
                });
                return;
            }
            startFoldRitual(val);
        };
        container.querySelector('#wj-drop-btn').onclick = startSubmit;
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') startSubmit(); });

        container.querySelector('#wj-fold-paper').onclick = advanceFoldStep;
        container.querySelector('#wj-fold-skip').onclick = () => {
            if (foldCommitting || !state.pendingFoldText) return;
            foldCommitting = true;
            const toCommit = state.pendingFoldText;
            state.pendingFoldText = '';
            input.value = '';
            container.querySelector('#wj-fold-overlay').classList.remove('show');
            commitWorryIntoJar(toCommit);
            foldCommitting = false;
        };
        container.querySelector('#wj-fold-cancel').onclick = () => {
            if (foldCommitTimer) { clearTimeout(foldCommitTimer); foldCommitTimer = null; }
            foldCommitting = false;
            // Preserve the user's typed text back into the input instead of losing it!
            if (state.pendingFoldText && !input.value) input.value = state.pendingFoldText;
            state.pendingFoldText = '';
            container.querySelector('#wj-fold-overlay').classList.remove('show');
        };

        const sealModal = container.querySelector('#wj-seal-modal');
        const peekModal = container.querySelector('#wj-peek-modal');
        const inspModal = container.querySelector('#wj-inspect-modal');
        const wallModal = container.querySelector('#wj-wall-modal');
        const listModal = container.querySelector('#wj-list-modal');

        container.querySelector('#wj-open-list').onclick = () => {
            const j = curJar();
            if (j.sealedUntil && (j.sealedUntil === 'forever' || j.sealedUntil > Date.now())) {
                container.querySelector('#wj-peek-msg').textContent = j.sealedUntil === 'forever'
                    ? L('這罐你曾約定永久交給守護者保管。真的要現在打開它嗎？', 'You entrusted this jar forever. Are you sure you want to unseal it now?')
                    : `${formatRemaining(j.sealedUntil)}. ${L('麵糰守護者還在幫你顧著，真的要提早打開嗎？', 'The Dough Guardian is still watching over it—open early?')}`;
                peekModal.classList.add('open');
                return;
            }
            const listContent = container.querySelector('#wj-list-content');
            const jMeta = JARS.find(x => x.id === state.jarId) || JARS[0];
            container.querySelector('#wj-list-title').textContent = `${jMeta.name} (${j.worries.length})`;
            if (!j.worries.length) {
                listContent.innerHTML = `<div style="font-size:0.8rem;color:var(--wj-sub);padding:12px;text-align:center;">${L('這個玻璃罐目前是空的，安心放空一下吧。', 'This jar is currently empty. Take a quiet breath.')}</div>`;
            } else {
                listContent.innerHTML = j.worries.map(w => `
                    <button type="button" class="wj-btn" data-open-wid="${w.id}" style="width:100%;justify-content:space-between;text-align:left;padding:9px 11px;">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1 1 auto;">${escapeHTML(w.text)}</span>
                        <span style="font-size:0.68rem;color:var(--wj-sub);flex-shrink:0;">${escapeHTML(w.date || '')}</span>
                    </button>
                `).join('');
                listContent.querySelectorAll('[data-open-wid]').forEach(btn => {
                    btn.onclick = () => {
                        const worry = j.worries.find(w => String(w.id) === btn.dataset.openWid);
                        if (!worry) return;
                        listModal.classList.remove('open');
                        state.inspectingId = worry.id;
                        container.querySelector('#wj-insp-text').textContent = worry.text;
                        container.querySelector('#wj-insp-date').textContent = `${L('寄放於', 'Stored')} ${worry.date}`;
                        inspModal.classList.add('open');
                        playGlassClink(0.07);
                    };
                });
            }
            listModal.classList.add('open');
        };
        container.querySelector('#wj-list-close').onclick = () => listModal.classList.remove('open');

        container.querySelector('#wj-open-wall').onclick = () => {
            renderCourageWall();
            wallModal.classList.add('open');
        };
        container.querySelector('#wj-wall-close').onclick = () => wallModal.classList.remove('open');

        container.querySelector('#wj-seal-toggle').onclick = () => {
            window.resumeAudioContext?.();
            const j = curJar();
            if (j.sealedUntil) {
                const stillLocked = j.sealedUntil === 'forever' || j.sealedUntil > Date.now();
                if (stillLocked) {
                    container.querySelector('#wj-peek-msg').textContent = j.sealedUntil === 'forever'
                        ? L('這罐你曾約定永久交給守護者保管。真的要現在打開它嗎？', 'You entrusted this jar forever. Are you sure you want to unseal it now?')
                        : `${formatRemaining(j.sealedUntil)}. ${L('麵糰守護者還在幫你顧著，真的要提早打開嗎？', 'The Dough Guardian is still watching over it—open early?')}`;
                    peekModal.classList.add('open');
                } else {
                    j.sealedUntil = null; j.sealLabel = ''; persist(); playCorkPop(false); refreshTopUI();
                }
            } else {
                sealModal.classList.add('open');
            }
        };

        container.querySelector('#wj-peek-stay').onclick = () => peekModal.classList.remove('open');
        container.querySelector('#wj-peek-force').onclick = () => {
            curJar().sealedUntil = null;
            curJar().sealLabel = '';
            persist();
            peekModal.classList.remove('open');
            playCorkPop(false);
            refreshTopUI();
        };

        const activeTimeOpt = container.querySelector('.wj-time-opt.active');
        if (activeTimeOpt && activeTimeOpt.dataset.topt) state.selectedSealOpt = activeTimeOpt.dataset.topt;
        container.querySelectorAll('.wj-time-opt').forEach(btn => {
            btn.onclick = () => {
                state.selectedSealOpt = btn.dataset.topt;
                container.querySelectorAll('.wj-time-opt').forEach(b => b.classList.toggle('active', b === btn));
            };
        });
        container.querySelector('#wj-seal-cancel').onclick = () => sealModal.classList.remove('open');
        container.querySelector('#wj-seal-confirm').onclick = () => {
            const now = Date.now();
            const opt = state.selectedSealOpt;
            curJar().sealOpt = opt;
            if (opt === '2h') { curJar().sealedUntil = now + 7200000; curJar().sealLabel = L('2 小時後', '2 Hours'); }
            else if (opt === 'morning') {
                const nextMorning = new Date();
                nextMorning.setDate(nextMorning.getDate() + 1);
                nextMorning.setHours(9, 0, 0, 0);
                curJar().sealedUntil = nextMorning.getTime();
                curJar().sealLabel = L('明天早上 09:00', 'Tomorrow 09:00');
            }
            else if (opt === '3days') { curJar().sealedUntil = now + 72 * 3600000; curJar().sealLabel = L('三天後', '3 Days'); }
            else { curJar().sealedUntil = 'forever'; curJar().sealLabel = L('永久託管', 'Forever'); }
            persist();
            sealModal.classList.remove('open');
            playCorkPop(true);
            refreshTopUI();
        };

        let dragging = false, lastX = 0, moved = 0;
        canvas.addEventListener('pointerdown', (e) => {
            e.preventDefault(); window.resumeAudioContext?.();
            dragging = true; lastX = e.clientX; moved = 0;
            canvas.setPointerCapture?.(e.pointerId);
        });
        canvas.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            e.preventDefault();
            const dx = e.clientX - lastX;
            lastX = e.clientX; moved += Math.abs(dx);
            shakeOffsetX = Math.max(-28, Math.min(28, shakeOffsetX + dx * 0.45));
            shakeVelX = dx * 0.42;
            if (Math.abs(dx) > 6 && particles.length < 48) {
                const { cx, topY, botY } = jarBounds();
                spawnSwirlDust(cx, (topY + botY) * 0.55, 3);
            }
        });
        const endCanvas = (e) => {
            if (!dragging) return;
            dragging = false; window.SafeUI?.safeReleasePointer(canvas, e.pointerId);
            if (moved < 10) {
                const j = curJar();
                if (j.sealedUntil && (j.sealedUntil === 'forever' || j.sealedUntil > Date.now())) {
                    container.querySelector('#wj-peek-msg').textContent = j.sealedUntil === 'forever'
                        ? L('這罐你曾約定永久交給守護者保管。真的要現在打開它嗎？', 'You entrusted this jar forever. Are you sure you want to unseal it now?')
                        : `${formatRemaining(j.sealedUntil)}. ${L('麵糰守護者還在幫你顧著，真的要提早打開嗎？', 'The Dough Guardian is still watching over it—open early?')}`;
                    peekModal.classList.add('open');
                    return;
                }
                const r = canvas.getBoundingClientRect();
                const lx = (e.clientX - r.left) * (W / Math.max(1, r.width));
                const ly = (e.clientY - r.top) * (H / Math.max(1, r.height));
                const hit = bodies.find(b => Math.hypot(b.x - lx, b.y - ly) <= b.r + 8);
                if (hit) {
                    const worry = j.worries.find(w => w.id === hit.id);
                    if (worry) {
                        state.inspectingId = worry.id;
                        container.querySelector('#wj-insp-text').textContent = worry.text;
                        container.querySelector('#wj-insp-date').textContent = `${L('寄放於', 'Stored')} ${worry.date}`;
                        inspModal.classList.add('open');
                        playGlassClink(0.07);
                    }
                }
            }
        };
        canvas.addEventListener('pointerup', endCanvas);
        canvas.addEventListener('pointercancel', endCanvas);

        const removeInspected = (statField) => {
            const idx = curJar().worries.findIndex(w => w.id === state.inspectingId);
            const body = bodies.find(b => b.id === state.inspectingId);
            if (idx >= 0) {
                const [removed] = curJar().worries.splice(idx, 1);
                if (statField) {
                    vault.stats[statField]++;
                    vault.history = vault.history || [];
                    vault.history.unshift({ text: removed.text, outcome: statField, date: removed.date });
                    if (vault.history.length > 30) vault.history.pop();
                    window.SafeSanctuary?.recordActivity({ featureId: 'worry_jar', labelZh: '煩惱化解釋放', labelEn: 'Worry Released', dewdrops: 3 });
                }
                persist();
                if (body) spawnSwirlDust(body.x, body.y, 28);
                window.SafeFX?.burst(container.querySelector('#wj-canvas'), {
                    count: 22, shape: ['star', 'petal'], colors: ['#F4DC9A', '#9BC58B', '#D4A373', '#FFFFFF'], speed: 4.8
                });
                syncBodiesFromJar();
                playGlassClink(0.1);
                refreshTopUI();
            }
            inspModal.classList.remove('open');
        };
        container.querySelector('#wj-act-dissolve').onclick = () => removeInspected('dissolved');
        container.querySelector('#wj-act-solved').onclick = () => removeInspected('solved');
        container.querySelector('#wj-act-keep').onclick = () => inspModal.classList.remove('open');

        countdownTimer = setInterval(() => {
            if (curJar().sealedUntil && curJar().sealedUntil !== 'forever') refreshTopUI();
        }, 1000);

        window.currentFeatureBack = () => {
            const openM = container.querySelector('.wj-modal.open');
            if (openM) { openM.classList.remove('open'); return true; }
            const foldOv = container.querySelector('#wj-fold-overlay');
            if (foldOv?.classList.contains('show')) {
                if (foldCommitTimer) { clearTimeout(foldCommitTimer); foldCommitTimer = null; }
                foldCommitting = false;
                foldOv.classList.remove('show');
                return true;
            }
            return false;
        };
    };

    let destroyed = false;
    let bootRaf = null;
    let resizeObs = null;
    window.currentFeatureCleanup = () => {
        destroyed = true;
        if (bootRaf) cancelAnimationFrame(bootRaf);
        if (rafId) cancelAnimationFrame(rafId);
        if (foldCommitTimer) { clearTimeout(foldCommitTimer); foldCommitTimer = null; }
        if (resizeObs) { try { resizeObs.disconnect(); } catch (e) {} resizeObs = null; }
        clearInterval(countdownTimer);
    };

    const syncJarCanvasSize = () => {
        if (!canvas || !ctx) return;
        const nw = Math.max(260, Math.round(canvas.clientWidth || canvas.getBoundingClientRect().width || 340));
        const nh = Math.max(200, Math.round(canvas.clientHeight || canvas.getBoundingClientRect().height || 260));
        const pw = Math.round(nw * dpr);
        const ph = Math.round(nh * dpr);
        if (nw === W && nh === H && canvas.width === pw && canvas.height === ph) return;
        W = nw; H = nh;
        canvas.width = pw; canvas.height = ph;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    buildHTML();
    bootRaf = requestAnimationFrame(() => {
        bootRaf = null;
        if (destroyed) return;
        canvas = container.querySelector('#wj-canvas');
        if (!canvas) return;
        ctx = canvas.getContext('2d');
        dpr = Math.min(2, window.devicePixelRatio || 1);
        syncJarCanvasSize();
        if (typeof ResizeObserver !== 'undefined') {
            resizeObs = new ResizeObserver(syncJarCanvasSize);
            resizeObs.observe(canvas);
        }
        syncBodiesFromJar();
        refreshTopUI();
        bindEvents();
        rafId = requestAnimationFrame(drawJarAndPhysics);
    });
};
