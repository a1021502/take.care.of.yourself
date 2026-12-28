/*
 * Safe Space - Feature: Breathing Sanctuary (10x Meditating Dough SVG + Bilingual Voice Guidance Edition)
 * - Meditating Dough Spirit intricately integrated into ALL 5 breathing visualizers (blooms, floats, closes eyes on exhale, exhales soft mist!)
 * - Toggleable Bilingual Voice Guidance (window.speechSynthesis) syncing with SafeI18n (zh-TW / en-US)
 * - 60fps Canvas fluid light-particle constellation vortex + Live Oscilloscope + 5-Track Soundscape Mixer
 */

renderers.renderBreathing = (container) => {
    const STATS_KEY = 'safeSpaceBreathStats';
    const CUSTOM_KEY = 'safeSpaceBreathCustom';
    const VOICE_KEY = 'safeSpaceBreathVoice';
    const VOICE_RATE_KEY = 'safeSpaceBreathVoiceRate';
    const VOICE_PACK_KEY = 'safeSpaceBreathVoicePack';
    const ico = (name, size = 12) => window.SafeUI.ico(name, size);
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;

    const savedCustom = SafeStorage.getJSON(CUSTOM_KEY, { inhale: 4, hold: 2, exhale: 6, rest: 1 });
    const savedStats = SafeStorage.getJSON(STATS_KEY, { sessions: 0, totalBreaths: 0 });

    const PROTOCOLS = [
        {
            id: '478',
            name: L('4-7-8 安眠', '4-7-8 Calm'),
            desc: L('啟動副交感神經，快速放慢緊繃思緒與心率', 'Activates parasympathetic calm to slow a racing heart and mind'),
            phases: [
                { key: 'inhale', label: L('輕輕吸氣', 'Inhale Gently'), voiceZh: '吸氣', voiceEn: 'Inhale', sec: 4 },
                { key: 'hold', label: L('柔和屏息', 'Hold Softly'), voiceZh: '屏息', voiceEn: 'Hold', sec: 7 },
                { key: 'exhale', label: L('緩慢長吐', 'Long Slow Exhale'), voiceZh: '吐氣', voiceEn: 'Exhale', sec: 8 }
            ]
        },
        {
            id: 'box',
            name: L('4-4-4-4 箱式', '4-4-4-4 Box'),
            desc: L('專注追隨星軌四邊，恐慌與壓力瞬間穩定', 'Trace four even sides with the Dough Spirit to ground swiftly'),
            phases: [
                { key: 'inhale', label: L('吸氣', 'Inhale'), voiceZh: '吸氣', voiceEn: 'Inhale', sec: 4 },
                { key: 'hold', label: L('停留', 'Hold'), voiceZh: '停留', voiceEn: 'Hold', sec: 4 },
                { key: 'exhale', label: L('吐氣', 'Exhale'), voiceZh: '吐氣', voiceEn: 'Exhale', sec: 4 },
                { key: 'rest', label: L('靜止', 'Rest'), voiceZh: '靜止', voiceEn: 'Rest', sec: 4 }
            ]
        },
        {
            id: 'sigh',
            name: L('生理嘆息', 'Physio Sigh'),
            desc: L('兩段吸氣飽滿肺泡，一次超長嘆氣即刻卸壓', 'Double inhale followed by one long sigh to offload acute stress'),
            phases: [
                { key: 'inhale', label: L('深吸一口', 'Deep Inhale'), voiceZh: '深吸', voiceEn: 'Deep in', sec: 2.5 },
                { key: 'inhale2', label: L('再輕吸補滿', 'Top-Up Sip'), voiceZh: '再補吸', voiceEn: 'Sip in', sec: 1.5 },
                { key: 'exhale', label: L('長長嘆氣吐出', 'Long Sigh Out'), voiceZh: '長吐氣', voiceEn: 'Long sigh', sec: 7 },
                { key: 'rest', label: L('微停放鬆', 'Soft Pause'), voiceZh: '放鬆', voiceEn: 'Pause', sec: 1 }
            ]
        },
        {
            id: 'coherent',
            name: L('5.5 共振', '5.5 Coherent'),
            desc: L('與冥想麵團以每分鐘 5.5 次完美正弦波同頻', 'Sync with the meditating Dough Spirit at 5.5 smooth breaths per minute'),
            phases: [
                { key: 'inhale', label: L('飽滿吸氣', 'Full Inhale'), voiceZh: '吸氣', voiceEn: 'Inhale', sec: 5.5 },
                { key: 'exhale', label: L('平穩吐氣', 'Smooth Exhale'), voiceZh: '吐氣', voiceEn: 'Exhale', sec: 5.5 }
            ]
        },
        {
            id: 'custom',
            name: L('自訂節奏', 'Custom'),
            desc: L('微調屬於你今日肺活量的四段黃金呼吸節奏', 'Tune your own four-phase breathing rhythm'),
            phases: []
        }
    ];

    const PRESETS = [
        { id: 'sunset', label: L('海邊日落', 'Sunset'), tide: 0.62, rain: 0.0, bowl: 0.55, fire: 0.15, night: 0.25 },
        { id: 'teahouse', label: L('雨夜茶室', 'Teahouse'), tide: 0.1, rain: 0.58, bowl: 0.45, fire: 0.55, night: 0.08 },
        { id: 'forest', label: L('山林清晨', 'Forest'), tide: 0.35, rain: 0.22, bowl: 0.65, fire: 0.0, night: 0.48 }
    ];

    let state = {
        protoId: '478',
        mode: 'auto',
        targetRounds: 5,
        running: false,
        completedRounds: 0,
        phaseIdx: 0,
        phaseKey: 'rest',
        phaseStartMs: 0,
        breathLevel: 0.15,
        boxProg: 0,
        custom: { ...savedCustom },
        stats: { ...savedStats },
        voiceOn: SafeStorage.getText(VOICE_KEY, 'false') === 'true',
        voiceRate: parseFloat(SafeStorage.getText(VOICE_RATE_KEY, '0.92')) || 0.92,
        voicePack: SafeStorage.getText(VOICE_PACK_KEY, 'human') || 'human',
        voiceDrawerOpen: false,
        preTension: null,
        touchHolding: false,
        touchStartMs: 0,
        lastInhaleSec: 0,
        lastExhaleSec: 0,
        activePreset: 'sunset',
        mixTide: 0.62,
        mixRain: 0.0,
        mixBowl: 0.55,
        mixFire: 0.15,
        mixNight: 0.25
    };

    let mainRaf = null;
    let audioGraph = null;
    let fireCrackleTimer = null;
    let lastAutoPhaseKey = '';
    let lastSpokenSecond = -1;
    const waveHistory = new Array(140).fill(0.15);
    const wavePhaseHistory = new Array(140).fill('rest');
    let pointerPos = { active: false, x: 0, y: 0 };
    let breathShockwaves = [];

    const particles = Array.from({ length: 104 }, (_, i) => ({
        ang: (i / 104) * Math.PI * 2 + Math.random() * 0.4,
        rad: 42 + Math.random() * 102,
        speed: 0.2 + Math.random() * 0.45,
        size: 1.3 + Math.random() * 2.4,
        hueType: i % 3
    }));

    const COUNT_ZH = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
    const COUNT_EN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    const VOICE_CUES = [
        { key: 'inhale', zh: '吸氣', en: 'Inhale' },
        { key: 'hold', zh: '屏息', en: 'Hold' },
        { key: 'exhale', zh: '吐氣', en: 'Exhale' },
        { key: 'rest', zh: '放鬆靜止', en: 'Rest' },
        { key: 'done', zh: '完成鼓勵', en: 'Complete' }
    ];
    let loadedVoiceClips = new Set();
    let bundledVoiceClips = new Set();
    let activeRecorder = null;
    let activeRecTimer = null;
    let activeRecStream = null;
    let isMounted = true;
    let sessionTensionLogged = false;
    let lastRatioBadgeKey = '';
    let phaseUsedHumanClip = false;
    let soundscapeDuckTimer = null;
    const hasAnyHumanClip = (key) => loadedVoiceClips.has(key) || bundledVoiceClips.has(key);
    const totalHumanClipCount = () => new Set([...loadedVoiceClips, ...bundledVoiceClips]).size;

    const duckSoundscape = (ducked) => {
        if (soundscapeDuckTimer) { clearTimeout(soundscapeDuckTimer); soundscapeDuckTimer = null; }
        if (ducked) window.SafeAudio?.duckBgm(0.35, 0.16);
        else window.SafeAudio?.unduckBgm(0.35, 60);
        if (audioGraph && audioGraph.masterDuckGain) {
            try {
                const now = audioGraph.ctx.currentTime;
                audioGraph.masterDuckGain.gain.setTargetAtTime(ducked ? 0.58 : 1.0, now, ducked ? 0.08 : 0.22);
            } catch (e) {}
        }
    };

    const refreshVoiceClipsMeta = async () => {
        loadedVoiceClips.clear();
        bundledVoiceClips.clear();
        const lang = isEn() ? 'en' : 'zh-TW';
        const manifest = window.SafeData && typeof window.SafeData.get === 'function' ? window.SafeData.get('voice_pack') : null;
        const manifestClips = manifest && manifest.clips && manifest.clips[lang];
        if (manifestClips && typeof manifestClips === 'object') {
            Object.entries(manifestClips).forEach(([k, v]) => {
                if (typeof v === 'string' && v.trim()) bundledVoiceClips.add(k);
            });
        }
        if (window.SafeMediaDB && typeof window.SafeMediaDB.listKeys === 'function') {
            const prefix = `voice_clip_${lang}_`;
            try {
                const keys = await window.SafeMediaDB.listKeys();
                keys.forEach((k) => { if (k.startsWith(prefix)) loadedVoiceClips.add(k.slice(prefix.length)); });
            } catch (e) {}
        }
        renderVoiceStudioClips();
    };

    // Bilingual Voice Guidance (Studio/Custom Human Voice Pack + SpeechSynthesis + Smooth Audio Ducking!)
    let voiceSeq = 0;
    const cancelVoice = () => {
        voiceSeq++;
        window.SafeAudio?.stopVoiceClip();
        duckSoundscape(false);
        try {
            if (typeof window.speechSynthesis !== 'undefined') window.speechSynthesis.cancel();
        } catch (e) {}
    };

    const speakGuide = (zhText, enText, opts = {}) => {
        if (!state.voiceOn || !isMounted) return;
        const mySeq = ++voiceSeq;
        const en = isEn();
        const lang = en ? 'en' : 'zh-TW';
        const cueKey = opts.cueKey || '';

        // Prefer warm human studio/recorded voice clip when available & enabled
        if (cueKey && state.voicePack === 'human' && hasAnyHumanClip(cueKey) && window.SafeAudio?.playVoiceClip) {
            if (typeof window.speechSynthesis !== 'undefined') { try { window.speechSynthesis.cancel(); } catch (e) {} }
            duckSoundscape(true);
            window.SafeAudio.playVoiceClip(cueKey, lang, {
                volume: opts.volume || 0.9,
                rate: Math.max(0.75, Math.min(1.25, state.voiceRate || 0.92)),
                onEnd: () => { if (mySeq === voiceSeq) duckSoundscape(false); }
            }).then((played) => {
                if (!isMounted || mySeq !== voiceSeq) return;
                if (!played) speakSpeechFallback(zhText, enText, opts);
            });
            return;
        }
        speakSpeechFallback(zhText, enText, opts);
    };

    const speakSpeechFallback = (zhText, enText, opts = {}) => {
        window.SafeAudio?.stopVoiceClip();
        if (typeof window.speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
            duckSoundscape(false);
            return;
        }
        try {
            if (opts.cancelPrev !== false) window.speechSynthesis.cancel();
            const en = isEn();
            const u = new SpeechSynthesisUtterance(en ? enText : zhText);
            u.lang = en ? 'en-US' : 'zh-TW';
            const baseRate = Math.max(0.7, Math.min(1.2, Number(state.voiceRate) || 0.92));
            u.rate = opts.rate ? Math.min(1.25, opts.rate * (baseRate / 0.92)) : baseRate;
            u.pitch = opts.pitch || 1.02;
            u.volume = opts.volume || 0.85;
            duckSoundscape(true);
            const restore = () => {
                if (soundscapeDuckTimer) clearTimeout(soundscapeDuckTimer);
                soundscapeDuckTimer = setTimeout(() => duckSoundscape(false), 160);
            };
            u.onend = restore;
            u.onerror = restore;
            window.speechSynthesis.speak(u);
            // Failsafe restore if browser never fires onend
            soundscapeDuckTimer = setTimeout(() => duckSoundscape(false), 3800);
        } catch (e) {
            duckSoundscape(false);
        }
    };

    const speakCountdownTick = (num) => {
        const n = Math.max(1, Math.min(12, Math.round(num)));
        speakGuide(COUNT_ZH[n] || String(n), COUNT_EN[n] || String(n), {
            cueKey: `n${n}`,
            cancelPrev: true,
            rate: isEn() ? 1.04 : 1.02,
            pitch: 1.0,
            volume: 0.78
        });
    };

    const getCustomPhases = () => {
        const list = [{ key: 'inhale', label: L('自訂吸氣', 'Inhale'), voiceZh: '吸氣', voiceEn: 'Inhale', sec: Math.max(1, state.custom.inhale) }];
        if (state.custom.hold > 0) list.push({ key: 'hold', label: L('自訂屏息', 'Hold'), voiceZh: '屏息', voiceEn: 'Hold', sec: state.custom.hold });
        list.push({ key: 'exhale', label: L('自訂吐氣', 'Exhale'), voiceZh: '吐氣', voiceEn: 'Exhale', sec: Math.max(1, state.custom.exhale) });
        if (state.custom.rest > 0) list.push({ key: 'rest', label: L('自訂靜止', 'Rest'), voiceZh: '靜止', voiceEn: 'Rest', sec: state.custom.rest });
        return list;
    };

    const getProto = () => {
        const p = PROTOCOLS.find(x => x.id === state.protoId) || PROTOCOLS[0];
        if (p.id === 'custom') {
            const phases = getCustomPhases();
            const cycle = phases.reduce((s, x) => s + x.sec, 0);
            return { ...p, phases, desc: L(`每輪 ${cycle.toFixed(1)} 秒 · 約 ${(60 / cycle).toFixed(1)} 次/分鐘`, `${cycle.toFixed(1)}s cycle · ~${(60 / cycle).toFixed(1)} breaths/min`) };
        }
        return p;
    };

    // 5-Track Web Audio Engine
    const ensureAudioGraph = () => {
        if (audioGraph || !window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        const noiseBuf = window.getSharedNoiseBuffer(3.0);
        if (!ctx || !noiseBuf) return;
        window.setBgmDucked?.(true);

        const masterDuckGain = ctx.createGain();
        masterDuckGain.gain.value = 1.0;
        masterDuckGain.connect(ctx.destination);

        const tideSrc = ctx.createBufferSource(); tideSrc.buffer = noiseBuf; tideSrc.loop = true;
        const tideFilter = ctx.createBiquadFilter(); tideFilter.type = 'lowpass'; tideFilter.frequency.value = 220;
        const tideGain = ctx.createGain(); tideGain.gain.value = 0;
        tideSrc.connect(tideFilter); tideFilter.connect(tideGain); tideGain.connect(masterDuckGain); tideSrc.start();

        const rainSrc = ctx.createBufferSource(); rainSrc.buffer = noiseBuf; rainSrc.loop = true;
        const rainFilter = ctx.createBiquadFilter(); rainFilter.type = 'bandpass'; rainFilter.frequency.value = 1200; rainFilter.Q.value = 0.7;
        const rainGain = ctx.createGain(); rainGain.gain.value = 0;
        rainSrc.connect(rainFilter); rainFilter.connect(rainGain); rainGain.connect(masterDuckGain); rainSrc.start();

        const fireSrc = ctx.createBufferSource(); fireSrc.buffer = noiseBuf; fireSrc.loop = true;
        const fireFilter = ctx.createBiquadFilter(); fireFilter.type = 'lowpass'; fireFilter.frequency.value = 145;
        const fireGain = ctx.createGain(); fireGain.gain.value = 0;
        fireSrc.connect(fireFilter); fireFilter.connect(fireGain); fireGain.connect(masterDuckGain); fireSrc.start();

        // Route Night Crickets LFO into a pre-volume modulation stage so setting nightGain to 0 yields TRUE silence
        const nightOsc = ctx.createOscillator(); nightOsc.type = 'sine'; nightOsc.frequency.value = 3950;
        const nightModGain = ctx.createGain(); nightModGain.gain.value = 0.6;
        const nightLfo = ctx.createOscillator(); nightLfo.type = 'sine'; nightLfo.frequency.value = 5.2;
        const nightLfoGain = ctx.createGain(); nightLfoGain.gain.value = 0.35;
        const nightGain = ctx.createGain(); nightGain.gain.value = 0;
        nightLfo.connect(nightLfoGain); nightLfoGain.connect(nightModGain.gain);
        nightOsc.connect(nightModGain); nightModGain.connect(nightGain); nightGain.connect(masterDuckGain);
        nightOsc.start(); nightLfo.start();

        audioGraph = { ctx, masterDuckGain, tideSrc, tideFilter, tideGain, rainSrc, rainGain, fireSrc, fireGain, nightOsc, nightLfo, nightModGain, nightGain };

        clearInterval(fireCrackleTimer);
        fireCrackleTimer = setInterval(() => {
            if (!audioGraph || document.hidden || state.mixFire < 0.12 || (!state.running && !state.touchHolding)) return;
            if (Math.random() > 0.45) return;
            const now = ctx.currentTime;
            const pop = ctx.createOscillator(); const pg = ctx.createGain();
            pop.type = 'triangle'; pop.frequency.setValueAtTime(900 + Math.random() * 1400, now); pop.frequency.exponentialRampToValueAtTime(160, now + 0.035);
            pg.gain.setValueAtTime(state.mixFire * 0.03, now); pg.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
            pop.connect(pg); pg.connect(audioGraph.masterDuckGain || ctx.destination); pop.start(now); pop.stop(now + 0.045);
        }, 420);
    };

    const stopAudioGraph = () => {
        clearInterval(fireCrackleTimer);
        if (audioGraph) {
            try { audioGraph.tideSrc.stop(); audioGraph.rainSrc.stop(); audioGraph.fireSrc.stop(); audioGraph.nightOsc.stop(); audioGraph.nightLfo.stop(); } catch (e) {}
            audioGraph = null;
        }
        window.setBgmDucked?.(false);
    };

    const updateSoundscape = (active, level) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) { stopAudioGraph(); return; }
        if (!active) {
            if (audioGraph) {
                const now = audioGraph.ctx.currentTime;
                audioGraph.tideGain.gain.setTargetAtTime(0, now, 0.25);
                audioGraph.rainGain.gain.setTargetAtTime(0, now, 0.25);
                audioGraph.fireGain.gain.setTargetAtTime(0, now, 0.25);
                audioGraph.nightGain.gain.setTargetAtTime(0, now, 0.25);
            }
            return;
        }
        ensureAudioGraph();
        if (!audioGraph) return;
        const now = audioGraph.ctx.currentTime;
        audioGraph.tideGain.gain.setTargetAtTime(state.mixTide * (0.035 + 0.11 * level), now, 0.15);
        audioGraph.tideFilter.frequency.setTargetAtTime(175 + 620 * level, now, 0.15);
        audioGraph.rainGain.gain.setTargetAtTime(state.mixRain * 0.052, now, 0.25);
        audioGraph.fireGain.gain.setTargetAtTime(state.mixFire * 0.075, now, 0.25);
        audioGraph.nightGain.gain.setTargetAtTime(state.mixNight * 0.011, now, 0.3);
    };

    const playBowlChime = (freq = 432) => {
        if (!window.canPlaySfx || !window.canPlaySfx() || state.mixBowl <= 0.02) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const vol = state.mixBowl * 0.12;
        [1, 2.71, 4.98].forEach((mult, idx) => {
            const o = ctx.createOscillator(); const g = ctx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(freq * mult, now);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(idx === 0 ? vol : vol * (idx === 1 ? 0.24 : 0.09), now + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0005, now + (idx === 0 ? 2.8 : 1.3));
            o.connect(g); g.connect((audioGraph && audioGraph.masterDuckGain) || ctx.destination); o.start(now); o.stop(now + 2.9);
        });
    };

    // 10x Intricate Meditating Dough Spirit Core SVG (shared across ALL 5 breathing protocols!)
    const buildMeditatingDoughGroup = () => `
        <g id="br-med-dough" transform="translate(120 120)">
            <!-- Soft Lotus Cushion Beneath -->
            <ellipse cx="0" cy="34" rx="34" ry="8" fill="rgba(122,159,110,0.22)"/>
            <path d="M-32 30 Q-18 18 0 28 Q18 18 32 30 Q18 38 0 35 Q-18 38 -32 30 Z" fill="#CFE3C8" stroke="#58754F" stroke-width="1.5"/>
            <path d="M-20 30 Q0 20 20 30 Q0 36 -20 30 Z" fill="#EBF4E7" stroke="#58754F" stroke-width="1.2"/>
            <!-- Luminous Breathing Aura Halo -->
            <circle id="br-dough-aura" cx="0" cy="-2" r="38" fill="rgba(244,220,154,0.22)"/>
            <!-- Sprouting Matcha Leaf Crown -->
            <path d="M0 -34 C-3 -42 -11 -45 -13 -39 C-9 -35 -4 -34 0 -34 Z" fill="#A9C99E" stroke="#58754F" stroke-width="1.4"/>
            <path d="M0 -34 C4 -43 12 -44 13 -38 C9 -34 4 -34 0 -34 Z" fill="#7A9F6E" stroke="#58754F" stroke-width="1.4"/>
            <!-- Sculpted Translucent Shaded Dough Body -->
            <path d="M0 -34 C-21 -34 -37 -18 -37 8 C-37 26 -24 33 0 33 C24 33 37 26 37 8 C37 -18 21 -34 0 -34 Z" fill="url(#brDoughGrad)" stroke="#5C5552" stroke-width="2.2"/>
            <path d="M-22 -17 Q-12 -28 3 -28" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.78"/>
            <!-- Gentle Meditating Paws Holding Glowing Breath Pearl -->
            <path d="M-26 14 Q-14 22 -5 16" stroke="#5C5552" stroke-width="2" stroke-linecap="round" fill="none"/>
            <path d="M26 14 Q14 22 5 16" stroke="#5C5552" stroke-width="2" stroke-linecap="round" fill="none"/>
            <circle id="br-dough-pearl" cx="0" cy="17" r="5" fill="#F6DC93" stroke="#C9A24B" stroke-width="1.2" opacity="0.9"/>
            <!-- Rosy Cheeks -->
            <ellipse cx="-21" cy="5" rx="5.2" ry="3.2" fill="#FFD1DC" opacity="0.9"/>
            <ellipse cx="21" cy="5" rx="5.2" ry="3.2" fill="#FFD1DC" opacity="0.9"/>
            <!-- Dynamic Eyes & Mouth (open serene vs closed peaceful exhale) -->
            <g id="br-dough-face-open">
                <path d="M-17 -3 Q-12 -8 -7 -3 M7 -3 Q12 -8 17 -3" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
                <path d="M-4 6 Q0 10 4 6" stroke="#5C5552" stroke-width="2" stroke-linecap="round"/>
            </g>
            <g id="br-dough-face-exhale" opacity="0">
                <path d="M-17 -4 Q-12 0 -7 -4 M7 -4 Q12 0 17 -4" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
                <circle cx="0" cy="7" r="3" fill="#6E8F9F" opacity="0.7"/>
                <path id="br-exhale-mist" d="M6 7 Q16 4 22 10 M8 10 Q18 11 25 16" stroke="#9BC5C9" stroke-width="1.8" stroke-linecap="round" fill="none"/>
            </g>
        </g>
    `;

    const buildVisualizerSVG = (protoId) => {
        const sharedDefs = `<defs><radialGradient id="brDoughGrad" cx="34%" cy="28%" r="72%"><stop offset="0%" style="stop-color:var(--dough-hi, #FFFDF9)"/><stop offset="68%" style="stop-color:var(--dough-mid, #F9F2E7)"/><stop offset="100%" style="stop-color:var(--dough-shade, #E8DDD0)"/></radialGradient></defs>`;
        const doughCore = buildMeditatingDoughGroup();

        if (protoId === '478') {
            const petals = Array.from({ length: 12 }, (_, i) => {
                const ang = i * 30;
                const fill = i % 2 === 0 ? 'rgba(122,159,110,0.22)' : 'rgba(212,163,115,0.16)';
                return `<ellipse class="br-lotus-petal" data-ang="${ang}" cx="120" cy="68" rx="15" ry="44" fill="${fill}" stroke="var(--br-accent)" stroke-width="1.5" transform="rotate(${ang} 120 120)"/>`;
            }).join('');
            return `<svg class="br-vis-svg" viewBox="0 0 240 240" fill="none">
                ${sharedDefs}
                <circle id="br-ripple-1" cx="120" cy="120" r="68" stroke="var(--br-accent)" stroke-width="1.3" opacity="0.32"/>
                <circle id="br-ripple-2" cx="120" cy="120" r="96" stroke="var(--br-gold)" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.35"/>
                <g id="br-lotus-group">${petals}</g>
                ${doughCore}
            </svg>`;
        }
        if (protoId === 'box') {
            // Clockwise path starting at bottom-left corner -> rises UP left edge on Inhale, RIGHT across top on Hold, DOWN right on Exhale, LEFT across bottom on Rest
            const boxPathD = 'M 38 202 A 34 34 0 0 1 28 178 L 28 62 A 34 34 0 0 1 62 28 L 178 28 A 34 34 0 0 1 212 62 L 212 178 A 34 34 0 0 1 178 212 L 62 212 A 34 34 0 0 1 38 202 Z';
            return `<svg class="br-vis-svg" viewBox="0 0 240 240" fill="none">
                ${sharedDefs}
                <rect x="28" y="28" width="184" height="184" rx="34" fill="var(--br-accent-soft)" stroke="var(--br-border)" stroke-width="2.5"/>
                <rect x="38" y="38" width="164" height="164" rx="28" stroke="var(--br-gold)" stroke-width="1" stroke-dasharray="4 6" opacity="0.45"/>
                <path id="br-box-track" d="${boxPathD}" stroke="var(--br-accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="680" stroke-dashoffset="680"/>
                <circle cx="38" cy="38" r="4" fill="var(--br-gold)" opacity="0.82"/>
                <circle cx="202" cy="38" r="4" fill="var(--br-gold)" opacity="0.82"/>
                <circle cx="202" cy="202" r="4" fill="var(--br-gold)" opacity="0.82"/>
                <circle cx="38" cy="202" r="4" fill="var(--br-gold)" opacity="0.82"/>
                ${doughCore}
                <circle id="br-box-orb" cx="38" cy="202" r="9.5" fill="var(--br-gold)" stroke="#FFFFFF" stroke-width="2.5"/>
            </svg>`;
        }
        if (protoId === 'sigh') {
            return `<svg class="br-vis-svg" viewBox="0 0 240 240" fill="none">
                ${sharedDefs}
                <circle cx="120" cy="120" r="98" fill="var(--br-accent-soft)" stroke="var(--br-border)" stroke-width="1.6"/>
                <clipPath id="brSighClip"><circle cx="120" cy="120" r="97"/></clipPath>
                <g clip-path="url(#brSighClip)">
                    <path id="br-sigh-wave" d="M20 165 Q75 148 120 165 T220 165 L220 225 L20 225 Z" fill="rgba(110,143,159,0.28)"/>
                </g>
                <g id="br-feather" transform="translate(178 68) rotate(22) scale(0.55)">
                    <path d="M0 -36 C16 -24 20 0 0 32 C-20 0 -16 -24 0 -36 Z" fill="#FFFDF9" stroke="var(--br-ink)" stroke-width="2"/>
                    <path d="M0 -30 V36" stroke="var(--br-accent)" stroke-width="1.6"/>
                </g>
                ${doughCore}
            </svg>`;
        }
        if (protoId === 'custom') {
            return `<svg class="br-vis-svg" viewBox="0 0 240 240" fill="none">
                ${sharedDefs}
                <circle id="br-astro-outer" cx="120" cy="120" r="96" stroke="var(--br-gold)" stroke-width="1.5" stroke-dasharray="5 6" opacity="0.6"/>
                <circle id="br-astro-mid" cx="120" cy="120" r="70" fill="var(--br-accent-soft)" stroke="var(--br-accent)" stroke-width="2"/>
                <ellipse id="br-astro-orbit1" cx="120" cy="120" rx="92" ry="34" stroke="var(--br-mist)" stroke-width="1.4" opacity="0.55"/>
                <ellipse id="br-astro-orbit2" cx="120" cy="120" rx="92" ry="34" stroke="var(--br-gold)" stroke-width="1.4" opacity="0.55" transform="rotate(60 120 120)"/>
                ${doughCore}
            </svg>`;
        }
        // Coherent: Meditating Dough + Botanical Guardian Wings
        return `<svg class="br-vis-svg" viewBox="0 0 240 240" fill="none">
            ${sharedDefs}
            <circle id="br-coh-halo" cx="120" cy="120" r="72" fill="var(--br-accent-soft)" stroke="var(--br-accent)" stroke-width="1.8" opacity="0.65"/>
            <g id="br-wing-l" transform="translate(120 120)">
                <path d="M-28 0 C-62 -52 -104 -32 -96 10 C-90 44 -52 44 -28 14 Z" fill="rgba(122,159,110,0.24)" stroke="var(--br-accent)" stroke-width="2"/>
                <path d="M-36 4 Q-66 -8 -86 6 M-38 14 Q-64 16 -80 24" stroke="var(--br-accent)" stroke-width="1.4" stroke-linecap="round"/>
            </g>
            <g id="br-wing-r" transform="translate(120 120)">
                <path d="M28 0 C62 -52 104 -32 96 10 C90 44 52 44 28 14 Z" fill="rgba(122,159,110,0.24)" stroke="var(--br-accent)" stroke-width="2"/>
                <path d="M36 4 Q66 -8 86 6 M38 14 Q64 16 80 24" stroke="var(--br-accent)" stroke-width="1.4" stroke-linecap="round"/>
            </g>
            ${doughCore}
        </svg>`;
    };

    const applyVisualLevel = (level, phaseKey, boxProgress, now) => {
        const lv = Math.max(0, Math.min(1, level));
        const svgWrap = container.querySelector('#br-svg-wrap');
        if (!svgWrap) return;

        // Animate Meditating Dough Spirit core harmoniously in EVERY protocol!
        const dough = svgWrap.querySelector('#br-med-dough');
        const aura = svgWrap.querySelector('#br-dough-aura');
        const pearl = svgWrap.querySelector('#br-dough-pearl');
        const faceOpen = svgWrap.querySelector('#br-dough-face-open');
        const faceEx = svgWrap.querySelector('#br-dough-face-exhale');
        const sx = 0.88 + lv * 0.22;
        const sy = 0.86 + lv * 0.24;
        const floatY = 122 - lv * 10 + Math.sin(now * 0.0022) * 2.5;
        if (dough) dough.setAttribute('transform', `translate(120 ${floatY.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
        if (aura) aura.setAttribute('r', String((34 + lv * 22).toFixed(1)));
        if (pearl) pearl.setAttribute('r', String((4.5 + lv * 3.2).toFixed(1)));
        const isEx = phaseKey === 'exhale';
        if (faceOpen) faceOpen.setAttribute('opacity', isEx ? '0' : '1');
        if (faceEx) faceEx.setAttribute('opacity', isEx ? '1' : '0');

        if (state.protoId === '478') {
            const petals = svgWrap.querySelectorAll('.br-lotus-petal');
            const spread = 10 + lv * 30;
            const scale = 0.76 + lv * 0.34;
            petals.forEach(p => {
                const ang = Number(p.dataset.ang);
                // Scale cleanly around lotus center (120, 120) so all 12 petals stay perfectly concentric
                p.setAttribute('transform', `translate(120 120) rotate(${(ang + lv * 24).toFixed(1)}) scale(${scale.toFixed(3)}) translate(-120 ${( -120 - spread * 0.38).toFixed(1)})`);
            });
            const r1 = svgWrap.querySelector('#br-ripple-1');
            if (r1) r1.setAttribute('r', String(60 + lv * 46));
        } else if (state.protoId === 'box') {
            const t = ((boxProgress % 1) + 1) % 1;
            const orb = svgWrap.querySelector('#br-box-orb');
            const track = svgWrap.querySelector('#br-box-track');
            if (track && typeof track.getTotalLength === 'function' && typeof track.getPointAtLength === 'function') {
                const len = track.getTotalLength() || 680;
                track.setAttribute('stroke-dasharray', len.toFixed(1));
                track.setAttribute('stroke-dashoffset', (len * (1 - t)).toFixed(1));
                const pt = track.getPointAtLength(len * t);
                if (orb && pt) { orb.setAttribute('cx', pt.x.toFixed(1)); orb.setAttribute('cy', pt.y.toFixed(1)); }
            } else {
                let x = 28, y = 212;
                if (t < 0.25) { x = 28; y = 212 - (t / 0.25) * 184; }
                else if (t < 0.5) { x = 28 + ((t - 0.25) / 0.25) * 184; y = 28; }
                else if (t < 0.75) { x = 212; y = 28 + ((t - 0.5) / 0.25) * 184; }
                else { x = 212 - ((t - 0.75) / 0.25) * 184; y = 212; }
                if (orb) { orb.setAttribute('cx', x.toFixed(1)); orb.setAttribute('cy', y.toFixed(1)); }
                if (track) track.setAttribute('stroke-dashoffset', String(680 * (1 - t)));
            }
        } else if (state.protoId === 'sigh') {
            const feather = svgWrap.querySelector('#br-feather');
            const wave = svgWrap.querySelector('#br-sigh-wave');
            const y = 92 - lv * 44;
            const sway = Math.sin(now * 0.003) * 14;
            if (feather) feather.setAttribute('transform', `translate(${174 + sway} ${y}) rotate(${20 + sway * 0.8}) scale(0.55)`);
            if (wave) {
                const wy = 186 - lv * 48;
                wave.setAttribute('d', `M20 ${wy} Q75 ${wy - 16} 120 ${wy} T220 ${wy} L220 225 L20 225 Z`);
            }
        } else if (state.protoId === 'custom') {
            const mid = svgWrap.querySelector('#br-astro-mid');
            const o1 = svgWrap.querySelector('#br-astro-orbit1');
            const o2 = svgWrap.querySelector('#br-astro-orbit2');
            const rot = (now * 0.015) % 360;
            if (mid) mid.setAttribute('r', String(54 + lv * 36));
            if (o1) o1.setAttribute('transform', `rotate(${rot + lv * 35} 120 120)`);
            if (o2) o2.setAttribute('transform', `rotate(${60 - rot * 0.8 - lv * 35} 120 120)`);
        } else {
            const halo = svgWrap.querySelector('#br-coh-halo');
            const wl = svgWrap.querySelector('#br-wing-l');
            const wr = svgWrap.querySelector('#br-wing-r');
            const s = 0.72 + lv * 0.36;
            if (halo) halo.setAttribute('r', String(58 + lv * 40));
            if (wl) wl.setAttribute('transform', `translate(120 120) rotate(${lv * 16}) scale(${s})`);
            if (wr) wr.setAttribute('transform', `translate(120 120) rotate(${-lv * 16}) scale(${s})`);
        }
    };

    const buildHTML = () => {
        container.innerHTML = `
            <div class="br-app" id="br-app">
                <div class="br-proto-bar">
                    ${PROTOCOLS.map(p => `<button class="br-proto-btn ${p.id === state.protoId ? 'active' : ''}" data-proto="${p.id}">${p.name}</button>`).join('')}
                </div>

                <div class="br-sub-bar">
                    <div class="br-mode-switch">
                        <button class="br-mode-opt ${state.mode === 'auto' ? 'active' : ''}" data-mode="auto">${L('自動引導', 'Guided')}</button>
                        <button class="br-mode-opt ${state.mode === 'touch' ? 'active' : ''}" data-mode="touch">${L('指尖同步', 'Touch Sync')}</button>
                    </div>
                    <div class="br-sub-right">
                        <button class="br-voice-btn ${state.voiceOn ? 'active' : ''}" id="br-voice-toggle" title="${L('開啟／關閉雙語溫柔語音引導', 'Toggle bilingual spoken voice cues')}">
                            ${ico('music', 11)}<span>${state.voiceOn ? L('語音 開', 'Voice ON') : L('語音 關', 'Voice OFF')}</span>
                        </button>
                        <button class="br-voice-btn" id="br-voice-studio-btn" title="${L('語速微調與真人語音包錄製／匯入', 'Voice speed & warm human voice pack')}">
                            ${ico('volume', 11)}<span>${L('語音棚', 'Voice Studio')}</span>
                        </button>
                        <div class="br-rounds-pill" id="br-rounds-pill">
                            ${[3, 5, 10].map(r => `<button class="br-round-chip ${r === state.targetRounds ? 'active' : ''}" data-rounds="${r}">${r}${L('輪', 'x')}</button>`).join('')}
                        </div>
                        <span class="br-stats-chip" id="br-stats-chip">${L(`已練 ${state.stats.totalBreaths} 口`, `${state.stats.totalBreaths} breaths`)}</span>
                    </div>
                </div>

                <div class="br-voice-drawer" id="br-voice-drawer">
                    <div class="br-vd-row">
                        <span class="br-vd-lbl">${L('語速節奏', 'Pace')}</span>
                        <div class="br-vd-pills">
                            ${[
                                [0.78, L('極慢', 'Slow')],
                                [0.92, L('舒緩', 'Gentle')],
                                [1.05, L('標準', 'Normal')]
                            ].map(([val, lbl]) => `<button type="button" class="br-round-chip ${Math.abs(state.voiceRate - val) < 0.05 ? 'active' : ''}" data-vrate="${val}">${lbl}</button>`).join('')}
                        </div>
                        <span class="br-vd-note">${L('語音說話時自動柔降背景伴奏音量', 'Auto-ducks ambience gently while speaking')}</span>
                    </div>
                    <div class="br-vd-row">
                        <span class="br-vd-lbl">${L('真人語音包', 'Human Voice Pack')}</span>
                        <div class="br-vd-pills">
                            <button type="button" class="br-round-chip ${state.voicePack === 'human' ? 'active' : ''}" data-vpack="human">${L('優先真人錄音', 'Human First')}</button>
                            <button type="button" class="br-round-chip ${state.voicePack === 'synth' ? 'active' : ''}" data-vpack="synth">${L('僅合成語音', 'Synth Only')}</button>
                        </div>
                    </div>
                    <div class="br-vd-clips" id="br-vd-clips"></div>
                    <input type="file" id="br-vd-file" accept="audio/*" style="display:none;">
                    <div id="br-vd-status" style="font-size:0.68rem;color:var(--br-accent);min-height:1.1em;"></div>
                </div>

                <div class="br-custom-bar ${state.protoId === 'custom' ? 'open' : ''}" id="br-custom-bar">
                    <div class="br-c-item"><span>${L('吸氣', 'In')} <b id="br-cv-in">${state.custom.inhale}</b>s</span><input type="range" min="1" max="10" step="0.5" value="${state.custom.inhale}" data-ckey="inhale" aria-label="${L('自訂吸氣秒數', 'Custom inhale seconds')}"></div>
                    <div class="br-c-item"><span>${L('屏息', 'Hold')} <b id="br-cv-hd">${state.custom.hold}</b>s</span><input type="range" min="0" max="10" step="0.5" value="${state.custom.hold}" data-ckey="hold" aria-label="${L('自訂屏息秒數', 'Custom hold seconds')}"></div>
                    <div class="br-c-item"><span>${L('吐氣', 'Out')} <b id="br-cv-ex">${state.custom.exhale}</b>s</span><input type="range" min="1" max="12" step="0.5" value="${state.custom.exhale}" data-ckey="exhale" aria-label="${L('自訂吐氣秒數', 'Custom exhale seconds')}"></div>
                    <div class="br-c-item"><span>${L('靜止', 'Rest')} <b id="br-cv-rs">${state.custom.rest}</b>s</span><input type="range" min="0" max="8" step="0.5" value="${state.custom.rest}" data-ckey="rest" aria-label="${L('自訂靜止秒數', 'Custom rest seconds')}"></div>
                </div>

                <div class="br-stage" id="br-stage">
                    <canvas class="br-vortex-canvas" id="br-vortex-canvas"></canvas>
                    <div class="br-svg-wrap" id="br-svg-wrap">${buildVisualizerSVG(state.protoId)}</div>
                    <div style="position:relative;z-index:3;text-align:center;margin-top:-2px;">
                        <div class="br-phase-title" id="br-phase-title">${L('準備好了嗎', 'Ready to Breathe')}</div>
                        <div class="br-phase-timer" id="br-phase-timer"></div>
                    </div>
                    <div class="br-ratio-badge" id="br-ratio-badge">${ico('sparkles', 12)} <span>${L('冥想麵糰與光粒待命中', 'Meditating Dough & particles ready')}</span></div>
                    <div class="br-caption" id="br-caption">${getProto().desc}</div>
                    <div class="br-action-row" id="br-action-row">
                        <div class="br-pre-pill" title="${L('練習前可先點選緊繃度 1-5', 'Optional pre-check tension 1–5')}">
                            <span>${L('前測', 'Pre')}</span>
                            ${[1, 2, 3, 4, 5].map(n => `<button class="br-pre-dot" data-pre="${n}">${n}</button>`).join('')}
                        </div>
                        <button class="br-main-btn" id="br-start-btn">${L('開始呼吸練習', 'Start Breathing')}</button>
                    </div>
                </div>

                <div class="br-wave-wrap">
                    <span class="br-wave-label">${L('即時呼吸波形', 'Live Breath Wave')}</span>
                    <canvas class="br-wave-canvas" id="br-wave-canvas"></canvas>
                </div>

                <div class="br-mixer-dock">
                    <div class="br-preset-row">
                        <div class="br-preset-pills">
                            ${PRESETS.map(pr => `<button class="br-preset-btn ${pr.id === state.activePreset ? 'active' : ''}" data-preset="${pr.id}">${pr.label}</button>`).join('')}
                        </div>
                        <button class="br-bowl-tap" id="br-bowl-tap">${ico('bowl', 12)}<span>${L('輕敲頌缽', 'Chime Bowl')}</span></button>
                    </div>
                    <div class="br-mixer">
                        <div class="br-track"><span class="br-track-lbl">${ico('wave', 11)}${L('海浪', 'Tide')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixTide}" class="br-slider" id="br-mix-tide" aria-label="${L('海浪音量', 'Ocean tide volume')}"></div>
                        <div class="br-track"><span class="br-track-lbl">${ico('rain', 11)}${L('細雨', 'Rain')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixRain}" class="br-slider" id="br-mix-rain" aria-label="${L('細雨音量', 'Gentle rain volume')}"></div>
                        <div class="br-track"><span class="br-track-lbl">${ico('bowl', 11)}${L('頌缽', 'Bowl')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixBowl}" class="br-slider" id="br-mix-bowl" aria-label="${L('頌缽音量', 'Singing bowl volume')}"></div>
                        <div class="br-track"><span class="br-track-lbl">${ico('flame', 11)}${L('暖爐', 'Fire')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixFire}" class="br-slider" id="br-mix-fire" aria-label="${L('暖爐音量', 'Cozy hearth volume')}"></div>
                        <div class="br-track"><span class="br-track-lbl">${ico('moon', 11)}${L('蟲鳴', 'Night')}</span><input type="range" min="0" max="1" step="0.05" value="${state.mixNight}" class="br-slider" id="br-mix-night" aria-label="${L('夜蟲音量', 'Night crickets volume')}"></div>
                    </div>
                </div>

                <div class="br-tension-card" id="br-tension-card">
                    <div style="font-size:1.12rem;font-weight:900;">${L('這輪呼吸完成了', 'Session Complete')}</div>
                    <div style="font-size:0.84rem;color:var(--br-sub);max-width:320px;" id="br-t-desc"></div>
                    <div class="br-tension-dots" id="br-t-dots">${[1, 2, 3, 4, 5].map(n => `<button class="br-t-dot" data-t="${n}">${n}</button>`).join('')}</div>
                    <div id="br-t-result" style="font-size:0.88rem;color:var(--br-accent);font-weight:800;min-height:2em;max-width:320px;"></div>
                    <button class="br-main-btn" id="br-t-close">${L('回到呼吸舞台', 'Back to Stage')}</button>
                </div>
            </div>
        `;
    };

    const stopSession = () => {
        state.running = false;
        state.touchHolding = false;
        cancelVoice();
        updateSoundscape(false, 0);
        stopAudioGraph();
        const startBtn = container.querySelector('#br-start-btn');
        if (startBtn) { startBtn.textContent = L('開始呼吸練習', 'Start Breathing'); startBtn.classList.remove('secondary'); }
    };

    const openTensionSummary = () => {
        const card = container.querySelector('#br-tension-card');
        const res = container.querySelector('#br-t-result');
        const desc = container.querySelector('#br-t-desc');
        if (!card) return;
        res.textContent = '';
        if (desc) {
            desc.textContent = state.preTension
                ? L(`練習前你的緊繃度是 ${state.preTension} 分，現在覺得掉到幾分了呢？`, `Before starting your tension was ${state.preTension}/5—how does your body feel now?`)
                : L('感受一下此刻的肩膀與胸口，現在的緊繃度大概在幾分？（1 最放鬆，5 最緊繃）', 'Check in with your shoulders and chest—how tense do you feel now? (1 calmest – 5 tensest)');
        }
        card.querySelectorAll('.br-t-dot').forEach(d => d.classList.remove('selected'));
        card.classList.add('open');
    };

    const startMasterLoop = () => {
        const vCanvas = container.querySelector('#br-vortex-canvas');
        const wCanvas = container.querySelector('#br-wave-canvas');
        if (!vCanvas || !wCanvas) return;
        const vCtx = vCanvas.getContext('2d');
        const wCtx = wCanvas.getContext('2d');
        let lastFrame = performance.now(), sampleAccum = 0;

        const syncSize = (cv, c2d) => {
            const r = cv.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const tw = Math.max(1, Math.floor(r.width * dpr)), th = Math.max(1, Math.floor(r.height * dpr));
            if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; c2d.setTransform(dpr, 0, 0, dpr, 0, 0); }
            return { w: r.width || 300, h: r.height || 200 };
        };

        const tick = (now) => {
            if (!isMounted) return;
            if (document.hidden) {
                if (state.running && state.phaseStartMs > 0) state.phaseStartMs += Math.max(0, now - lastFrame);
                lastFrame = now;
                mainRaf = requestAnimationFrame(tick);
                return;
            }
            const dt = Math.min(0.05, (now - lastFrame) / 1000);
            lastFrame = now;
            const titleEl = container.querySelector('#br-phase-title');
            const timerEl = container.querySelector('#br-phase-timer');
            const capEl = container.querySelector('#br-caption');
            const ratioEl = container.querySelector('#br-ratio-badge');

            if (state.mode === 'auto' && state.running) {
                const proto = getProto();
                const totalRoundSec = proto.phases.reduce((s, x) => s + x.sec, 0);
                if (state.phaseIdx >= proto.phases.length) {
                    state.phaseIdx = 0;
                    state.phaseStartMs = now;
                }
                const p = proto.phases[state.phaseIdx] || proto.phases[0];
                const elapsed = (now - state.phaseStartMs) / 1000;

                if (lastAutoPhaseKey !== `${state.completedRounds}_${state.phaseIdx}`) {
                    lastAutoPhaseKey = `${state.completedRounds}_${state.phaseIdx}`;
                    lastSpokenSecond = Math.ceil(p.sec);
                    playBowlChime(p.key.startsWith('inhale') ? 432 : p.key === 'exhale' ? 324 : 528);
                    const cueKey = (p.key === 'inhale2' && hasAnyHumanClip('inhale2')) ? 'inhale2' : (p.key.startsWith('inhale') ? 'inhale' : p.key);
                    phaseUsedHumanClip = Boolean(state.voicePack === 'human' && hasAnyHumanClip(cueKey) && window.SafeAudio?.playVoiceClip);
                    speakGuide(p.voiceZh || p.label, p.voiceEn || p.label, { cueKey, rate: 1.0 });
                    breathShockwaves.push({ r: 22, life: 1, col: p.key === 'hold' ? '#D4A373' : p.key === 'exhale' ? '#6E8F9F' : '#7A9F6E' });
                    window.triggerHaptic?.(12);
                }

                // Synchronized countdown: exact 1:1 tick for TTS cues (0.85s); full 2.75s grace when playing 2.5s studio human clips so warm voices are NEVER clipped mid-word
                const remRaw = Math.max(0, p.sec - elapsed);
                const remSec = Math.max(1, Math.ceil(remRaw));
                const minGrace = phaseUsedHumanClip ? 2.75 : 0.85;
                if (p.sec >= 2.5 && elapsed >= minGrace && remRaw > 0.12 && remSec < lastSpokenSecond) {
                    lastSpokenSecond = remSec;
                    speakCountdownTick(remSec);
                }

                const ratio = Math.min(1, elapsed / p.sec);
                state.phaseKey = p.key;
                if (p.key === 'inhale') state.breathLevel = state.protoId === 'sigh' ? 0.72 * ratio : ratio;
                else if (p.key === 'inhale2') state.breathLevel = 0.72 + 0.28 * ratio;
                else if (p.key === 'hold') state.breathLevel = 1;
                else if (p.key === 'exhale') state.breathLevel = 1 - ratio;
                else state.breathLevel = 0;

                const pastSec = proto.phases.slice(0, state.phaseIdx).reduce((s, x) => s + x.sec, 0) + elapsed;
                state.boxProg = pastSec / totalRoundSec;
                updateSoundscape(true, state.breathLevel);

                if (titleEl) titleEl.textContent = p.label;
                if (timerEl) timerEl.textContent = `${remSec}s`;
                if (capEl) capEl.textContent = L(`第 ${state.completedRounds + 1} / ${state.targetRounds} 輪 · 跟著冥想麵糰起伏`, `Round ${state.completedRounds + 1} / ${state.targetRounds} · Follow the Dough Spirit`);
                if (ratioEl && lastRatioBadgeKey !== p.key) {
                    lastRatioBadgeKey = p.key;
                    const pText = p.key === 'hold' ? L('星環結晶凝神中', 'Stillness & Glow') : p.key === 'exhale' ? L('副交感神經舒展中', 'Parasympathetic Release') : p.key.startsWith('inhale') ? L('能量匯聚中心', 'Gathering Warmth') : L('靜水微停', 'Quiet Pause');
                    ratioEl.className = `br-ratio-badge ${p.key === 'exhale' ? 'golden' : ''}`;
                    ratioEl.innerHTML = `${ico('sparkles', 11)} <span>${pText}</span>`;
                }

                if (elapsed >= p.sec) {
                    state.phaseIdx++; state.phaseStartMs = now;
                    if (state.phaseIdx >= proto.phases.length) {
                        state.phaseIdx = 0; state.completedRounds++; state.stats.totalBreaths++;
                        SafeStorage.setJSON(STATS_KEY, state.stats);
                        const sc = container.querySelector('#br-stats-chip');
                        if (sc) sc.textContent = L(`已練 ${state.stats.totalBreaths} 口`, `${state.stats.totalBreaths} breaths`);
                        if (state.completedRounds >= state.targetRounds) {
                            state.stats.sessions++; SafeStorage.setJSON(STATS_KEY, state.stats);
                            stopSession();
                            playBowlChime(528);
                            speakGuide('這輪呼吸完成了，辛苦了', 'Well done. Your breathing round is complete.', { cueKey: 'done' });
                            window.SafeSanctuary?.recordActivity({ featureId: 'breathing', labelZh: '呼吸調節練習', labelEn: 'Breathing Practice', dewdrops: 3, silent: true });
                            openTensionSummary();
                        }
                    }
                }
            } else if (state.mode === 'touch') {
                if (state.touchHolding) {
                    state.phaseKey = 'inhale'; state.breathLevel = Math.min(1, state.breathLevel + dt * 0.25);
                    const dur = ((now - state.touchStartMs) / 1000).toFixed(1);
                    if (titleEl) titleEl.textContent = L('指尖吸氣中…', 'Inhaling…');
                    if (timerEl) timerEl.textContent = `${dur}s`;
                } else {
                    state.phaseKey = state.breathLevel > 0.03 ? 'exhale' : 'rest';
                    state.breathLevel = Math.max(0, state.breathLevel - dt * 0.17);
                    if (state.touchStartMs > 0) {
                        const dur = ((now - state.touchStartMs) / 1000).toFixed(1);
                        if (titleEl) titleEl.textContent = state.breathLevel > 0.03 ? L('放開長吐中…', 'Exhaling smoothly…') : L('按住畫面開始下一口', 'Press & hold for next breath');
                        if (timerEl) timerEl.textContent = state.breathLevel > 0.03 ? `${dur}s` : '';
                    }
                }
                state.boxProg = state.breathLevel * 0.5;
                updateSoundscape(state.touchHolding || state.breathLevel > 0.03, state.breathLevel);
            } else {
                state.phaseKey = 'rest';
                state.breathLevel = 0.22 + 0.1 * Math.sin(now * 0.0014);
                state.boxProg = (now * 0.00008) % 1;
            }

            applyVisualLevel(state.breathLevel, state.phaseKey, state.boxProg, now);

            const vs = syncSize(vCanvas, vCtx);
            vCtx.clearRect(0, 0, vs.w, vs.h);
            const cx = vs.w / 2, cy = vs.h * 0.42, maxR = Math.min(vs.w, vs.h) * 0.46;
            const isDark = document.body.classList.contains('dark-mode');

            const aurCol = state.phaseKey === 'hold' ? 'rgba(212, 163, 115, 0.22)' : state.phaseKey === 'exhale' ? 'rgba(110, 143, 159, 0.22)' : 'rgba(122, 159, 110, 0.22)';
            const ag = vCtx.createRadialGradient(cx, cy, 8, cx, cy, maxR * (0.65 + state.breathLevel * 0.65));
            ag.addColorStop(0, aurCol); ag.addColorStop(1, 'rgba(122, 159, 110, 0)');
            vCtx.fillStyle = ag; vCtx.fillRect(0, 0, vs.w, vs.h);

            const dtScale = Math.min(2, Math.max(0.4, dt * 60));
            for (let i = breathShockwaves.length - 1; i >= 0; i--) {
                const sw = breathShockwaves[i]; sw.r += 2.1 * dtScale; sw.life -= 0.018 * dtScale;
                if (sw.life <= 0) { breathShockwaves.splice(i, 1); continue; }
                vCtx.save(); vCtx.globalAlpha = sw.life * 0.55; vCtx.strokeStyle = sw.col; vCtx.lineWidth = 2;
                vCtx.beginPath(); vCtx.arc(cx, cy, sw.r, 0, Math.PI * 2); vCtx.stroke(); vCtx.restore();
            }

            const coords = [];
            const reducedMotion = Boolean(window.SafeFX?.prefersReducedMotion?.());
            if (!reducedMotion) particles.forEach((pt, idx) => {
                const spinMul = state.phaseKey === 'hold' ? 1.55 : state.phaseKey.startsWith('inhale') ? 1.18 : 0.78;
                pt.ang += pt.speed * spinMul * dt;
                let targetR = state.phaseKey === 'hold'
                    ? maxR * 0.68 + Math.sin(now * 0.004 + idx) * 4
                    : state.phaseKey.startsWith('inhale')
                        ? maxR * (0.26 + (1 - state.breathLevel) * 0.7) * (0.7 + (idx % 5) * 0.08)
                        : state.phaseKey === 'exhale'
                            ? maxR * (0.34 + (1 - state.breathLevel) * 0.68) * (0.75 + (idx % 4) * 0.1)
                            : maxR * (0.48 + (idx % 6) * 0.08) + Math.sin(now * 0.002 + idx) * 8;
                pt.rad += (targetR - pt.rad) * Math.min(1, dt * 3.8);
                let px = cx + Math.cos(pt.ang) * pt.rad, py = cy + Math.sin(pt.ang) * pt.rad;
                if (pointerPos.active) {
                    const dx = pointerPos.x - px, dy = pointerPos.y - py, d = Math.hypot(dx, dy);
                    if (d < 95 && d > 1) { px += (dx / d) * (1 - d / 95) * 16; py += (dy / d) * (1 - d / 95) * 16; }
                }
                coords.push({ x: px, y: py });
                const alpha = (state.running || state.touchHolding ? 0.62 : 0.34) * (0.65 + 0.35 * Math.sin(now * 0.003 + idx));
                vCtx.fillStyle = pt.hueType === 0 ? `rgba(${isDark ? '155,197,139' : '122,159,110'}, ${alpha})` : pt.hueType === 1 ? `rgba(212, 163, 115, ${alpha})` : `rgba(110, 143, 159, ${alpha * 0.9})`;
                vCtx.beginPath(); vCtx.arc(px, py, pt.size * (0.85 + state.breathLevel * 0.45), 0, Math.PI * 2); vCtx.fill();
            });

            if (state.phaseKey === 'hold' || state.breathLevel > 0.72) {
                vCtx.strokeStyle = isDark ? 'rgba(244, 220, 154, 0.14)' : 'rgba(122, 159, 110, 0.15)'; vCtx.lineWidth = 0.9;
                for (let i = 0; i < coords.length; i += 2) {
                    const a = coords[i], b = coords[(i + 1) % coords.length];
                    if (Math.hypot(a.x - b.x, a.y - b.y) < 42) { vCtx.beginPath(); vCtx.moveTo(a.x, a.y); vCtx.lineTo(b.x, b.y); vCtx.stroke(); }
                }
            }

            sampleAccum += dt;
            if (sampleAccum >= 0.05) {
                sampleAccum = 0; waveHistory.push(state.breathLevel); wavePhaseHistory.push(state.phaseKey);
                if (waveHistory.length > 140) { waveHistory.shift(); wavePhaseHistory.shift(); }
            }
            const ws = syncSize(wCanvas, wCtx);
            wCtx.clearRect(0, 0, ws.w, ws.h);
            const stepX = ws.w / (waveHistory.length - 1);
            const wg = wCtx.createLinearGradient(0, 0, 0, ws.h);
            wg.addColorStop(0, 'rgba(122, 159, 110, 0.25)'); wg.addColorStop(1, 'rgba(122, 159, 110, 0.01)');
            wCtx.fillStyle = wg; wCtx.beginPath(); wCtx.moveTo(0, ws.h);
            for (let i = 0; i < waveHistory.length; i++) wCtx.lineTo(i * stepX, ws.h - 5 - waveHistory[i] * (ws.h - 10));
            wCtx.lineTo(ws.w, ws.h); wCtx.closePath(); wCtx.fill();
            wCtx.lineWidth = 2.2;
            for (let i = 1; i < waveHistory.length; i++) {
                const ph = wavePhaseHistory[i];
                wCtx.strokeStyle = ph === 'hold' ? '#D4A373' : ph === 'exhale' ? '#6E8F9F' : '#7A9F6E';
                wCtx.beginPath(); wCtx.moveTo((i - 1) * stepX, ws.h - 5 - waveHistory[i - 1] * (ws.h - 10)); wCtx.lineTo(i * stepX, ws.h - 5 - waveHistory[i] * (ws.h - 10)); wCtx.stroke();
            }
            wCtx.fillStyle = '#D4A373';
            wCtx.beginPath(); wCtx.arc(ws.w - 3, ws.h - 5 - waveHistory[waveHistory.length - 1] * (ws.h - 10), 3.5, 0, Math.PI * 2); wCtx.fill();

            mainRaf = requestAnimationFrame(tick);
        };
        mainRaf = requestAnimationFrame(tick);
    };

    const applyPreset = (presetId) => {
        const pr = PRESETS.find(p => p.id === presetId);
        if (!pr) return;
        state.activePreset = pr.id;
        state.mixTide = pr.tide; state.mixRain = pr.rain; state.mixBowl = pr.bowl; state.mixFire = pr.fire; state.mixNight = pr.night;
        container.querySelector('#br-mix-tide').value = pr.tide;
        container.querySelector('#br-mix-rain').value = pr.rain;
        container.querySelector('#br-mix-bowl').value = pr.bowl;
        container.querySelector('#br-mix-fire').value = pr.fire;
        container.querySelector('#br-mix-night').value = pr.night;
        container.querySelectorAll('.br-preset-btn').forEach(b => b.classList.toggle('active', b.dataset.preset === pr.id));
    };

    let pendingUploadCue = null;
    const renderVoiceStudioClips = () => {
        const host = container.querySelector('#br-vd-clips');
        if (!host) return;
        const lang = isEn() ? 'en' : 'zh-TW';
        host.innerHTML = VOICE_CUES.map((c) => {
            const hasCustom = loadedVoiceClips.has(c.key);
            const hasBundled = bundledVoiceClips.has(c.key);
            const hasAny = hasCustom || hasBundled;
            const tag = hasCustom
                ? `<b style="color:var(--br-accent);">(${L('自錄已載入', 'Custom')})</b>`
                : hasBundled
                    ? `<b style="color:var(--br-accent);">(${L('內建真人', 'Studio')})</b>`
                    : '';
            return `<div class="br-vd-clip-row">
                <span class="br-vd-clip-name">${L(c.zh, c.en)} ${tag}</span>
                <div class="br-vd-clip-acts">
                    ${hasAny ? `<button type="button" class="br-round-chip" data-vplay="${c.key}">${L('試聽', 'Play')}</button>` : ''}
                    <button type="button" class="br-round-chip" data-vrec="${c.key}">${L('錄製 2.5s', 'Rec 2.5s')}</button>
                    <button type="button" class="br-round-chip" data-vimp="${c.key}">${L('匯入音檔', 'Import')}</button>
                    ${hasCustom ? `<button type="button" class="br-round-chip" data-vdel="${c.key}">${L('清除', 'Clear')}</button>` : ''}
                </div>
            </div>`;
        }).join('');
        const statusEl = container.querySelector('#br-vd-status');
        const setVdMsg = (m) => { if (statusEl) statusEl.textContent = m; };
        host.querySelectorAll('[data-vplay]').forEach((b) => {
            b.onclick = () => {
                window.SafeAudio?.playVoiceClip(b.dataset.vplay, lang, { rate: state.voiceRate });
            };
        });
        host.querySelectorAll('[data-vimp]').forEach((b) => {
            b.onclick = () => {
                pendingUploadCue = b.dataset.vimp;
                const fi = container.querySelector('#br-vd-file');
                if (fi) { fi.value = ''; fi.click(); }
            };
        });
        host.querySelectorAll('[data-vdel]').forEach((b) => {
            b.onclick = async () => {
                const k = b.dataset.vdel;
                await window.SafeMediaDB?.del(`voice_clip_${lang}_${k}`);
                loadedVoiceClips.delete(k);
                setVdMsg(L('已清除此段真人錄音，將退回溫柔語音。', 'Removed custom voice clip.'));
                renderVoiceStudioClips();
            };
        });
        host.querySelectorAll('[data-vrec]').forEach((b) => {
            b.onclick = async () => {
                const cueKey = b.dataset.vrec;
                if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    setVdMsg(L('此瀏覽器不支援直接錄音，請點「匯入音檔」載入 .mp3/.m4a！', 'Direct mic recording unavailable here—tap Import to load an audio file.'));
                    return;
                }
                if (activeRecorder) return;
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    if (!isMounted) { stream.getTracks().forEach((t) => t.stop()); return; }
                    activeRecStream = stream;
                    const chunks = [];
                    const preferredMime = (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported('audio/mp4'))
                        ? 'audio/mp4'
                        : ((typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) ? 'audio/webm;codecs=opus' : '');
                    const rec = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
                    activeRecorder = rec;
                    b.classList.add('active');
                    b.textContent = L('錄音中…', 'Recording…');
                    setVdMsg(L('請溫柔說出這段引導詞（2.5 秒自動保存至本機）…', 'Speak gently now (auto-saves locally in 2.5s)…'));
                    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
                    rec.onstop = () => {
                        stream.getTracks().forEach((t) => t.stop());
                        activeRecStream = null;
                        activeRecorder = null;
                        if (activeRecTimer) { clearTimeout(activeRecTimer); activeRecTimer = null; }
                        if (!isMounted) return;
                        const mime = (rec.mimeType && (rec.mimeType.startsWith('audio/') || rec.mimeType.startsWith('video/mp4')))
                            ? rec.mimeType
                            : (chunks[0]?.type || preferredMime || 'audio/webm');
                        const blob = new Blob(chunks, { type: mime });
                        const reader = new FileReader();
                        reader.onload = async () => {
                            if (!isMounted) return;
                            let dataUrl = String(reader.result || '');
                            if (/^data:application\/ogg/i.test(dataUrl)) {
                                dataUrl = dataUrl.replace(/^data:application\/ogg/i, 'data:audio/ogg');
                            }
                            if (/^data:(?:audio\/|video\/mp4;)/i.test(dataUrl)) {
                                await window.SafeMediaDB?.put(`voice_clip_${lang}_${cueKey}`, dataUrl);
                                loadedVoiceClips.add(cueKey);
                                setVdMsg(L('真人溫柔錄音已存入本機！下次呼吸即刻生效。', 'Warm human voice clip saved locally!'));
                            } else {
                                setVdMsg(L('瀏覽器產出的錄音格式不受支援，建議改用「匯入音檔」。', 'Unsupported recorded audio format—try Import instead.'));
                            }
                            renderVoiceStudioClips();
                        };
                        reader.onerror = () => {
                            if (isMounted) {
                                setVdMsg(L('錄音讀取失敗，請重試。', 'Could not read recording—please retry.'));
                                renderVoiceStudioClips();
                            }
                        };
                        reader.readAsDataURL(blob);
                    };
                    rec.start();
                    activeRecTimer = setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 2500);
                } catch (err) {
                    activeRecorder = null;
                    setVdMsg(L('無法取得麥克風權限，或可改用「匯入音檔」。', 'Microphone access denied—you can still use Import.'));
                    if (isMounted) renderVoiceStudioClips();
                }
            };
        });
    };

    const bindEvents = () => {
        const vdBtn = container.querySelector('#br-voice-studio-btn');
        const vdDrawer = container.querySelector('#br-voice-drawer');
        if (vdBtn && vdDrawer) {
            vdBtn.onclick = () => {
                state.voiceDrawerOpen = !state.voiceDrawerOpen;
                vdBtn.classList.toggle('active', state.voiceDrawerOpen);
                vdDrawer.classList.toggle('open', state.voiceDrawerOpen);
                if (state.voiceDrawerOpen) refreshVoiceClipsMeta();
            };
        }
        container.querySelectorAll('[data-vrate]').forEach((b) => {
            b.onclick = () => {
                state.voiceRate = parseFloat(b.dataset.vrate) || 0.92;
                SafeStorage.setText(VOICE_RATE_KEY, String(state.voiceRate));
                container.querySelectorAll('[data-vrate]').forEach((x) => x.classList.toggle('active', x === b));
            };
        });
        container.querySelectorAll('[data-vpack]').forEach((b) => {
            b.onclick = () => {
                state.voicePack = b.dataset.vpack;
                SafeStorage.setText(VOICE_PACK_KEY, state.voicePack);
                container.querySelectorAll('[data-vpack]').forEach((x) => x.classList.toggle('active', x === b));
            };
        });
        const vdFile = container.querySelector('#br-vd-file');
        if (vdFile) {
            vdFile.onchange = (ev) => {
                const file = ev.target.files && ev.target.files[0];
                if (!file || !pendingUploadCue) return;
                const st = container.querySelector('#br-vd-status');
                if (file.size && file.size > 1.5 * 1024 * 1024) {
                    if (st) st.textContent = L('單段引導音檔請小於 1.5 MB（建議 2–10 秒短音檔），以維持離線備份輕盈。', 'Please keep each voice cue clip under 1.5 MB (2–10s recommended).');
                    return;
                }
                const cueKey = pendingUploadCue;
                const lang = isEn() ? 'en' : 'zh-TW';
                const reader = new FileReader();
                reader.onload = async () => {
                    const dataUrl = String(reader.result || '');
                    const looksAudio = /^data:(?:audio\/|video\/mp4;)/i.test(dataUrl) || /\.(mp3|m4a|wav|ogg|webm|aac)$/i.test(file.name || '');
                    if (looksAudio && dataUrl.startsWith('data:')) {
                        const normalizedUrl = dataUrl.startsWith('data:application/octet-stream;')
                            ? dataUrl.replace('data:application/octet-stream;', 'data:audio/mp4;')
                            : dataUrl;
                        await window.SafeMediaDB?.put(`voice_clip_${lang}_${cueKey}`, normalizedUrl);
                        loadedVoiceClips.add(cueKey);
                        if (st) st.textContent = L('已匯入真人語音檔至本機！', 'Imported human voice clip locally!');
                        renderVoiceStudioClips();
                    } else if (st) {
                        st.textContent = L('不支援此檔案格式，請選擇 .mp3 / .m4a / .wav / .ogg 音檔。', 'Unsupported audio format—please choose .mp3, .m4a, .wav, or .ogg.');
                    }
                };
                reader.readAsDataURL(file);
            };
        }

        container.querySelector('#br-voice-toggle').onclick = (e) => {
            state.voiceOn = !state.voiceOn;
            SafeStorage.setText(VOICE_KEY, String(state.voiceOn));
            e.currentTarget.classList.toggle('active', state.voiceOn);
            e.currentTarget.innerHTML = `${ico('music', 11)}<span>${state.voiceOn ? L('語音 開', 'Voice ON') : L('語音 關', 'Voice OFF')}</span>`;
            const badge = container.querySelector('#br-ratio-badge');
            if (state.voiceOn) {
                const hasHumanClips = state.voicePack === 'human' && totalHumanClipCount() > 0;
                const synth = typeof window.speechSynthesis !== 'undefined' ? window.speechSynthesis : null;
                const voices = synth && typeof synth.getVoices === 'function' ? synth.getVoices() : [];
                const wantPrefix = isEn() ? 'en' : 'zh';
                const missingVoice = !hasHumanClips && (!synth || (voices.length > 0 && !voices.some(v => String(v.lang || '').toLowerCase().startsWith(wantPrefix))));
                if (missingVoice && badge) {
                    badge.innerHTML = `${ico('bowl', 11)} <span>${L('此裝置暫無對應語音包，將以頌缽聲柔聲引導', 'Device voice pack unavailable — singing bowl will guide you')}</span>`;
                } else if (hasHumanClips && badge) {
                    badge.innerHTML = `${ico('volume', 11)} <span>${L(`已啟用真人語音包（${totalHumanClipCount()} 段音檔）`, `Human Voice Pack active (${totalHumanClipCount()} clips)`)}</span>`;
                    speakGuide('吸氣', 'Inhale', { cueKey: 'inhale' });
                } else {
                    speakGuide('語音與倒數引導已開啟，三、二、一', 'Voice countdown ready: three, two, one.');
                }
            } else {
                cancelVoice();
            }
        };

        container.querySelectorAll('.br-proto-btn').forEach(btn => {
            btn.onclick = () => {
                stopSession();
                state.protoId = btn.dataset.proto;
                container.querySelectorAll('.br-proto-btn').forEach(b => b.classList.toggle('active', b === btn));
                container.querySelector('#br-custom-bar').classList.toggle('open', state.protoId === 'custom');
                container.querySelector('#br-svg-wrap').innerHTML = buildVisualizerSVG(state.protoId);
                container.querySelector('#br-phase-title').textContent = state.mode === 'auto' ? L('準備好了嗎', 'Ready to Breathe') : L('按住圖騰吸氣', 'Hold to Inhale');
                container.querySelector('#br-phase-timer').textContent = '';
                container.querySelector('#br-caption').textContent = getProto().desc;
            };
        });

        container.querySelectorAll('#br-custom-bar input').forEach(inp => {
            inp.oninput = () => {
                state.custom[inp.dataset.ckey] = parseFloat(inp.value);
                SafeStorage.setJSON(CUSTOM_KEY, state.custom);
                container.querySelector('#br-cv-in').textContent = state.custom.inhale;
                container.querySelector('#br-cv-hd').textContent = state.custom.hold;
                container.querySelector('#br-cv-ex').textContent = state.custom.exhale;
                container.querySelector('#br-cv-rs').textContent = state.custom.rest;
                if (state.protoId === 'custom') {
                    const nextPhases = getCustomPhases();
                    if (state.phaseIdx >= nextPhases.length) {
                        state.phaseIdx = 0;
                        state.phaseStartMs = performance.now();
                    }
                    container.querySelector('#br-caption').textContent = getProto().desc;
                }
            };
        });

        container.querySelectorAll('.br-mode-opt').forEach(btn => {
            btn.onclick = () => {
                stopSession(); state.mode = btn.dataset.mode;
                if (state.mode === 'touch') {
                    stopSoundscape();
                    window.SafeAudio?.unduckBgm?.(0.35, 60);
                }
                container.querySelectorAll('.br-mode-opt').forEach(b => b.classList.toggle('active', b === btn));
                const roundsPill = container.querySelector('#br-rounds-pill'), actionRow = container.querySelector('#br-action-row');
                if (state.mode === 'touch') {
                    roundsPill.style.display = 'none'; actionRow.style.display = 'none';
                    container.querySelector('#br-phase-title').textContent = L('按住圖騰吸氣', 'Hold to Inhale');
                    container.querySelector('#br-phase-timer').textContent = L('放開即吐氣', 'Release to Exhale');
                    container.querySelector('#br-caption').textContent = L('按住時間愈長、吐氣比吸氣慢，就能啟動副交感黃金比例', 'Exhale slightly longer than you inhale for parasympathetic calm');
                    state.touchStartMs = 0;
                } else {
                    roundsPill.style.display = 'inline-flex'; actionRow.style.display = 'flex';
                    container.querySelector('#br-phase-title').textContent = L('準備好了嗎', 'Ready to Breathe');
                    container.querySelector('#br-phase-timer').textContent = '';
                    container.querySelector('#br-caption').textContent = getProto().desc;
                }
            };
        });

        container.querySelectorAll('#br-rounds-pill [data-rounds]').forEach(btn => {
            btn.onclick = () => {
                const parsed = parseInt(btn.dataset.rounds, 10);
                if (!Number.isFinite(parsed) || parsed < 1) return;
                state.targetRounds = parsed;
                container.querySelectorAll('#br-rounds-pill [data-rounds]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });

        container.querySelectorAll('.br-pre-dot').forEach(dot => {
            dot.onclick = (e) => {
                e.stopPropagation();
                state.preTension = Number(dot.dataset.pre);
                container.querySelectorAll('.br-pre-dot').forEach(d => d.classList.toggle('selected', d === dot));
            };
        });

        container.querySelector('#br-start-btn').onclick = (e) => {
            e.stopPropagation(); window.resumeAudioContext?.();
            if (state.running) {
                stopSession();
                container.querySelector('#br-phase-title').textContent = L('已暫停', 'Paused');
                container.querySelector('#br-phase-timer').textContent = '';
            } else {
                sessionTensionLogged = false;
                lastRatioBadgeKey = '';
                state.running = true;
                if (state.completedRounds >= state.targetRounds) {
                    state.completedRounds = 0;
                    state.phaseIdx = 0;
                }
                state.phaseStartMs = performance.now(); lastAutoPhaseKey = '';
                e.currentTarget.textContent = L('暫停練習', 'Pause');
                e.currentTarget.classList.add('secondary');
            }
        };

        const stage = container.querySelector('#br-stage');
        stage.addEventListener('pointermove', (e) => {
            const r = stage.getBoundingClientRect();
            pointerPos.active = true; pointerPos.x = e.clientX - r.left; pointerPos.y = e.clientY - r.top;
        });
        stage.addEventListener('pointerleave', () => { pointerPos.active = false; });
        stage.addEventListener('pointerdown', (e) => {
            if (state.mode !== 'touch' || e.target.closest('button')) return;
            e.preventDefault(); window.resumeAudioContext?.();
            try { stage.setPointerCapture(e.pointerId); } catch (err) {}
            if (state.touchStartMs > 0) {
                state.lastExhaleSec = (performance.now() - state.touchStartMs) / 1000;
                if (state.lastInhaleSec > 0.6 && state.lastExhaleSec > 0.6) {
                    const ratio = state.lastExhaleSec / state.lastInhaleSec;
                    const badge = container.querySelector('#br-ratio-badge');
                    if (badge) {
                        const isGolden = ratio >= 1.25;
                        badge.className = `br-ratio-badge ${isGolden ? 'golden' : ''}`;
                        badge.innerHTML = `${ico('sparkles', 11)} <span>${L(`吸 ${state.lastInhaleSec.toFixed(1)}s : 吐 ${state.lastExhaleSec.toFixed(1)}s（1:${ratio.toFixed(1)}${isGolden ? ' 副交感優勢' : ''}）`, `In ${state.lastInhaleSec.toFixed(1)}s : Out ${state.lastExhaleSec.toFixed(1)}s (1:${ratio.toFixed(1)}${isGolden ? ' Optimal' : ''})`)}</span>`;
                    }
                    state.stats.totalBreaths++; SafeStorage.setJSON(STATS_KEY, state.stats);
                    const sc = container.querySelector('#br-stats-chip');
                    if (sc) sc.textContent = L(`已練 ${state.stats.totalBreaths} 口`, `${state.stats.totalBreaths} breaths`);
                }
            }
            state.touchHolding = true; state.touchStartMs = performance.now();
            playBowlChime(432); speakGuide('吸氣', 'Inhale', { cueKey: 'inhale' }); window.triggerHaptic?.(14);
        });

        const releaseTouch = (e) => {
            if (state.mode !== 'touch' || !state.touchHolding) return;
            if (e && e.pointerId !== undefined) window.SafeUI?.safeReleasePointer(stage, e.pointerId);
            state.touchHolding = false;
            state.lastInhaleSec = (performance.now() - state.touchStartMs) / 1000;
            state.touchStartMs = performance.now();
            playBowlChime(324); speakGuide('慢慢吐氣', 'Exhale slowly', { cueKey: 'exhale' });
        };
        stage.addEventListener('pointerup', releaseTouch);
        stage.addEventListener('pointercancel', releaseTouch);

        container.querySelectorAll('.br-preset-btn').forEach(btn => {
            btn.onclick = () => { window.resumeAudioContext?.(); applyPreset(btn.dataset.preset); playBowlChime(432); };
        });
        container.querySelector('#br-bowl-tap').onclick = () => {
            window.resumeAudioContext?.(); playBowlChime(432);
            breathShockwaves.push({ r: 16, life: 1, col: '#D4A373' });
            window.SafeFX?.ripple(container.querySelector('#br-svg-wrap'), '#D4A373', 95);
            window.triggerHaptic?.(10);
        };

        const clearPresetActive = () => container.querySelectorAll('.br-preset-btn').forEach(b => b.classList.remove('active'));
        container.querySelector('#br-mix-tide').oninput = (e) => { state.mixTide = parseFloat(e.target.value); clearPresetActive(); };
        container.querySelector('#br-mix-rain').oninput = (e) => { state.mixRain = parseFloat(e.target.value); clearPresetActive(); };
        container.querySelector('#br-mix-bowl').oninput = (e) => { state.mixBowl = parseFloat(e.target.value); clearPresetActive(); };
        container.querySelector('#br-mix-fire').oninput = (e) => { state.mixFire = parseFloat(e.target.value); clearPresetActive(); };
        container.querySelector('#br-mix-night').oninput = (e) => { state.mixNight = parseFloat(e.target.value); clearPresetActive(); };

        const tCard = container.querySelector('#br-tension-card');
        tCard.querySelectorAll('.br-t-dot').forEach(dot => {
            dot.onclick = () => {
                tCard.querySelectorAll('.br-t-dot').forEach(d => d.classList.toggle('selected', d === dot));
                const post = Number(dot.dataset.t);
                let msg = '';
                if (state.preTension && post < state.preTension) msg = L(`緊繃度從 ${state.preTension} 降到 ${post}（下降了 ${state.preTension - post} 階），身體確實收到你的溫柔安撫。`, `Tension softened from ${state.preTension} down to ${post}—your nervous system felt that care.`);
                else if (post <= 2) msg = L('身體真的慢下來了，謝謝你送給自己這份安穩。', 'Your body slowed right down—thank you for giving yourself this calm.');
                else if (post === 3) msg = L('已經穩定不少了，想的話可以再陪自己多呼吸兩輪。', 'Noticeably steadier—stay for a couple more slow breaths anytime.');
                else msg = L('緊繃需要一點時間退潮，願意停下來深呼吸就已經很不容易了。', 'Tension takes a little time to ebb—pausing to breathe already takes real courage.');
                tCard.querySelector('#br-t-result').textContent = msg;
                if (!sessionTensionLogged) {
                    sessionTensionLogged = true;
                    window.SafeSanctuary?.recordActivity({
                        featureId: 'breathing',
                        labelZh: '呼吸練習前後測',
                        labelEn: 'Breathing Relief Check',
                        pre: state.preTension || null,
                        post,
                        dewdrops: 2
                    });
                }
            };
        });
        container.querySelector('#br-t-close').onclick = () => {
            tCard.classList.remove('open');
            state.preTension = null;
            container.querySelectorAll('.br-pre-dot').forEach(d => d.classList.remove('selected'));
        };

        window.currentFeatureBack = () => {
            if (tCard.classList.contains('open')) { tCard.classList.remove('open'); return true; }
            return false;
        };
        window.currentFeatureCleanup = () => {
            isMounted = false;
            if (mainRaf) cancelAnimationFrame(mainRaf);
            if (activeRecTimer) { clearTimeout(activeRecTimer); activeRecTimer = null; }
            if (activeRecorder && activeRecorder.state === 'recording') { try { activeRecorder.stop(); } catch (e) {} }
            if (activeRecStream) { try { activeRecStream.getTracks().forEach((t) => t.stop()); } catch (e) {} activeRecStream = null; }
            stopSession();
            stopAudioGraph();
            cancelVoice();
        };
    };

    buildHTML();
    refreshVoiceClipsMeta();
    startMasterLoop();
    bindEvents();
};
