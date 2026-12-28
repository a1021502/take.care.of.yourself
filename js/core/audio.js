/*
 * Safe Space - Global Audio System
 * Shared Web Audio API context and procedural sound utilities.
 */

let audioCtx = null;
let bgmMasterGain = null;
let bgmVoiceDuckGain = null;
let bgmTimeout = null;
let bgmStarted = false;
let bgmDucked = false;
let activeVoiceAudioEl = null;
let voiceUnduckTimer = null;
let lastFreq = 220;
let sharedNoiseBuffer = null;
let ambienceLoopSrc = null;
let ambienceLoopGain = null;
let ambienceStopTimer = null;
let currentAmbienceTrack = (typeof SafeStorage !== 'undefined' ? SafeStorage.getText('safeSpaceAmbienceTrack', 'piano') : 'piano') || 'piano';
const scaleFreqs = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00];

function resumeAudioContext() {
    const AudioCtxCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtxCtor) return null;
    if (!audioCtx) {
        try {
            audioCtx = new AudioCtxCtor();
        } catch (error) {
            return null;
        }
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

function getSafeAudioContext() {
    return resumeAudioContext();
}

function canPlaySfx() {
    if (!(window.AudioContext || window.webkitAudioContext)) return false;
    if (typeof isSfxOn !== 'undefined') return Boolean(isSfxOn);
    const saved = typeof SafeStorage !== 'undefined' ? SafeStorage.getText('safeSpaceSfxOn', '') : '';
    return saved === '' ? true : saved === 'true';
}

function triggerHaptic(pattern) {
    if (window.SafeNative && typeof window.SafeNative.haptic === 'function') {
        try { if (window.SafeNative.haptic(pattern)) return; } catch (e) {}
    }
    if (navigator.vibrate) {
        try { navigator.vibrate(pattern); } catch (e) {}
    }
}

function getSharedNoiseBuffer(durationSec = 2.0) {
    const ctx = getSafeAudioContext();
    if (!ctx) return null;
    if (!sharedNoiseBuffer || sharedNoiseBuffer.sampleRate !== ctx.sampleRate || sharedNoiseBuffer.length < ctx.sampleRate * durationSec) {
        const bufferSize = Math.ceil(ctx.sampleRate * Math.max(2.0, durationSec));
        sharedNoiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = sharedNoiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    }
    return sharedNoiseBuffer;
}

function playExhaleSound() {
    if (!canPlaySfx()) return;
    const ctx = resumeAudioContext();
    if (!ctx) return;
    const duration = 4.0;
    const buffer = getSharedNoiseBuffer(duration);
    if (!buffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(100, ctx.currentTime + duration);
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.5);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    noise.connect(filter); filter.connect(gainNode); gainNode.connect(ctx.destination);
    noise.start(); noise.stop(ctx.currentTime + duration);
}

function getBgmBus(ctx) {
    if (!ctx) return null;
    if (!bgmVoiceDuckGain || bgmVoiceDuckGain.context !== ctx) {
        bgmVoiceDuckGain = ctx.createGain();
        bgmVoiceDuckGain.gain.setValueAtTime(1, ctx.currentTime);
        bgmVoiceDuckGain.connect(ctx.destination);
    }
    if (!bgmMasterGain || bgmMasterGain.context !== ctx) {
        bgmMasterGain = ctx.createGain();
        bgmMasterGain.gain.setValueAtTime(1, ctx.currentTime);
        bgmMasterGain.connect(bgmVoiceDuckGain);
    }
    return bgmMasterGain;
}

function duckBgmForVoice(level = 0.35, durSec = 0.18) {
    if (voiceUnduckTimer) { clearTimeout(voiceUnduckTimer); voiceUnduckTimer = null; }
    if (!audioCtx || !bgmVoiceDuckGain) return;
    try {
        const now = audioCtx.currentTime;
        const clamped = Math.max(0.1, Math.min(1, Number(level) || 0.35));
        bgmVoiceDuckGain.gain.cancelScheduledValues(now);
        bgmVoiceDuckGain.gain.setValueAtTime(bgmVoiceDuckGain.gain.value, now);
        bgmVoiceDuckGain.gain.linearRampToValueAtTime(clamped, now + durSec);
    } catch (e) {}
}

function unduckBgmForVoice(durSec = 0.35, delayMs = 0) {
    if (voiceUnduckTimer) { clearTimeout(voiceUnduckTimer); voiceUnduckTimer = null; }
    const restore = () => {
        voiceUnduckTimer = null;
        if (!audioCtx || !bgmVoiceDuckGain) return;
        try {
            const now = audioCtx.currentTime;
            bgmVoiceDuckGain.gain.cancelScheduledValues(now);
            bgmVoiceDuckGain.gain.setValueAtTime(bgmVoiceDuckGain.gain.value, now);
            bgmVoiceDuckGain.gain.linearRampToValueAtTime(1, now + durSec);
        } catch (e) {}
    };
    if (delayMs > 0) voiceUnduckTimer = setTimeout(restore, delayMs);
    else restore();
}

let voiceClipSeq = 0;
let lastMediaSessionKey = '';

function stopVoiceClip() {
    voiceClipSeq++;
    if (activeVoiceAudioEl) {
        try {
            activeVoiceAudioEl.onended = null;
            activeVoiceAudioEl.onerror = null;
            activeVoiceAudioEl.pause();
            activeVoiceAudioEl.currentTime = 0;
        } catch (e) {}
        activeVoiceAudioEl = null;
    }
    unduckBgmForVoice(0.28);
}

async function playVoiceClip(clipKey, lang = 'zh-TW', { volume = 0.9, rate = 1.0, onEnd = null } = {}) {
    if (!clipKey || typeof Audio === 'undefined') return false;
    const mySeq = ++voiceClipSeq;
    const safeLang = lang === 'en' ? 'en' : 'zh-TW';
    const cleanKey = String(clipKey).replace(/[^a-zA-Z0-9_-]/g, '');
    const dbKey = `voice_clip_${safeLang}_${cleanKey}`;
    let srcUrl = null;
    // Layer 1: User-recorded or user-imported private voice clip in SafeMediaDB
    if (window.SafeMediaDB && typeof window.SafeMediaDB.get === 'function') {
        try {
            const stored = await window.SafeMediaDB.get(dbKey);
            if (typeof stored === 'string' && /^data:(?:audio\/|video\/mp4;)/i.test(stored)) srcUrl = stored;
        } catch (e) {}
    }
    if (mySeq !== voiceClipSeq) return false;
    // Layer 2: Pre-bundled Studio Voice Pack manifest (./js/data/voice-pack-manifest.json)
    if (!srcUrl && window.SafeData && typeof window.SafeData.get === 'function') {
        const manifest = window.SafeData.get('voice_pack');
        const relFile = manifest && manifest.clips && manifest.clips[safeLang] && manifest.clips[safeLang][cleanKey];
        if (typeof relFile === 'string' && relFile.trim()) {
            const base = String(manifest.baseUrl || './assets/audio/voice').replace(/\/+$/, '');
            const candidate = /^https:\/\//i.test(relFile) ? relFile : `${base}/${safeLang}/${relFile.replace(/^\/+/, '')}`;
            if (candidate.startsWith('./assets/audio/') || candidate.startsWith('https://')) {
                srcUrl = candidate;
            }
        }
    }
    if (!srcUrl || mySeq !== voiceClipSeq) return false;
    if (activeVoiceAudioEl) {
        try {
            activeVoiceAudioEl.onended = null;
            activeVoiceAudioEl.onerror = null;
            activeVoiceAudioEl.pause();
            activeVoiceAudioEl.currentTime = 0;
        } catch (e) {}
        activeVoiceAudioEl = null;
    }
    let el = null;
    try {
        el = new Audio(srcUrl);
        el.volume = Math.max(0.1, Math.min(1, Number(volume) || 0.9));
        el.playbackRate = Math.max(0.65, Math.min(1.4, Number(rate) || 1.0));
        activeVoiceAudioEl = el;
        duckBgmForVoice(0.35, 0.16);
        el.onended = () => {
            if (activeVoiceAudioEl === el) {
                activeVoiceAudioEl = null;
                unduckBgmForVoice(0.35, 80);
            }
            if (typeof onEnd === 'function') onEnd();
        };
        el.onerror = () => {
            if (activeVoiceAudioEl === el) {
                activeVoiceAudioEl = null;
                unduckBgmForVoice(0.28);
            }
        };
        await el.play();
        return true;
    } catch (e) {
        if (activeVoiceAudioEl === el) {
            activeVoiceAudioEl = null;
            unduckBgmForVoice(0.28);
        }
        return false;
    }
}

function fadeBgmMaster(targetLevel, durSec = 0.25) {
    if (!audioCtx || !bgmMasterGain) return;
    try {
        const now = audioCtx.currentTime;
        bgmMasterGain.gain.cancelScheduledValues(now);
        bgmMasterGain.gain.setValueAtTime(bgmMasterGain.gain.value, now);
        bgmMasterGain.gain.linearRampToValueAtTime(targetLevel, now + durSec);
    } catch (e) {}
}

function syncMediaSession(playing) {
    try {
        if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
        const isEn = window.SafeI18n && window.SafeI18n.isEn();
        const key = `${playing ? 1 : 0}:${currentAmbienceTrack}:${isEn ? 'en' : 'zh'}`;
        if (key === lastMediaSessionKey) return;
        lastMediaSessionKey = key;
        const trackLabels = {
            piano: isEn ? 'Warm Sanctuary Notes' : '柔光五聲音階',
            rain: isEn ? 'Greenhouse Glass Rain' : '溫室玻璃細雨',
            hearth: isEn ? 'Cozy Hearth & Soft Tide' : '暖爐微光與輕潮'
        };
        if (typeof MediaMetadata !== 'undefined') {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: trackLabels[currentAmbienceTrack] || trackLabels.piano,
                artist: isEn ? 'Safe Space Sanctuary' : '平安空間 Safe Space',
                album: isEn ? 'Gentle Self-Care Audio' : '療癒環境音景'
            });
        }
        navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
        navigator.mediaSession.setActionHandler('pause', () => {
            if (typeof isMusicOn !== 'undefined' && isMusicOn && typeof stopBgmImmediately === 'function') {
                isMusicOn = false;
                if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON('safeSpaceMusicOn', false);
                stopBgmImmediately();
                const mt = document.getElementById('setting-music-toggle');
                if (mt && typeof updateToggleUI === 'function') updateToggleUI(mt, false);
            }
        });
        navigator.mediaSession.setActionHandler('play', () => {
            if (typeof isMusicOn !== 'undefined' && !isMusicOn) {
                isMusicOn = true;
                if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON('safeSpaceMusicOn', true);
                resumeAudioContext();
                playNextNote();
                const mt = document.getElementById('setting-music-toggle');
                if (mt && typeof updateToggleUI === 'function') updateToggleUI(mt, true);
            }
        });
    } catch (e) {}
}

