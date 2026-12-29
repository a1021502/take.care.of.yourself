/*
 * Safe Space - Dough Spirit (Pet) System
 */

let petMoveInterval;
let isDragging = false;
let speechTimeout;
let lastInteractionTime = 0;
let lastReturnGreetTime = 0;

const returnWelcomeMessages = [
    ['歡迎回來～我一直在這裡等你 <span class="kaomoji">( ˘ ³˘)♥</span>', 'Welcome back~ I was right here waiting <span class="kaomoji">( ˘ ³˘)♥</span>'],
    ['你回來囉！剛剛辛苦了 <span class="kaomoji">( ´ ▽ ` )ﾉ</span>', 'You are back! You did well out there <span class="kaomoji">( ´ ▽ ` )ﾉ</span>'],
    ['嘿咻～回來平安空間休息一下吧 <span class="kaomoji">(´• ω •`)</span>', 'Hey there~ come rest in Safe Space <span class="kaomoji">(´• ω •`)</span>'],
    ['看到你回來真好 <span class="kaomoji">(❁´◡`❁)</span>', 'So glad to see you back <span class="kaomoji">(❁´◡`❁)</span>'],
    ['慢慢來，我在這裡陪你喔 <span class="kaomoji">(つ´ω`)つ</span>', 'Take it slow, I am here with you <span class="kaomoji">(つ´ω`)つ</span>']
];

const comfortMessages = [
    ['記得喝水喔 <span class="kaomoji">( ˘ ³˘)♥</span>', 'Remember to sip some water <span class="kaomoji">( ˘ ³˘)♥</span>'],
    ['深呼吸～ <span class="kaomoji">( ´ ▽ ` )ﾉ</span>', 'Take a gentle breath~ <span class="kaomoji">( ´ ▽ ` )ﾉ</span>'],
    ['我在這裡陪你 <span class="kaomoji">(´• ω •`)</span>', 'I am right here with you <span class="kaomoji">(´• ω •`)</span>'],
    ['你做得很好 <span class="kaomoji">(๑•̀ㅂ•́)و✧</span>', 'You are doing great <span class="kaomoji">(๑•̀ㅂ•́)و✧</span>'],
    ['休息一下吧 <span class="kaomoji">_(:3 」∠ )_</span>', 'Take a soft little rest <span class="kaomoji">_(:3 」∠ )_</span>'],
    ['慢慢來 <span class="kaomoji">(・∀・)</span>', 'No rush, go slowly <span class="kaomoji">(・∀・)</span>'],
    ['放輕鬆～ <span class="kaomoji">(￣▽￣)~*</span>', 'Let your shoulders drop~ <span class="kaomoji">(￣▽￣)~*</span>'],
    ['感受當下 <span class="kaomoji">(❁´◡`❁)</span>', 'Notice this gentle moment <span class="kaomoji">(❁´◡`❁)</span>'],
    ['抱抱 <span class="kaomoji">(つ´ω`)つ</span>', 'Sending a soft hug <span class="kaomoji">(つ´ω`)つ</span>']
];

function clampPetToViewport() {
    if (!petEl) return;
    const rawX = parseFloat(petEl.style.left);
    const rawY = parseFloat(petEl.style.top);
    if (Number.isNaN(rawX) || Number.isNaN(rawY)) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const petW = petEl.offsetWidth || (vw <= 360 ? 56 : 80);
    const bottomReserve = vh <= 520 ? 78 : 104;
    const topMin = vh <= 520 ? 52 : 76;
    const clampedX = Math.min(Math.max(12, vw - petW - 12), Math.max(12, rawX));
    const clampedY = Math.min(Math.max(topMin, vh - bottomReserve), Math.max(topMin, rawY));
    petEl.style.left = Math.round(clampedX) + 'px';
    petEl.style.top = Math.round(clampedY) + 'px';
}

function updatePetAriaLabel() {
    if (!petEl) return;
    const isEn = window.SafeI18n && window.SafeI18n.isEn();
    petEl.setAttribute('aria-label', isEn
        ? 'Dough Spirit: Tap or press Enter for a gentle comfort note'
        : '麵糰精靈：點擊或按 Enter 獲得安撫小語');
    const petSpeech = document.getElementById('pet-speech');
    if (petSpeech && petSpeech.classList.contains('show')) {
        petSpeech.innerHTML = isEn ? 'I am right here~ <span class="kaomoji">(❁´◡`❁)</span>' : '我在這裡陪你～ <span class="kaomoji">(❁´◡`❁)</span>';
    }
}

