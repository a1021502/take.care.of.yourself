/*
 * Safe Space - Feature: Thought Conveyor (v3.0 Minimalist Entry + 10x ACT Panorama Station)
 * Streamlined uncluttered initial UI with collapsible Scene & Mode drawer + collapsible Preset Thoughts tray,
 * retaining 100% of ACT Cognitive Defusion features and upgrading all 4 scenes + thought carriers + Observer Dough to 10x SVG detail.
 * 100% Bilingual (zh-TW / en). Zero color emoji.
 */

renderers.renderConveyor = (container) => {
    const ico = (name, size = 12) => window.SafeUI.ico(name, size);
    const L = window.SafeUI.L;

    const PRESETS = [
        L('萬一明天搞砸怎麼辦', 'What if I mess up tomorrow?'),
        L('剛剛是不是說錯話了', 'Did I just say the wrong thing?'),
        L('我覺得自己不夠好', 'I feel like I am not enough'),
        L('這件事永遠做不完', 'This will never get finished'),
        L('大家會不會討厭我', 'What if everyone dislikes me?'),
        L('腦袋停不下來一直想', 'My mind will not stop racing'),
        L('如果做不到完美就完了', 'If it is not perfect, I failed'),
        L('他們沒回訊息是不是生氣了', 'No reply—are they mad at me?')
    ];

    const CUSTOMS_TAGS = [
        '',
        L('只是對未來的猜測', 'Future Prediction'),
        L('過去的回放錄音', 'Past Replay'),
        L('內在批判聲', 'Inner Critic'),
        L('大腦保護警報', 'Brain Alarm')
    ];

    const SCENE_NAMES = {
        belt: L('溫室輸送帶', 'Botanical Belt'),
        stream: L('月光溪流', 'Lantern Stream'),
        cloud: L('暮色雲海', 'Twilight Clouds'),
        train: L('雪夜列車', 'Snowy Express')
    };

    let state = {
        scene: 'belt', // belt | stream | cloud | train
        speed: 1.0,
        watchedCount: 0,
        zoomedOut: false,
        ambienceOn: false,
        mindfulActive: false,
        mindfulLeftSec: 180,
        overheat: 0,
        settingsOpen: false,
        presetsOpen: false,
        items: []
    };

    let rafId = null;
    let heldItemId = null;
    let lastFrameTime = performance.now();
    let uidCounter = 1;
    let mindfulTick = null;
    let mindfulSpawnAccum = 0;
    let ambGraph = null;
    let scParticles = [];
    let steamPuffs = [];

    const playSoftStep = (freq = 440) => {
        window.SafeAudio?.tone({ freq, endFreq: freq * 1.15, type: 'sine', dur: 0.16, vol: 0.065, attack: 0.008 });
    };

    const playSingMelody = () => {
        window.SafeAudio?.chord([523.25, 659.25, 783.99, 659.25, 880.00, 783.99], {
            type: 'triangle', dur: 0.22, vol: 0.085, stagger: 0.11, attack: 0.008
        });
    };

    const stopAmbience = () => {
        if (ambGraph) {
            try { ambGraph.src.stop(); ambGraph.gain.disconnect(); } catch (e) {}
            ambGraph = null;
        }
        window.setBgmDucked?.(false);
    };

    const updateAmbience = () => {
        if (!state.ambienceOn || !window.canPlaySfx || !window.canPlaySfx()) {
            stopAmbience();
            return;
        }
        const ctx = window.getSafeAudioContext();
        const noiseBuf = window.getSharedNoiseBuffer(3.0);
        if (!ctx || !noiseBuf) return;
        window.setBgmDucked?.(true);
        if (!ambGraph) {
            const src = ctx.createBufferSource();
            src.buffer = noiseBuf;
            src.loop = true;
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();
            src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
            src.start();
            ambGraph = { ctx, src, filter, gain };
        }
        const now = ctx.currentTime;
        if (state.scene === 'stream') {
            ambGraph.filter.type = 'bandpass';
            ambGraph.filter.frequency.setTargetAtTime(950, now, 0.2);
            ambGraph.gain.gain.setTargetAtTime(0.045, now, 0.2);
        } else if (state.scene === 'train') {
            ambGraph.filter.type = 'lowpass';
            ambGraph.filter.frequency.setTargetAtTime(280, now, 0.2);
            ambGraph.gain.gain.setTargetAtTime(0.06, now, 0.2);
        } else {
            ambGraph.filter.type = 'lowpass';
            ambGraph.filter.frequency.setTargetAtTime(420, now, 0.2);
            ambGraph.gain.gain.setTargetAtTime(0.032, now, 0.2);
        }
    };

    // 10x Architectural & Botanical Scene Panorama SVGs
    const getSceneBgSVG = (scene) => {
        if (scene === 'belt') {
            const rollers = [68, 152, 236, 320, 404, 488, 554].map(cx => `
                <g class="cv-gear-spin">
                    <circle cx="${cx}" cy="194" r="11" fill="#E6D6BC" stroke="#7A654D" stroke-width="2"/>
                    <circle cx="${cx}" cy="194" r="4" fill="#B58E5A"/>
                    <line x1="${cx - 8}" y1="194" x2="${cx + 8}" y2="194" stroke="#7A654D" stroke-width="1.4"/>
                    <line x1="${cx}" y1="186" x2="${cx}" y2="202" stroke="#7A654D" stroke-width="1.4"/>
                </g>
            `).join('');
            return `
                <defs>
                    <linearGradient id="cvBeltDeck" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#8A7E74" stop-opacity="0.32"/>
                        <stop offset="50%" stop-color="#6E645C" stop-opacity="0.22"/>
                        <stop offset="100%" stop-color="#5C5552" stop-opacity="0.38"/>
                    </linearGradient>
                </defs>
                <!-- Victorian Botanical Glasshouse Rafters -->
                <path d="M0 78 Q150 14 300 78 T600 78" fill="none" stroke="rgba(122,159,110,0.28)" stroke-width="2"/>
                <path d="M100 0 V90 M220 0 V74 M380 0 V74 M500 0 V90" stroke="rgba(122,159,110,0.18)" stroke-width="1.5"/>
                <!-- Hanging Botanical Vines -->
                <path d="M55 0 Q64 26 52 52 M56 22 Q44 26 42 32 M58 36 Q70 38 72 44" stroke="#7A9F6E" stroke-width="1.8" fill="none" opacity="0.55"/>
                <path d="M542 0 Q534 28 546 56 M540 24 Q526 26 524 34 M544 40 Q558 42 558 48" stroke="#7A9F6E" stroke-width="1.8" fill="none" opacity="0.55"/>
                <!-- Hanging Warm Brass Lamps -->
                <line x1="170" y1="0" x2="170" y2="34" stroke="#B58E5A" stroke-width="1.6"/>
                <path d="M158 34 Q170 24 182 34 Z" fill="#C9A26B" stroke="#7A654D" stroke-width="1.4"/>
                <circle cx="170" cy="39" r="9" fill="#F6DFA0" opacity="0.35" class="cv-lantern-glow"/>
                <line x1="430" y1="0" x2="430" y2="34" stroke="#B58E5A" stroke-width="1.6"/>
                <path d="M418 34 Q430 24 442 34 Z" fill="#C9A26B" stroke="#7A654D" stroke-width="1.4"/>
                <circle cx="430" cy="39" r="9" fill="#F6DFA0" opacity="0.35" class="cv-lantern-glow"/>
                <!-- Riveted Conveyor Deck & Brass Track -->
                <rect x="0" y="136" width="600" height="46" fill="url(#cvBeltDeck)"/>
                <line x1="0" y1="136" x2="600" y2="136" stroke="#B58E5A" stroke-width="3"/>
                <line x1="0" y1="182" x2="600" y2="182" stroke="#8C7355" stroke-width="3"/>
                <line class="cv-belt-dash" x1="0" y1="159" x2="600" y2="159" stroke="#7A9F6E" stroke-width="5" stroke-linecap="round"/>
                ${rollers}
                <!-- Velvet Entrance & Exit Arch Curtains -->
                <path d="M0 0 H42 Q26 70 36 142 Q22 170 30 210 H0 Z" fill="#6D8F63" opacity="0.38"/>
                <path d="M0 0 H24 Q14 80 22 210 H0 Z" fill="#58754F" opacity="0.4"/>
                <path d="M600 0 H558 Q574 70 564 142 Q578 170 570 210 H600 Z" fill="#6D8F63" opacity="0.38"/>
                <path d="M600 0 H576 Q586 80 578 210 H600 Z" fill="#58754F" opacity="0.4"/>
            `;
        }
        if (scene === 'stream') {
            return `
                <!-- Distant Misty Hills -->
                <path d="M0 95 Q110 42 240 82 T490 66 T600 92 L600 130 L0 130 Z" fill="rgba(122,159,110,0.18)"/>
                <path d="M0 112 Q160 72 320 98 T600 84 L600 135 L0 135 Z" fill="rgba(110,143,159,0.15)"/>
                <!-- Stream Bed & Translucent Ripples -->
                <path d="M0 104 Q150 86 300 108 T600 98 L600 216 Q450 230 300 206 T0 220 Z" fill="rgba(110,152,164,0.26)"/>
                <path class="cv-stream-wave" d="M0 128 Q150 114 300 132 T600 126" stroke="#FFFFFF" stroke-width="2.4" opacity="0.7" fill="none"/>
                <path class="cv-stream-wave" d="M0 162 Q150 148 300 166 T600 158" stroke="#FFFFFF" stroke-width="2" opacity="0.55" fill="none"/>
                <path class="cv-stream-wave" d="M0 194 Q150 182 300 198 T600 192" stroke="#FFFFFF" stroke-width="1.6" opacity="0.4" fill="none"/>
                <!-- Draping Weeping Willow Branches -->
                <path d="M0 0 Q55 32 95 22 M32 16 Q28 54 34 86 M64 24 Q60 64 68 94 M88 23 Q90 52 84 78" stroke="#6E9464" stroke-width="1.8" fill="none" opacity="0.6"/>
                <path d="M600 0 Q545 30 502 18 M568 15 Q572 56 562 88 M532 22 Q536 62 526 90" stroke="#6E9464" stroke-width="1.8" fill="none" opacity="0.6"/>
                <!-- Floating Lily Pads & Lotus Blossoms -->
                <g opacity="0.82">
                    <path d="M78 198 A18 9 0 1 1 92 194 L84 198 Z" fill="#89B07C" stroke="#58754F" stroke-width="1.2"/>
                    <ellipse cx="86" cy="193" rx="6" ry="3.5" fill="#F7CBD4" stroke="#C87D8E" stroke-width="1"/>
                    <path d="M506 116 A16 8 0 1 1 519 112 L512 116 Z" fill="#89B07C" stroke="#58754F" stroke-width="1.2"/>
                    <ellipse cx="513" cy="112" rx="5" ry="3" fill="#F7CBD4" stroke="#C87D8E" stroke-width="1"/>
                </g>
                <!-- Glowing Floating Water Lantern (Toro) -->
                <g class="cv-lantern-glow">
                    <ellipse cx="472" cy="198" rx="18" ry="6" fill="#F4DC9A" opacity="0.35"/>
                    <rect x="462" y="182" width="20" height="14" rx="2" fill="#FFF4D2" stroke="#B58E5A" stroke-width="1.4"/>
                    <line x1="472" y1="182" x2="472" y2="196" stroke="#D4A373" stroke-width="1"/>
                    <path d="M458 196 H486 L482 200 H462 Z" fill="#9E764A"/>
                </g>
            `;
        }
        if (scene === 'train') {
            const flakes = Array.from({ length: 22 }, (_, i) =>
                `<circle class="cv-snow-fall" cx="${18 + i * 27}" cy="${(i * 37) % 120}" r="${1.3 + (i % 3) * 0.7}" fill="#FFFFFF" opacity="0.68" style="animation-delay:${(i * 0.24).toFixed(2)}s;"/>`
            ).join('');
            const arches = [40, 140, 240, 340, 440, 540].map(x =>
                `<path d="M${x} 280 V206 A36 30 0 0 1 ${x + 72} 206 V280" fill="#171E2B" opacity="0.82"/>`
            ).join('');
            return `
                <!-- Glowing Full Moon & Winter Halo -->
                <circle cx="512" cy="48" r="38" fill="#F5E6C8" opacity="0.14"/>
                <circle cx="512" cy="48" r="20" fill="#FFF4D8" opacity="0.85"/>
                <!-- Distant Alpine Pine Peaks -->
                <path d="M0 198 L65 128 L120 190 L185 112 L255 186 L325 134 L390 188 L462 118 L530 182 L600 138 L600 280 L0 280 Z" fill="#1E2738" opacity="0.72"/>
                <!-- Warm Lit Village Cabins -->
                <rect x="116" y="196" width="12" height="10" fill="#2A3446"/><rect x="120" y="199" width="4" height="4" fill="#F8D888" class="cv-lantern-glow"/>
                <rect x="358" y="192" width="14" height="11" fill="#2A3446"/><rect x="362" y="195" width="5" height="4" fill="#F8D888" class="cv-lantern-glow"/>
                <!-- Stone Viaduct Railway Bridge -->
                <rect x="0" y="170" width="600" height="110" fill="#2A3548" opacity="0.78"/>
                ${arches}
                <rect x="0" y="166" width="600" height="10" fill="#4E5C73"/>
                <line class="cv-belt-dash" x1="0" y1="171" x2="600" y2="171" stroke="#E5B975" stroke-width="3.2"/>
                ${flakes}
            `;
        }
        // Twilight Clouds Observatory
        return `
            <!-- Crescent Moon + Constellation Lines -->
            <path d="M498 34 A20 20 0 1 0 518 66 A15 15 0 1 1 498 34 Z" fill="#FFF4D2" opacity="0.86"/>
            <g stroke="#D4A373" stroke-width="0.9" opacity="0.45">
                <line x1="92" y1="42" x2="156" y2="28"/><line x1="156" y1="28" x2="218" y2="54"/><line x1="218" y1="54" x2="282" y2="32"/>
            </g>
            ${[[92,42],[156,28],[218,54],[282,32],[372,46],[434,26]].map(([sx,sy]) => `<circle cx="${sx}" cy="${sy}" r="2.2" fill="#FFF2CC" class="cv-lantern-glow"/>`).join('')}
            <!-- Distant Vintage Hot Air Balloon Silhouette -->
            <g opacity="0.52">
                <ellipse cx="148" cy="96" rx="11" ry="14" fill="#D99B8C"/>
                <path d="M144 110 L146 116 H150 L152 110" stroke="#7A5C56" stroke-width="1" fill="none"/>
                <rect x="145" y="116" width="6" height="4" rx="1" fill="#8C6A52"/>
            </g>
            <!-- Multi-layered Dusk Cumulus Banks -->
            <path d="M0 222 Q55 186 118 205 Q176 168 248 198 Q318 176 382 204 Q454 170 526 196 Q568 184 600 198 L600 280 L0 280 Z" fill="rgba(255,250,247,0.45)"/>
            <path d="M0 242 Q90 205 180 232 T380 226 T600 235 L600 280 L0 280 Z" fill="rgba(155,110,159,0.18)"/>
        `;
    };

    const getCarrierCrestSVG = (scene) => {
        if (scene === 'belt') {
            return `<svg width="26" height="14" viewBox="0 0 26 14" fill="none"><rect x="1" y="2" width="24" height="10" rx="3" fill="#EFE4D1" stroke="#A68256" stroke-width="1.3"/><circle cx="6" cy="7" r="2" fill="#D4A373" stroke="#7A5C38" stroke-width="1"/><line x1="11" y1="5.5" x2="21" y2="5.5" stroke="#A68256" stroke-width="1.2" stroke-linecap="round"/><line x1="11" y1="8.5" x2="18" y2="8.5" stroke="#A68256" stroke-width="1.2" stroke-linecap="round"/></svg>`;
        }
        if (scene === 'stream') {
            return `<svg width="26" height="14" viewBox="0 0 26 14" fill="none"><path d="M2 10 Q13 1 24 7 Q15 13 2 10 Z" fill="#A5C99A" stroke="#58754F" stroke-width="1.2"/><path d="M3 9.5 Q13 6.5 22 7" stroke="#58754F" stroke-width="1" fill="none"/></svg>`;
        }
        if (scene === 'train') {
            return `<svg width="26" height="14" viewBox="0 0 26 14" fill="none"><rect x="1" y="2" width="24" height="10" rx="2" fill="#F8E2B4" stroke="#B58040" stroke-width="1.3"/><rect x="4.5" y="4.5" width="6.5" height="5" rx="1" fill="#FFFDF5" stroke="#C79658" stroke-width="1"/><rect x="14.5" y="4.5" width="6.5" height="5" rx="1" fill="#FFFDF5" stroke="#C79658" stroke-width="1"/></svg>`;
        }
        return `<svg width="26" height="14" viewBox="0 0 26 14" fill="none"><path d="M5 11 A4 4 0 0 1 7 4 A5 5 0 0 1 17 4 A4 4 0 0 1 21 11 Z" fill="#F4EFF8" stroke="#9B86B8" stroke-width="1.2"/></svg>`;
    };

    const getObserverDoughSVG = () => `
        <svg width="48" height="48" viewBox="0 0 100 100" fill="none" style="flex-shrink:0;">
            <!-- Shadow -->
            <ellipse cx="50" cy="92" rx="34" ry="5" fill="rgba(92,85,82,0.16)"/>
            <!-- Dough Spirit Body -->
            <path d="M50 18 C30 18 13 33 13 62 C13 84 27 92 50 92 C73 92 87 84 87 62 C87 33 70 18 50 18 Z" fill="#FFFDF9" stroke="#5C5552" stroke-width="2.8"/>
            <ellipse cx="34" cy="34" rx="10" ry="5" transform="rotate(-24 34 34)" fill="#FFFFFF" opacity="0.8"/>
            <!-- Cozy Sage Knit Scarf -->
            <path d="M20 75 Q50 86 80 75 Q82 82 76 85 Q50 94 24 85 Q18 82 20 75 Z" fill="#9BC58B" stroke="#58754F" stroke-width="2"/>
            <path d="M62 81 L68 95 L58 95 L55 83 Z" fill="#7A9F6E" stroke="#58754F" stroke-width="1.8"/>
            <!-- Rosy Cheeks -->
            <ellipse cx="26" cy="65" rx="6.5" ry="4" fill="#FFD1DC" opacity="0.88"/>
            <ellipse cx="74" cy="65" rx="6.5" ry="4" fill="#FFD1DC" opacity="0.88"/>
            <!-- Round Brass Observatory Spectacles -->
            <circle cx="36" cy="54" r="9.5" fill="rgba(235,244,234,0.65)" stroke="#B58E5A" stroke-width="2.5"/>
            <circle cx="64" cy="54" r="9.5" fill="rgba(235,244,234,0.65)" stroke="#B58E5A" stroke-width="2.5"/>
            <line x1="45.5" y1="54" x2="54.5" y2="54" stroke="#B58E5A" stroke-width="2.5"/>
            <!-- Large Glossy Eyes Inside Glasses -->
            <circle cx="36" cy="54" r="3.6" fill="#5C5552"/><circle cx="34.8" cy="52.6" r="1.3" fill="#FFFFFF"/>
            <circle cx="64" cy="54" r="3.6" fill="#5C5552"/><circle cx="62.8" cy="52.6" r="1.3" fill="#FFFFFF"/>
            <!-- Lens Glint -->
            <path d="M30 49 L33 46 M58 49 L61 46" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>
            <!-- Calm Smile -->
            <path d="M45 69 Q50 74 55 69" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
        </svg>
    `;

    const buildHTML = () => {
        const starField = Array.from({ length: 42 }, (_, i) => {
            const x = (i * 83) % 600;
            const y = (i * 59) % 280;
            const r = 0.8 + (i % 3) * 0.6;
            return `<circle cx="${x}" cy="${y}" r="${r}" fill="#F5E6C8" opacity="${0.35 + (i % 5) * 0.13}"/>`;
        }).join('');

        container.innerHTML = `
            <div class="cv-app">
                <!-- Minimalist 2-Button Header -->
                <div class="cv-topbar">
                    <button class="cv-pill" id="cv-settings-toggle">
                        ${ico('sparkles', 12)}
                        <span id="cv-active-scene-lbl">${L('場景與模式', 'Scene & Mode')} · ${SCENE_NAMES[state.scene]}</span>
                    </button>
                    <button class="cv-pill" id="cv-zoom-btn">${ico('globe', 12)}<span>${L('太空拉遠視角', 'Cosmic View')}</span></button>
                </div>

                <!-- Collapsible Scene, Speed, Mindful & Ambience Drawer -->
                <div class="cv-drawer" id="cv-settings-drawer">
                    <div class="cv-drawer-sec">
                        <div class="cv-drawer-lbl">${L('切換觀察場景', 'Observation Scene')}</div>
                        <div class="cv-drawer-pills">
                            <button class="cv-pill active" data-sc="belt">${SCENE_NAMES.belt}</button>
                            <button class="cv-pill" data-sc="stream">${SCENE_NAMES.stream}</button>
                            <button class="cv-pill" data-sc="cloud">${SCENE_NAMES.cloud}</button>
                            <button class="cv-pill" data-sc="train">${SCENE_NAMES.train}</button>
                        </div>
                    </div>
                    <div class="cv-drawer-sec">
                        <div class="cv-drawer-lbl">${L('流動速度', 'Flow Speed')}</div>
                        <div class="cv-drawer-pills">
                            <button class="cv-pill" data-spd="0.55">${L('慢速漂流', 'Slow')}</button>
                            <button class="cv-pill active" data-spd="1">${L('自然中速', 'Medium')}</button>
                            <button class="cv-pill" data-spd="1.7">${L('輕快流動', 'Fast')}</button>
                        </div>
                    </div>
                    <div class="cv-drawer-sec">
                        <div class="cv-drawer-lbl">${L('正念輔助模式', 'Mindful Aids')}</div>
                        <div class="cv-drawer-pills">
                            <button class="cv-pill" id="cv-mindful-btn">${ico('sparkles', 11)}<span id="cv-mindful-lbl">${L('3分鐘自動正念觀察', '3-Min Auto Watch')}</span></button>
                            <button class="cv-pill" id="cv-amb-btn">${ico('volume', 11)}<span>${L('場景環境微聲', 'Scene Ambience')}</span></button>
                        </div>
                    </div>
                </div>

                <!-- Main Scenic Transit Stage -->
                <div class="cv-stage-shell" id="cv-stage-shell">
                    <svg class="cv-cosmos-stars" viewBox="0 0 600 280" preserveAspectRatio="none">${starField}</svg>
                    <div class="cv-cosmos-caption">${L('在浩瀚的夜空裡，這些焦慮念頭只是小小的一段風景，你比它們遼闊得多', 'Under the vast night sky, anxious thoughts are just passing scenery—you are much larger than them.')}</div>

                    <div class="cv-stage scene-belt" id="cv-stage">
                        <svg class="cv-bg-svg" id="cv-bg-svg" viewBox="0 0 600 280" preserveAspectRatio="xMidYMid slice">
                            ${getSceneBgSVG('belt')}
                        </svg>
                        <canvas class="cv-scenery-canvas" id="cv-scenery-canvas"></canvas>

                        <div class="cv-heat-meter" id="cv-heat-meter">
                            <span id="cv-heat-lbl">${L('思緒暢通', 'Flowing')}</span>
                            <div class="cv-heat-track"><div class="cv-heat-fill" id="cv-heat-fill"></div></div>
                        </div>

                        <div class="cv-flow-layer" id="cv-flow-layer"></div>

                        <div class="cv-observer-bar">
                            <div class="cv-observer-left">
                                ${getObserverDoughSVG()}
                                <div class="cv-speech" id="cv-speech">${L('寫下念頭看它經過，或輕點卡片使用「我注意到／唱出來／分類」脫鉤。', 'Place a thought on the track and watch it pass, or tap a card for ACT defusion tools.')}</div>
                            </div>
                            <div class="cv-sent-counter" id="cv-sent-counter">${L('已目送 0 個', 'Passed: 0')}</div>
                        </div>
                    </div>
                </div>

                <!-- Streamlined Input Dock with Collapsible Inspiration Chips -->
                <div class="cv-dock">
                    <div class="cv-presets-wrap" id="cv-presets-wrap">
                        ${PRESETS.map(p => `<button class="cv-preset-chip" data-pre="${escapeHTML(p)}">+ ${escapeHTML(p)}</button>`).join('')}
                    </div>
                    <div class="cv-input-row">
                        <button class="cv-pill" id="cv-presets-toggle" title="${L('常見念頭靈感', 'Thought Prompts')}">${ico('plus', 12)}<span>${L('靈感', 'Ideas')}</span></button>
                        <input type="text" class="cv-input" id="cv-input" maxlength="44" placeholder="${L('寫下盤旋的念頭，放上軌道看它路過…', 'Type a looping thought to watch it pass...')}">
                        <button class="cv-add-btn" id="cv-add-btn">${L('放上軌道', 'Send')}</button>
                    </div>
                </div>
            </div>
        `;
    };

    const setSpeech = (text, isWarn = false) => {
        const el = container.querySelector('#cv-speech');
        if (!el) return;
        el.textContent = text;
        el.classList.toggle('warn', isWarn);
    };

    const spawnThought = (rawText, startX = -170) => {
        const layer = container.querySelector('#cv-flow-layer');
        if (!layer) return;
        const id = uidCounter++;
        const el = document.createElement('div');
        el.className = 'cv-thought-node';
        el.style.left = startX + 'px';

        const item = {
            id,
            rawText,
            x: startX,
            w: 190,
            defused: false,
            singing: false,
            tagIdx: 0,
            balloon: false,
            jammed: false,
            bobPhase: Math.random() * Math.PI * 2,
            el
        };

        const renderNodeInner = () => {
            el.classList.toggle('defused', item.defused);
            el.classList.toggle('singing', item.singing);
            el.classList.toggle('balloon', item.balloon);
            el.classList.toggle('jammed', item.jammed);

            const baseText = item.defused
                ? L(`我注意到我有一個念頭說：「${item.rawText}」`, `I notice I am having the thought: "${item.rawText}"`)
                : item.rawText;
            const renderedText = item.singing
                ? `${ico('music', 12)} ` + [...baseText].map((ch, i) =>
                    `<span class="cv-sing-char" style="animation-delay:${(i * 0.05).toFixed(2)}s;">${ch === ' ' ? '&nbsp;' : escapeHTML(ch)}</span>`
                ).join('')
                : escapeHTML(baseText);
            const customTag = CUSTOMS_TAGS[item.tagIdx];

            el.innerHTML = `
                <div class="cv-node-crest">
                    ${getCarrierCrestSVG(state.scene)}
                    <span style="font-size:0.58rem;font-weight:800;color:var(--cv-sub);opacity:0.75;">#${String(item.id).padStart(2, '0')}</span>
                </div>
                ${(item.defused || customTag) ? `
                    <div class="cv-badge-row">
                        ${item.defused ? `<span class="cv-stamp-badge">${L('ACT 脫鉤', 'Defused')}</span>` : ''}
                        ${customTag ? `<span class="cv-tag-badge">${escapeHTML(customTag)}</span>` : ''}
                    </div>
                ` : ''}
                <div class="cv-thought-text">${renderedText}</div>
                <div class="cv-thought-actions">
                    <button class="cv-node-mini" data-act="defuse">${item.defused ? L('已脫鉤', 'Noticed') : L('我注意到', 'Notice')}</button>
                    <button class="cv-node-mini" data-act="sing">${item.singing ? L('停唱', 'Stop') : L('唱出來', 'Sing It')}</button>
                    <button class="cv-node-mini" data-act="tag">${L('海關分類', 'Label')}</button>
                    <button class="cv-node-mini" data-act="balloon">${item.balloon ? L('復原', 'Reset') : L('變輕', 'Float')}</button>
                </div>
            `;

            el.querySelector('[data-act="defuse"]').onclick = (e) => {
                e.stopPropagation();
                item.defused = !item.defused;
                playSoftStep(520);
                if (item.defused) window.SafeFX?.burst(el, { count: 10, shape: ['leaf', 'star'], colors: ['#7A9F6E', '#9BC58B', '#F4DC9A'], speed: 3.2 });
                setSpeech(L('加上「我注意到」後，念頭變成客廳裡路過的訪客，而不是命令。', 'Adding "I notice..." turns a command into just a passing guest in your mind.'));
                renderNodeInner();
            };
            el.querySelector('[data-act="sing"]').onclick = (e) => {
                e.stopPropagation();
                item.singing = !item.singing;
                if (item.singing) {
                    playSingMelody();
                    window.SafeFX?.burst(el, { count: 10, shape: 'note', colors: ['#D4A373', '#F4DC9A', '#7A9F6E'], speed: 3.4, ring: false });
                    setSpeech(L('用輕快兒歌旋律把煩惱唱出來——嚴肅嚇人的氣勢是不是瞬間消散了？', 'Singing a heavy thought in a silly melody shrinks its scary authority right away!'));
                }
                renderNodeInner();
            };
            el.querySelector('[data-act="tag"]').onclick = (e) => {
                e.stopPropagation();
                item.tagIdx = (item.tagIdx + 1) % CUSTOMS_TAGS.length;
                playSoftStep(590);
                if (CUSTOMS_TAGS[item.tagIdx]) {
                    setSpeech(L(`海關辨識完成：這只是「${CUSTOMS_TAGS[item.tagIdx]}」，不必立刻當成事實。`, `Labeled as "${CUSTOMS_TAGS[item.tagIdx]}"—no need to treat it as absolute fact.`));
                }
                renderNodeInner();
            };
            el.querySelector('[data-act="balloon"]').onclick = (e) => {
                e.stopPropagation();
                item.balloon = !item.balloon;
                playSoftStep(660);
                renderNodeInner();
            };
            if (el.isConnected) item.w = Math.max(152, el.offsetWidth || 190);
        };

        item.rerender = renderNodeInner;
        renderNodeInner();

        let holdStart = 0;
        el.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button')) return;
            e.preventDefault();
            window.resumeAudioContext?.();
            heldItemId = item.id;
            holdSpeechShown = false;
            holdStart = performance.now();
            el.setPointerCapture?.(e.pointerId);
        });
        const releaseHold = (e) => {
            if (heldItemId !== item.id) return;
            const heldDur = performance.now() - holdStart;
            heldItemId = null;
            holdSpeechShown = false;
            window.SafeUI?.safeReleasePointer(el, e && e.pointerId);
            if (e && e.type === 'pointercancel') return;
            if (heldDur < 220) {
                item.defused = true;
                item.isDemo = false;
                playSoftStep(520);
                setSpeech(L('已蓋上「我注意到」郵戳——這只是一個路過的念頭。', 'Stamped with "I notice..."—just a passing thought.'));
                renderNodeInner();
            } else {
                setSpeech(L('呼——鬆開手後，大腦過熱警報立刻降溫，思緒重新順暢流動了。', 'Phew—once you let go, brain overheat cools down and thoughts flow smoothly again.'));
            }
        };
        el.addEventListener('pointerup', releaseHold);
        el.addEventListener('pointercancel', releaseHold);

        layer.appendChild(el);
        item.w = Math.max(152, el.offsetWidth || 190);
        state.items.push(item);
        playSoftStep(392);
    };

    let holdSpeechShown = false;
    const runLoop = (now) => {
        if (document.hidden) {
            lastFrameTime = now;
            rafId = requestAnimationFrame(runLoop);
            return;
        }
        const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;
        const stage = container.querySelector('#cv-stage');
        if (!stage) return;
        const stageW = stage.clientWidth || 500;
        const basePxPerSec = 50 * state.speed;

        if (state.mindfulActive) {
            mindfulSpawnAccum += dt;
            if (mindfulSpawnAccum >= 5.2 && state.items.length < 4) {
                mindfulSpawnAccum = 0;
                const pick = PRESETS[Math.floor(Math.random() * PRESETS.length)];
                spawnThought(pick, -180);
            }
        }

        const sorted = [...state.items].sort((a, b) => b.x - a.x);
        let anyJammed = false;

        for (let i = 0; i < sorted.length; i++) {
            const it = sorted[i];
            if (heldItemId === it.id) {
                it.jammed = true;
                anyJammed = true;
            } else {
                let nextX = it.x + basePxPerSec * dt;
                if (i > 0) {
                    const ahead = sorted[i - 1];
                    const minGap = ahead.x - it.w - 14;
                    if (nextX >= minGap) {
                        nextX = minGap;
                        if (ahead.jammed) { it.jammed = true; anyJammed = true; }
                    } else {
                        it.jammed = false;
                    }
                } else {
                    it.jammed = false;
                }
                it.x = nextX;
            }

            it.el.classList.toggle('jammed', it.jammed);
            const bob = state.scene === 'stream' || state.scene === 'cloud'
                ? Math.sin(now * 0.0025 + it.bobPhase) * 7
                : (it.jammed ? (Math.random() - 0.5) * 2.5 : 0);
            // GPU-composited transform eliminates 60fps layout thrash from style.left/marginTop
            it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${bob.toFixed(1)}px, 0)`;
        }

        // Sync belt/gear animation speed with state.speed and pause cleanly when jammed!
        stage.style.setProperty('--cv-belt-dur', anyJammed ? '0s' : `${Math.max(1.2, 5 / Math.max(0.25, state.speed)).toFixed(2)}s`);
        stage.classList.toggle('is-jammed', anyJammed);

        if (anyJammed && heldItemId !== null) {
            state.overheat = Math.min(100, state.overheat + dt * 42);
            if (!holdSpeechShown) {
                holdSpeechShown = true;
                setSpeech(L('緊抓念頭不放會讓大腦過熱塞車喔——試著鬆開手指看它飄走。', 'Holding tightly causes mental traffic jams—release your finger to let it drift away.'), true);
            }
            if (Math.random() < 0.25 && steamPuffs.length < 22) {
                steamPuffs.push({ x: stageW - 60 + (Math.random() - 0.5) * 30, y: 28, r: 4, vy: -0.9, life: 1 });
            }
        } else {
            state.overheat = Math.max(8, state.overheat - dt * 55);
        }

        const scCv = container.querySelector('#cv-scenery-canvas');
        if (scCv) {
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const sw = stage.clientWidth || 500, sh = stage.clientHeight || 220;
            if (scCv.width !== Math.floor(sw * dpr) || scCv.height !== Math.floor(sh * dpr)) {
                scCv.width = Math.floor(sw * dpr); scCv.height = Math.floor(sh * dpr);
                scParticles = Array.from({ length: 26 }, () => ({ x: Math.random() * sw, y: Math.random() * sh, r: 1.4 + Math.random() * 2.4, vx: 0.4 + Math.random() * 0.9, vy: 0.2 + Math.random() * 0.6, ph: Math.random() * 6.28 }));
            }
            const sctx = scCv.getContext('2d');
            sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            sctx.clearRect(0, 0, sw, sh);

            const dtScale = Math.min(2, Math.max(0.4, dt * 60));
            if (!window.SafeFX?.prefersReducedMotion?.()) scParticles.forEach(p => {
                if (state.scene === 'train') {
                    // Parallax 3-depth snowfall unified in a single crisp layer
                    p.x -= p.vx * 1.1 * dtScale; p.y += p.vy * 1.4 * dtScale;
                    if (p.y > sh) { p.y = -6; p.x = Math.random() * (sw + 60); }
                    if (p.x < -8) p.x = sw + 8;
                    sctx.fillStyle = 'rgba(255, 250, 240, 0.58)';
                    sctx.beginPath(); sctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); sctx.fill();
                } else if (state.scene === 'stream') {
                    p.x += p.vx * state.speed * 1.2 * dtScale;
                    if (p.x > sw + 10) { p.x = -10; p.y = sh * (0.35 + Math.random() * 0.45); }
                    sctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
                    sctx.beginPath(); sctx.ellipse(p.x, p.y + Math.sin(now * 0.003 + p.ph) * 4, p.r * 2.2, p.r * 0.6, 0, 0, Math.PI * 2); sctx.fill();
                } else if (state.scene === 'cloud') {
                    p.x += p.vx * 0.5 * dtScale;
                    if (p.x > sw + 24) { p.x = -24; p.y = Math.random() * sh * 0.7; }
                    sctx.fillStyle = `rgba(244, 220, 154, ${0.28 + 0.3 * Math.sin(now * 0.003 + p.ph)})`;
                    sctx.beginPath(); sctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2); sctx.fill();
                } else {
                    // Warm greenhouse sunlit dust motes
                    p.x += p.vx * 0.25 * dtScale; p.y += Math.sin(now * 0.002 + p.ph) * 0.18 * dtScale;
                    if (p.x > sw + 10) p.x = -10;
                    sctx.fillStyle = `rgba(212, 163, 115, ${0.22 + 0.2 * Math.sin(now * 0.003 + p.ph)})`;
                    sctx.beginPath(); sctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2); sctx.fill();
                }
            });

            for (let i = steamPuffs.length - 1; i >= 0; i--) {
                const sf = steamPuffs[i];
                sf.y += sf.vy * dtScale; sf.r += 0.35 * dtScale; sf.life -= 0.032 * dtScale;
                if (sf.life <= 0) { steamPuffs.splice(i, 1); continue; }
                sctx.fillStyle = `rgba(214, 125, 104, ${sf.life * 0.38})`;
                sctx.beginPath(); sctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2); sctx.fill();
            }
        }
        const hm = container.querySelector('#cv-heat-meter');
        const hf = container.querySelector('#cv-heat-fill');
        const hl = container.querySelector('#cv-heat-lbl');
        if (hm && hf && hl) {
            const hot = state.overheat > 45;
            hm.classList.toggle('hot', hot);
            hf.style.width = Math.round(state.overheat) + '%';
            hl.textContent = hot ? L('思緒過熱塞車', 'Overheated') : L('思緒暢通', 'Flowing');
        }

        for (let i = state.items.length - 1; i >= 0; i--) {
            const it = state.items[i];
            if (it.x > stageW + 30) {
                if (heldItemId === it.id) { heldItemId = null; holdSpeechShown = false; }
                it.el.remove();
                state.items.splice(i, 1);
                if (!it.isDemo) {
                    state.watchedCount++;
                    const cnt = container.querySelector('#cv-sent-counter');
                    if (cnt) cnt.textContent = L(`已目送 ${state.watchedCount} 個`, `Passed: ${state.watchedCount}`);
                    if (state.watchedCount % 3 === 1) {
                        window.SafeSanctuary?.recordActivity({ featureId: 'conveyor', labelZh: 'ACT 念頭目送脫鉤', labelEn: 'ACT Thought Defusion', dewdrops: 2 });
                    }
                }
                playSoftStep(587);
            }
        }

        rafId = requestAnimationFrame(runLoop);
    };

    const stopMindful = () => {
        state.mindfulActive = false;
        clearInterval(mindfulTick);
        mindfulTick = null;
        const btn = container.querySelector('#cv-mindful-btn');
        const lbl = container.querySelector('#cv-mindful-lbl');
        if (btn) btn.classList.remove('mindful-on');
        if (lbl) lbl.textContent = L('3分鐘自動正念觀察', '3-Min Auto Watch');
    };

    const bindEvents = () => {
        const settingsDrawer = container.querySelector('#cv-settings-drawer');
        const settingsToggle = container.querySelector('#cv-settings-toggle');
        const presetsWrap = container.querySelector('#cv-presets-wrap');
        const presetsToggle = container.querySelector('#cv-presets-toggle');

        const closeDrawers = () => {
            state.settingsOpen = false;
            settingsDrawer.classList.remove('open');
            settingsToggle.classList.remove('active');
        };

        settingsToggle.onclick = () => {
            state.settingsOpen = !state.settingsOpen;
            settingsDrawer.classList.toggle('open', state.settingsOpen);
            settingsToggle.classList.toggle('active', state.settingsOpen);
        };

        presetsToggle.onclick = () => {
            state.presetsOpen = !state.presetsOpen;
            presetsWrap.classList.toggle('open', state.presetsOpen);
            presetsToggle.classList.toggle('active', state.presetsOpen);
        };

        container.querySelector('#cv-stage-shell').addEventListener('pointerdown', () => {
            if (state.settingsOpen) closeDrawers();
        });

        container.querySelectorAll('[data-sc]').forEach(btn => {
            btn.onclick = () => {
                state.scene = btn.dataset.sc;
                container.querySelectorAll('[data-sc]').forEach(b => b.classList.toggle('active', b === btn));
                container.querySelector('#cv-stage').className = `cv-stage scene-${state.scene}`;
                container.querySelector('#cv-bg-svg').innerHTML = getSceneBgSVG(state.scene);
                container.querySelector('#cv-active-scene-lbl').textContent = `${L('場景與模式', 'Scene & Mode')} · ${SCENE_NAMES[state.scene]}`;
                state.items.forEach(it => it.rerender?.());
                playSoftStep(440);
                updateAmbience();
            };
        });

        container.querySelectorAll('[data-spd]').forEach(btn => {
            btn.onclick = () => {
                state.speed = parseFloat(btn.dataset.spd);
                container.querySelectorAll('[data-spd]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });

        container.querySelector('#cv-zoom-btn').onclick = (e) => {
            closeDrawers();
            state.zoomedOut = !state.zoomedOut;
            e.currentTarget.classList.toggle('cosmos-on', state.zoomedOut);
            container.querySelector('#cv-stage-shell').classList.toggle('zoomed', state.zoomedOut);
            playSoftStep(state.zoomedOut ? 329 : 523);
        };

        container.querySelector('#cv-mindful-btn').onclick = () => {
            window.resumeAudioContext?.();
            if (state.mindfulActive) {
                stopMindful();
                return;
            }
            state.mindfulActive = true;
            state.mindfulLeftSec = 180;
            mindfulSpawnAccum = 4.5;
            container.querySelector('#cv-mindful-btn').classList.add('mindful-on');
            setSpeech(L('已啟動免打字正念觀察：念頭會自動經過，只要靜靜目送或輕點脫鉤就好。', 'Hands-free mindful watch started: thoughts will drift by—simply observe or tap to defuse.'));
            const updateLabel = () => {
                const m = Math.floor(state.mindfulLeftSec / 60);
                const s = String(state.mindfulLeftSec % 60).padStart(2, '0');
                const lbl = container.querySelector('#cv-mindful-lbl');
                if (lbl) lbl.textContent = `${L('觀察中', 'Watching')} ${m}:${s}`;
            };
            updateLabel();
            clearInterval(mindfulTick);
            mindfulTick = setInterval(() => {
                if (document.hidden) return;
                state.mindfulLeftSec--;
                if (state.mindfulLeftSec <= 0) {
                    stopMindful();
                    setSpeech(L('3 分鐘正念觀察完成了！謝謝你這麼溫柔地看著自己的心。', '3-minute mindful watch complete! Thank you for observing your mind with such gentleness.'));
                    playSingMelody();
                } else {
                    updateLabel();
                }
            }, 1000);
        };

        container.querySelector('#cv-amb-btn').onclick = (e) => {
            window.resumeAudioContext?.();
            state.ambienceOn = !state.ambienceOn;
            e.currentTarget.classList.toggle('active', state.ambienceOn);
            updateAmbience();
        };

        const input = container.querySelector('#cv-input');
        const submit = () => {
            const val = input.value.trim();
            if (!val) return;
            input.value = '';
            spawnThought(val, -170);
        };
        container.querySelector('#cv-add-btn').onclick = submit;
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

        container.querySelectorAll('.cv-preset-chip').forEach(btn => {
            btn.onclick = () => {
                spawnThought(btn.dataset.pre, -170);
                state.presetsOpen = false;
                presetsWrap.classList.remove('open');
                presetsToggle.classList.remove('active');
            };
        });

        window.currentFeatureBack = () => {
            if (state.settingsOpen) { closeDrawers(); return true; }
            if (state.zoomedOut) {
                state.zoomedOut = false;
                container.querySelector('#cv-zoom-btn')?.classList.remove('cosmos-on');
                container.querySelector('#cv-stage-shell')?.classList.remove('zoomed');
                return true;
            }
            return false;
        };
        window.currentFeatureCleanup = () => {
            if (rafId) cancelAnimationFrame(rafId);
            stopMindful();
            stopAmbience();
        };
    };

    buildHTML();
    bindEvents();
    spawnThought(L('現在腦中有很多雜音，先看它慢慢經過…', 'My mind feels noisy right now—let it gently pass by...'), 14);
    if (state.items[0]) state.items[0].isDemo = true;
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(runLoop);
};