function stopAmbienceTexture() {
    if (ambienceLoopSrc) {
        try { ambienceLoopSrc.stop(); } catch (e) {}
        try { ambienceLoopSrc.disconnect(); } catch (e) {}
        ambienceLoopSrc = null;
    }
    if (ambienceLoopGain) {
        try { ambienceLoopGain.disconnect(); } catch (e) {}
        ambienceLoopGain = null;
    }
}

function ensureAmbienceTexture(ctx, bus) {
    if (ambienceStopTimer) { clearTimeout(ambienceStopTimer); ambienceStopTimer = null; }
    if (currentAmbienceTrack === 'piano') {
        stopAmbienceTexture();
        return;
    }
    if (ambienceLoopSrc) return;
    const buf = getSharedNoiseBuffer(3.0);
    if (!buf || !ctx || !bus) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = currentAmbienceTrack === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value = currentAmbienceTrack === 'rain' ? 1150 : 280;
    if (filter.Q) filter.Q.value = currentAmbienceTrack === 'rain' ? 0.8 : 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(currentAmbienceTrack === 'rain' ? 0.045 : 0.065, ctx.currentTime + 1.2);
    src.connect(filter); filter.connect(g); g.connect(bus);
    src.start();
    ambienceLoopSrc = src;
    ambienceLoopGain = g;
}