function initPetSystem() {
    const savedX = SafeStorage.getText('petX', '');
    const savedY = SafeStorage.getText('petY', '');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const petW = vw <= 360 ? 56 : 80;

    if (savedX && savedY) {
        const clampedX = Math.min(vw - petW - 10, Math.max(10, parseFloat(savedX)));
        const clampedY = Math.min(vh - 100, Math.max(14, parseFloat(savedY)));
        petEl.style.left = Math.round(clampedX) + 'px';
        petEl.style.top = Math.round(clampedY) + 'px';
    } else {
        petEl.style.left = Math.round(vw - petW - (vw < 500 ? 10 : 18)) + 'px';
        petEl.style.top = (vw < 500 ? 14 : 88) + 'px';
    }

    petEl.setAttribute('role', 'button');
    petEl.setAttribute('tabindex', '0');
    updatePetAriaLabel();
    petEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            resumeAudioContext();
            triggerInteraction();
        }
    });

    window.addEventListener('resize', clampPetToViewport);
    window.addEventListener('orientationchange', () => setTimeout(clampPetToViewport, 140));
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            setTimeout(() => greetPetOnReturn(), 220);
        }
    });
    window.addEventListener('pageshow', (e) => {
        if (e.persisted) setTimeout(() => greetPetOnReturn(), 220);
    });
    setupPetInteraction();
    updatePetVisibility(true);
}

function greetPetOnReturn(opts = {}) {
    if (!petEl || !isPetActive || isDragging || document.hidden) return;
    const calmOn = Boolean(document.body && document.body.classList.contains('calm-mode'));
    if (calmOn) return;
    const splashEl = document.getElementById('splash-screen');
    if (splashEl && splashEl.style.display !== 'none' && getComputedStyle(splashEl).display !== 'none') return;
    const activeModal = document.getElementById('active-feature-container');
    if (activeModal && activeModal.style.display === 'flex') return;
    const settingsEl = document.getElementById('settings-modal');
    if (settingsEl && settingsEl.classList.contains('show')) return;
    if (document.getElementById('safe-lock-overlay') || document.getElementById('safe-onboard-backdrop')) return;

    const now = Date.now();
    if (!opts.force && now - lastReturnGreetTime < 6000) return;
    lastReturnGreetTime = now;

    clampPetToViewport();
    const body = petEl.querySelector('.pet-svg-body');
    if (body) {
        body.classList.remove('pet-shake');
        void petEl.offsetWidth;
        body.classList.add('pet-shake');
    }
    const pair = returnWelcomeMessages[Math.floor(Math.random() * returnWelcomeMessages.length)];
    const msg = (window.SafeI18n && window.SafeI18n.isEn()) ? pair[1] : pair[0];
    showSpeech(msg, 3600);
}
window.greetPetOnReturn = greetPetOnReturn;

function updatePetVisibility(silent = false) {
    const calmOn = Boolean(typeof document !== 'undefined' && document.body && document.body.classList.contains('calm-mode'));
    if (isPetActive && !calmOn) {
        petEl.style.display = 'block';
        startPetBehavior();
        if (!silent) showSpeech(window.SafeI18n && window.SafeI18n.isEn() ? 'I am back!' : '我回來了！', 2000);
    } else {
        petEl.style.display = 'none';
        stopPetBehavior();
    }
}

function startPetBehavior() {
    clearInterval(petMoveInterval);
    petMoveInterval = setInterval(() => {
        if (isDragging || document.hidden) return;
        const activeModal = document.getElementById('active-feature-container');
        if (activeModal && activeModal.style.display === 'flex') return;
        movePetRandomly();
    }, 12000);
}

function stopPetBehavior() {
    clearInterval(petMoveInterval);
}

function movePetRandomly() {
    petEl.classList.add('auto-moving');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Stay gently along side margins so the mascot never drifts over center feature cards
    const sideGutter = Math.max(12, (vw - 660) / 2 - 90);
    let targetX;
    if (vw >= 780) {
        const onRight = Math.random() > 0.35;
        targetX = onRight
            ? vw - 94 - Math.random() * Math.min(60, sideGutter)
            : 14 + Math.random() * Math.min(60, sideGutter);
    } else {
        // Mobile: stay tucked near top-right or right edge away from main buttons
        targetX = vw - 86;
    }
    const targetY = 88 + Math.random() * Math.max(40, vh - 210);

    petEl.style.left = Math.round(targetX) + 'px';
    petEl.style.top = Math.round(targetY) + 'px';
}