function setAmbienceTrack(track) {
    const valid = ['piano', 'rain', 'hearth'].includes(track) ? track : 'piano';
    currentAmbienceTrack = valid;
    if (typeof SafeStorage !== 'undefined') SafeStorage.setText('safeSpaceAmbienceTrack', valid);
    stopAmbienceTexture();
    if (typeof isMusicOn !== 'undefined' && isMusicOn && !document.hidden && !bgmDucked) {
        if (bgmTimeout) { clearTimeout(bgmTimeout); bgmTimeout = null; }
        playNextNote();
    }
}

function getAmbienceTrack() { return currentAmbienceTrack; }

function stopBgmImmediately() {
    if (bgmTimeout) {
        clearTimeout(bgmTimeout);
        bgmTimeout = null;
    }
    fadeBgmMaster(0, 0.22);
    if (ambienceStopTimer) clearTimeout(ambienceStopTimer);
    ambienceStopTimer = setTimeout(() => {
        ambienceStopTimer = null;
        if (!bgmTimeout) stopAmbienceTexture();
    }, 240);
    syncMediaSession(false);
}

function setBgmDucked(ducked) {
    bgmDucked = Boolean(ducked);
    if (bgmDucked) {
        stopBgmImmediately();
    } else if (bgmStarted && typeof isMusicOn !== 'undefined' && isMusicOn && !document.hidden && !bgmTimeout) {
        fadeBgmMaster(1, 0.4);
        bgmTimeout = setTimeout(playNextNote, 1200);
    }
}

function playNextNote() {
    if (!isMusicOn || document.hidden || bgmDucked) {
        bgmTimeout = null;
        return;
    }
    bgmStarted = true;
    if (bgmTimeout) {
        clearTimeout(bgmTimeout);
        bgmTimeout = null;
    }
    const ctx = resumeAudioContext();
    if (!ctx) return;

    // 選擇音高邏輯
    let possibleIndices = [];
    const currentIdx = scaleFreqs.indexOf(lastFreq);
    [-2, -1, 1, 2].forEach(step => {
        const idx = currentIdx + step;
        if (idx >= 0 && idx < scaleFreqs.length) possibleIndices.push(idx);
    });
    if (possibleIndices.length === 0) possibleIndices = [3, 4, 5, 6];
    const nextIdx = possibleIndices[Math.floor(Math.random() * possibleIndices.length)];
    const freq = scaleFreqs[nextIdx];
    lastFreq = freq;

    // 產生聲音
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    const now = ctx.currentTime;
    const duration = 10.0;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 1.0);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    const bus = getBgmBus(ctx);
    if (!bus) return;
    fadeBgmMaster(1, 0.25);
    ensureAmbienceTexture(ctx, bus);
    syncMediaSession(true);
    if (currentAmbienceTrack === 'piano') {
        osc.connect(filter); filter.connect(gain); gain.connect(bus);
        osc.start(); osc.stop(now + duration);
    } else {
        // Gentle sporadic harmonic droplets over rain / hearth ambience
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 1.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(filter); filter.connect(gain); gain.connect(bus);
        osc.start(); osc.stop(now + duration);
    }

    // 預約下一個音
    const nextTime = (currentAmbienceTrack === 'piano' ? 2000 : 4200) + Math.random() * 1800;
    bgmTimeout = setTimeout(playNextNote, nextTime);
}

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (bgmTimeout) {
            clearTimeout(bgmTimeout);
            bgmTimeout = null;
        }
        fadeBgmMaster(0, 0.15);
        stopAmbienceTexture();
        syncMediaSession(false);
    } else if (bgmStarted && !bgmDucked && typeof isMusicOn !== 'undefined' && isMusicOn && !bgmTimeout) {
        fadeBgmMaster(1, 0.35);
        bgmTimeout = setTimeout(playNextNote, 900);
    }
});