function setupPetInteraction() {
    let startX, startY, prevX, prevY, initialLeft, initialTop, maxDisp = 0;

    const attachDragListeners = () => {
        window.addEventListener('mousemove', doDrag);
        window.addEventListener('mouseup', endDrag);
        window.addEventListener('touchmove', doDrag, { passive: false });
        window.addEventListener('touchend', endDrag);
        window.addEventListener('touchcancel', endDrag);
    };
    const detachDragListeners = () => {
        window.removeEventListener('mousemove', doDrag);
        window.removeEventListener('mouseup', endDrag);
        window.removeEventListener('touchmove', doDrag);
        window.removeEventListener('touchend', endDrag);
        window.removeEventListener('touchcancel', endDrag);
    };

    const startDrag = (e) => {
        if(!isPetActive) return;
        isDragging = true;
        petEl.classList.remove('auto-moving');
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        startX = clientX; startY = clientY;
        prevX = clientX; prevY = clientY;
        initialLeft = petEl.offsetLeft; initialTop = petEl.offsetTop;
        maxDisp = 0;
        attachDragListeners();
        resumeAudioContext();
    };

    const doDrag = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const dx = clientX - startX;
        const dy = clientY - startY;
        const disp = Math.hypot(dx, dy);
        if (disp > maxDisp) maxDisp = disp;
        prevX = clientX; prevY = clientY;
        petEl.style.left = (initialLeft + dx) + 'px';
        petEl.style.top = (initialTop + dy) + 'px';
    };

    const endDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        detachDragListeners();
        clampPetToViewport();
        if (maxDisp >= 10) {
            SafeStorage.setText('petX', parseInt(petEl.style.left, 10) || 12);
            SafeStorage.setText('petY', parseInt(petEl.style.top, 10) || 88);
        } else {
            const now = Date.now();
            if (now - lastInteractionTime > 300) {
                triggerInteraction();
                lastInteractionTime = now;
            }
        }
    };
    petEl.addEventListener('mousedown', startDrag);
    petEl.addEventListener('touchstart', startDrag, { passive: true });
}

function playPetChime() {
    if (!window.canPlaySfx || !window.canPlaySfx()) return;
    if (window.SafeAudio && typeof window.SafeAudio.chord === 'function') {
        window.SafeAudio.chord([523.25, 659.25], { type: 'sine', dur: 0.14, vol: 0.055, stagger: 0.045 });
        return;
    }
    const ctx = window.getSafeAudioContext?.();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        g.gain.setValueAtTime(0.055, now + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.14);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.045); osc.stop(now + i * 0.045 + 0.15);
    });
}

function triggerInteraction() {
    window.triggerHaptic?.(20);
    if (isSfxOn) playPetChime();
    const body = petEl.querySelector('.pet-svg-body');
    body.classList.remove('pet-shake');
    void petEl.offsetWidth;
    body.classList.add('pet-shake');
    window.SafeFX?.burst(petEl, {
        count: 10,
        shape: ['star', 'petal'],
        colors: ['#F4DC9A', '#7A9F6E', '#F4C4B8', '#D4A373'],
        speed: 3.2,
        ringRadius: 42
    });
    const pair = comfortMessages[Math.floor(Math.random() * comfortMessages.length)];
    const msg = Array.isArray(pair) ? (window.SafeI18n && window.SafeI18n.isEn() ? pair[1] : pair[0]) : pair;
    showSpeech(msg, 3500);
}

function alignSpeechBubble(petSpeech) {
    if (!petSpeech || !petEl) return;
    const vw = window.innerWidth || 360;
    const petRect = petEl.getBoundingClientRect();
    const petCenterX = petRect.left + petRect.width / 2;
    const maxBubbleW = Math.min(240, vw - 24);
    petSpeech.style.maxWidth = `${maxBubbleW}px`;
    const estW = Math.min(maxBubbleW, Math.max(120, petSpeech.scrollWidth || 180));
    // Compute clamped left in viewport coords, then convert to pet-local offset
    const desiredLeft = Math.max(12, Math.min(vw - estW - 12, petCenterX - estW / 2));
    const localLeft = desiredLeft - petRect.left;
    const tailX = Math.max(18, Math.min(estW - 18, petCenterX - desiredLeft));
    petSpeech.style.left = `${Math.round(localLeft)}px`;
    petSpeech.style.right = 'auto';
    petSpeech.style.setProperty('--tail-x', `${Math.round(tailX)}px`);
    petSpeech.style.transformOrigin = `${Math.round(tailX)}px bottom`;
}

function showSpeech(text, duration) {
    if (speechTimeout) clearTimeout(speechTimeout);
    const petSpeech = document.getElementById('pet-speech');
    if (!petSpeech) return;
    petSpeech.innerHTML = text;
    alignSpeechBubble(petSpeech);
    petSpeech.classList.add('show');
    speechTimeout = setTimeout(() => {
        petSpeech.classList.remove('show');
    }, duration);
}