const SafeAudio = Object.freeze({
    tone({ freq = 440, endFreq = null, type = 'sine', dur = 0.25, vol = 0.1, delay = 0, attack = 0.01, pan = 0 } = {}) {
        if (!canPlaySfx()) return false;
        const ctx = getSafeAudioContext();
        if (!ctx) return false;
        const start = ctx.currentTime + Math.max(0, delay);
        const duration = Math.max(0.02, dur);
        const peak = Math.max(0.001, vol);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freq), start);
        if (typeof endFreq === 'number' && endFreq > 0) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
        }
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + Math.min(attack, duration * 0.45));
        gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);
        osc.connect(gain);
        if (pan && typeof ctx.createStereoPanner === 'function') {
            const panner = ctx.createStereoPanner();
            panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), start);
            gain.connect(panner);
            panner.connect(ctx.destination);
        } else {
            gain.connect(ctx.destination);
        }
        osc.start(start);
        osc.stop(start + duration + 0.03);
        return true;
    },

    noise({ dur = 0.25, vol = 0.1, delay = 0, filterType = 'bandpass', freq = 1200, endFreq = null, q = 1.2, attack = 0.02 } = {}) {
        if (!canPlaySfx()) return false;
        const ctx = getSafeAudioContext();
        const buffer = getSharedNoiseBuffer(Math.max(0.5, dur + 0.15));
        if (!ctx || !buffer) return false;
        const start = ctx.currentTime + Math.max(0, delay);
        const duration = Math.max(0.03, dur);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(Math.max(40, freq), start);
        if (typeof endFreq === 'number' && endFreq > 0) {
            filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
        }
        if (filter.Q) filter.Q.value = q;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(Math.max(0.001, vol), start + Math.min(attack, duration * 0.4));
        gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(start);
        src.stop(start + duration + 0.03);
        return true;
    },

    chord(freqs = [], opts = {}) {
        const stagger = typeof opts.stagger === 'number' ? opts.stagger : 0.065;
        const baseDelay = opts.delay || 0;
        freqs.forEach((f, idx) => {
            this.tone({ ...opts, freq: f, delay: baseDelay + idx * stagger });
        });
    },

    duckBgm(level = 0.35, durSec = 0.18) {
        duckBgmForVoice(level, durSec);
    },

    unduckBgm(durSec = 0.35, delayMs = 0) {
        unduckBgmForVoice(durSec, delayMs);
    },

    playVoiceClip(clipKey, lang = 'zh-TW', opts = {}) {
        return playVoiceClip(clipKey, lang, opts);
    },

    stopVoiceClip() {
        stopVoiceClip();
    }
});

window.SafeAudio = SafeAudio;
window.getSafeAudioContext = getSafeAudioContext;
window.canPlaySfx = canPlaySfx;
window.triggerHaptic = triggerHaptic;
window.getSharedNoiseBuffer = getSharedNoiseBuffer;
window.setBgmDucked = setBgmDucked;
window.stopBgmImmediately = stopBgmImmediately;
window.setAmbienceTrack = setAmbienceTrack;
window.getAmbienceTrack = getAmbienceTrack;
