/*
 * Safe Space - Clicker Sub-Module: Tactile Toys (Bubble Wrap, Mechanical Keypad, Wooden Board)
 */
window.SafeClickerToys = window.SafeClickerToys || {};
window.SafeClickerToys.mountTactile = (rt) => {
    const { state, ico, L, CL_BANK, bumpCount, playBubblePop, playKeySwitch, playMechTick, playSquishBoing } = rt;
    const renderBubbles = (stage, keepRushTimer = false) => {
        rt.clearWindowListeners?.();
        if (!keepRushTimer) rt.clearChallengeTimer();
        const n = state.bubbleSize;
        const total = n * n;
        const goldIndices = new Set();
        const crossIndices = new Set();
        while (goldIndices.size < 2) goldIndices.add(Math.floor(Math.random() * total));
        while (crossIndices.size < Math.max(1, Math.floor(total / 12))) {
            const pick = Math.floor(Math.random() * total);
            if (!goldIndices.has(pick)) crossIndices.add(pick);
        }

        const starSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 3L14.3 9.4L21 11.7L14.3 14L12 20.4L9.7 14L3 11.7L9.7 9.4L12 3Z" fill="#FFFDF5" stroke="#A67432" stroke-width="1.4"/></svg>`;
        const crossSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5V19M5 12H19" stroke="#FFFDF9" stroke-width="2.6" stroke-linecap="round"/></svg>`;

        stage.innerHTML = `
            <div class="cl-sub-controls">
                <button class="cl-mini-btn ${n === 6 ? 'active' : ''}" data-bs="6">${L('細密 6x6', 'Fine 6x6')}</button>
                <button class="cl-mini-btn ${n === 5 ? 'active' : ''}" data-bs="5">${L('經典 5x5', 'Classic 5x5')}</button>
                <button class="cl-mini-btn ${n === 3 ? 'active' : ''}" data-bs="3">${L('巨無霸 3x3', 'Jumbo 3x3')}</button>
                <button class="cl-mini-btn ${state.bubbleChallenge ? 'warm-active' : ''}" id="cl-chal-btn">${state.bubbleChallenge ? L('結束挑戰', 'Stop Rush') : L('30秒連擊賽', '30s Rush')}</button>
                <button class="cl-mini-btn" id="cl-fresh-sheet">${ico('refresh', 12)} ${L('換新', 'Fresh')}</button>
            </div>
            ${state.bubbleChallenge ? `<div class="cl-challenge-bar" id="cl-chal-bar"><span>${L('剩餘', 'Left')} <b id="cl-chal-t">${state.challengeLeft}</b>s</span><span>${L('本局連爆：', 'Combo: ')}<b id="cl-chal-s">${state.challengeScore}</b></span></div>` : ''}
            <div class="cl-bubble-tray">
                <div class="cl-bubble-sheet" id="cl-bubble-sheet" style="grid-template-columns: repeat(${n}, minmax(0, ${n === 3 ? '84px' : n === 5 ? '52px' : '42px'}));">
                    ${Array.from({ length: total }, (_, i) => {
                        const isGold = goldIndices.has(i);
                        const isCross = crossIndices.has(i);
                        const isIvory = !isGold && !isCross && ((Math.floor(i / n) + (i % n)) % 2 === 1);
                        const cls = isGold ? 'is-gold' : isCross ? 'is-cross' : isIvory ? 'is-ivory' : '';
                        const glyph = isGold ? `<span class="cl-bubble-glyph">${starSvg}</span>` : isCross ? `<span class="cl-bubble-glyph">${crossSvg}</span>` : '';
                        return `<div class="cl-bubble ${cls}" data-b="${i}" role="button" tabindex="0" aria-label="${L(`第 ${i + 1} 顆氣泡`, `Bubble ${i + 1}`)}">${glyph}</div>`;
                    }).join('')}
                </div>
            </div>
            <div class="cl-stage-tip">${L('滑動橫掃連爆！暖蜜星泡 +3 分，暖橘「+」泡會觸發十字連鎖爆破', 'Swipe across domes to pop! Honey star +3, Peach "+" triggers cross-chain pops.')}</div>
        `;

        if (state.bubbleChallenge && (!keepRushTimer || !rt.hasChallengeTimer())) {
            rt.clearChallengeTimer();
            const _ct = setInterval(() => {
                state.challengeLeft--;
                const tEl = stage.querySelector('#cl-chal-t');
                if (tEl) tEl.textContent = Math.max(0, state.challengeLeft);
                if (state.challengeLeft <= 0) {
                    rt.clearChallengeTimer();
                    state.bubbleChallenge = false;
                    const cBtn = stage.querySelector('#cl-chal-btn');
                    if (cBtn) {
                        cBtn.classList.remove('warm-active');
                        cBtn.textContent = L('30秒連擊賽', '30s Rush');
                    }
                    const bar = stage.querySelector('#cl-chal-bar');
                    if (bar) bar.innerHTML = `<span>${L(`時間到！這局一共爽快捏爆了 <b>${state.challengeScore}</b> 顆！`, `Time up! You popped <b>${state.challengeScore}</b> bubbles!`)}</span>`;
                    playBubblePop(5, 'gold');
                }
            }, 1000); rt.setChallengeTimer(_ct);
        }

        const sheet = stage.querySelector('#cl-bubble-sheet');
        const popBubble = (el, fromChain = false) => {
            if (!el || !el.classList.contains('cl-bubble') || el.classList.contains('popped')) return;
            el.classList.add('popped');
            const isGold = el.classList.contains('is-gold');
            const isCross = el.classList.contains('is-cross');
            playBubblePop(n, isGold ? 'gold' : isCross ? 'cross' : 'normal');
            const gain = isGold ? 3 : 1;
            bumpCount(gain);

            if (state.bubbleChallenge) {
                state.challengeScore += gain;
                const sEl = stage.querySelector('#cl-chal-s');
                if (sEl) sEl.textContent = state.challengeScore;
                if (state.challengeScore >= 15) sheet.classList.add('fever');
            }
            if (isGold || isCross) {
                window.SafeFX?.burst(el, {
                    count: isGold ? 16 : 12,
                    shape: 'star',
                    colors: isGold ? ['#F4DC9A', '#D4A373', '#FFFFFF'] : ['#D67D68', '#F4C4B8', '#F4DC9A'],
                    speed: 4.2
                });
            }

            const rect = el.getBoundingClientRect();
            const sRect = sheet.getBoundingClientRect();
            const burst = document.createElement('div');
            burst.className = 'cl-pop-burst';
            burst.style.left = (rect.left - sRect.left + rect.width / 2) + 'px';
            burst.style.top = (rect.top - sRect.top + rect.height / 2) + 'px';
            burst.innerHTML = ico('sparkles', isGold || isCross ? 26 : 16);
            sheet.appendChild(burst);
            setTimeout(() => burst.remove(), 450);

            if (isCross && !fromChain) {
                const idx = parseInt(el.dataset.b, 10);
                const row = Math.floor(idx / n);
                const col = idx % n;
                const neighbors = [
                    row > 0 ? idx - n : -1,
                    row < n - 1 ? idx + n : -1,
                    col > 0 ? idx - 1 : -1,
                    col < n - 1 ? idx + 1 : -1
                ].filter(x => x >= 0);
                neighbors.forEach((ni, k) => {
                    rt.addTimer(() => {
                        if (!sheet.isConnected) return;
                        const nel = sheet.querySelector(`.cl-bubble[data-b="${ni}"]`);
                        if (nel) popBubble(nel, true);
                    }, 55 * (k + 1));
                });
            }

            if (sheet.querySelectorAll('.cl-bubble:not(.popped)').length === 0) {
                rt.addTimer(() => {
                    if (!sheet.isConnected || state.tab !== 'bubbles') return;
                    playMechTick(540, 0.08, 0.1);
                    renderBubbles(stage, state.bubbleChallenge);
                }, 420);
            }
        };

        let swiping = false;
        sheet.addEventListener('pointerdown', (e) => {
            window.resumeAudioContext?.();
            swiping = true;
            popBubble(e.target.closest('.cl-bubble'));
        });
        sheet.addEventListener('pointermove', (e) => {
            if (!swiping) return;
            e.preventDefault();
            const under = document.elementFromPoint(e.clientX, e.clientY);
            if (under) popBubble(under.closest('.cl-bubble'));
        });
        const stopSwipe = () => { swiping = false; };
        sheet.addEventListener('pointerup', stopSwipe);
        sheet.addEventListener('pointercancel', stopSwipe);
        rt.addWindowListener('pointerup', stopSwipe);
        rt.addWindowListener('pointercancel', stopSwipe);
        sheet.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const bub = e.target.closest('.cl-bubble');
                if (bub) { e.preventDefault(); window.resumeAudioContext?.(); popBubble(bub); }
            }
        });

        stage.querySelectorAll('[data-bs]').forEach(btn => {
            btn.onclick = () => { state.bubbleSize = parseInt(btn.dataset.bs, 10); renderBubbles(stage, state.bubbleChallenge); };
        });
        stage.querySelector('#cl-chal-btn').onclick = () => {
            state.bubbleChallenge = !state.bubbleChallenge;
            state.challengeLeft = 30;
            state.challengeScore = 0;
            renderBubbles(stage);
        };
        stage.querySelector('#cl-fresh-sheet').onclick = () => { playMechTick(520, 0.06, 0.1); renderBubbles(stage, state.bubbleChallenge); };
    };

    // Toy 2: 9-Key Mechanical Keypad 2.0
    const renderKeypad = (stage) => {
        const themes = CL_BANK.kbThemes || {};
        const pal = themes[state.kbTheme] || themes.matcha;
        const keys = (CL_BANK.kbKeys || []).map((it) => ({ k: it.k, sub: L(it.sub, it.subEn) }));
        const songLabels = {
            off: L('純軸音', 'Pure Switch'),
            pentatonic: L('五聲古箏', 'Pentatonic'),
            twinkle: L('小星星', 'Twinkle'),
            canon: L('卡農微風', 'Canon')
        };
        const themeLabels = {
            matcha: L('抹茶', 'Matcha'),
            sunset: L('落日', 'Sunset'),
            night: L('星夜', 'Night'),
            berry: L('春櫻', 'Sakura')
        };

        stage.innerHTML = `
            <div class="cl-sub-controls">
                <button class="cl-mini-btn ${state.switchType === 'clicky' ? 'active' : ''}" data-sw="clicky">${L('青軸', 'Blue')}</button>
                <button class="cl-mini-btn ${state.switchType === 'tactile' ? 'active' : ''}" data-sw="tactile">${L('茶軸', 'Brown')}</button>
                <button class="cl-mini-btn ${state.switchType === 'thock' ? 'active' : ''}" data-sw="thock">${L('麻將紅', 'Thock')}</button>
                <button class="cl-mini-btn ${state.switchType === 'water' ? 'active' : ''}" data-sw="water">${L('水滴軸', 'Droplet')}</button>
                <button class="cl-mini-btn ${state.songMode !== 'off' ? 'active' : ''}" id="cl-song-cycle">${ico('music', 11)} ${songLabels[state.songMode]}</button>
                <button class="cl-mini-btn" id="cl-theme-cycle">${L('鍵帽：', 'Caps: ')}${themeLabels[state.kbTheme]}</button>
            </div>
            <div class="cl-rhythm-bar" id="cl-rhythm-bar">
                ${Array.from({ length: 9 }, (_, i) => `<div class="cl-eq-col" data-eq="${i}"></div>`).join('')}
            </div>
            <div class="cl-kb-deck">
                ${keys.map((item, idx) => {
                    const c = pal[idx % 3];
                    return `
                        <button class="cl-keycap" data-k="${item.k}" data-ki="${idx}" style="--k-bg:${c.bg};--k-fg:${c.fg};--k-side:${c.side};">
                            <span>${item.k}</span>
                            <span class="cl-key-sub">${item.sub}</span>
                        </button>
                    `;
                }).join('')}
            </div>
            <div class="cl-stage-tip">${L('鍵盤可直接敲 QWE / ASD / ZXC！開啟小星星或卡農模式，隨手亂按也能彈出治癒旋律', 'Type QWE / ASD / ZXC or tap! Pick Twinkle or Canon so any key plays a soothing tune.')}</div>
        `;

        const eqCols = stage.querySelectorAll('.cl-eq-col');
        let eqResetTimer = null;
        const pulseEq = (idx) => {
            eqCols.forEach((col, i) => {
                const dist = Math.abs(i - idx);
                const h = Math.max(4, 18 - dist * 4);
                col.style.height = h + 'px';
                col.style.opacity = dist <= 1 ? '1' : '0.45';
            });
            if (eqResetTimer) clearTimeout(eqResetTimer);
            eqResetTimer = rt.addTimer(() => {
                eqResetTimer = null;
                eqCols.forEach(c => { c.style.height = '4px'; c.style.opacity = '0.4'; });
            }, 150);
        };

        const triggerKey = (el, idx) => {
            if (!el) return;
            window.resumeAudioContext?.();
            el.classList.add('pressed');
            playKeySwitch(state.switchType, idx);
            pulseEq(idx);
            bumpCount(1);
            const r0 = Math.floor(idx / 3), c0 = idx % 3;
            stage.querySelectorAll('.cl-keycap').forEach((kEl, ki) => {
                if (Math.abs(Math.floor(ki / 3) - r0) + Math.abs((ki % 3) - c0) === 1) {
                    kEl.classList.add('neighbor-glow');
                    setTimeout(() => kEl.classList.remove('neighbor-glow'), 180);
                }
            });
            if (state.songMode !== 'off') {
                window.SafeFX?.burst(el, { count: 4, shape: 'note', colors: ['#7A9F6E', '#D4A373'], speed: 2.6, ring: false });
            }
        };
        const releaseKey = (el) => { if (el) el.classList.remove('pressed'); };

        stage.querySelectorAll('.cl-keycap').forEach(btn => {
            const idx = parseInt(btn.dataset.ki, 10);
            btn.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerKey(btn, idx); });
            btn.addEventListener('pointerup', () => releaseKey(btn));
            btn.addEventListener('pointerleave', () => releaseKey(btn));
            btn.addEventListener('pointercancel', () => releaseKey(btn));
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerKey(btn, idx); }
            });
            btn.addEventListener('keyup', (e) => {
                if (e.key === 'Enter' || e.key === ' ') releaseKey(btn);
            });
        });

        const isBlockedKeyContext = (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return true;
            const t = e.target;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return true;
            const sm = document.getElementById('settings-modal');
            if (sm && sm.style.display === 'flex') return true;
            return false;
        };
        const _kd = (e) => {
            if (e.repeat || isBlockedKeyContext(e)) return;
            const upper = e.key.toUpperCase();
            const btn = stage.querySelector(`.cl-keycap[data-k="${upper}"]`);
            if (btn) triggerKey(btn, parseInt(btn.dataset.ki, 10));
        };
        const _ku = (e) => {
            if (isBlockedKeyContext(e)) return;
            const upper = e.key.toUpperCase();
            const btn = stage.querySelector(`.cl-keycap[data-k="${upper}"]`);
            if (btn) releaseKey(btn);
        };
        rt.registerKbHandlers(_kd, _ku);

        stage.querySelectorAll('[data-sw]').forEach(btn => {
            btn.onclick = () => {
                state.switchType = btn.dataset.sw;
                stage.querySelectorAll('[data-sw]').forEach(b => b.classList.toggle('active', b === btn));
                playKeySwitch(state.switchType, 0);
            };
        });
        const songOrder = ['pentatonic', 'twinkle', 'canon', 'off'];
        stage.querySelector('#cl-song-cycle').onclick = () => {
            state.songMode = songOrder[(songOrder.indexOf(state.songMode) + 1) % songOrder.length];
            state.songStep = 0;
            renderKeypad(stage);
        };
        const themeOrder = ['matcha', 'sunset', 'night', 'berry'];
        stage.querySelector('#cl-theme-cycle').onclick = () => {
            state.kbTheme = themeOrder[(themeOrder.indexOf(state.kbTheme) + 1) % themeOrder.length];
            renderKeypad(stage);
        };
    };

    // Toy 3: Wooden Sensory Board 2.0
    const renderBoard = (stage) => {
        stage.innerHTML = `
            <div class="cl-board">
                <div class="cl-widget-cell">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <div class="cl-toggle-mech on" data-tog="1" role="switch" tabindex="0" aria-checked="true" aria-label="${L('左側金屬開關', 'Left metal toggle switch')}"></div>
                        <div class="cl-led-dot" id="cl-board-led"></div>
                        <div class="cl-toggle-mech" data-tog="2" role="switch" tabindex="0" aria-checked="false" aria-label="${L('右側金屬開關', 'Right metal toggle switch')}"></div>
                    </div>
                    <span class="cl-widget-lbl">${L('雙路金屬開關 + 暖燈', 'Dual Toggle + Warm LED')}</span>
                </div>

                <div class="cl-widget-cell">
                    <div class="cl-dial-wrap" id="cl-dial-wrap">
                        <svg viewBox="0 0 116 80" width="96" height="64" fill="none">
                            <g id="cl-gear-big" transform="rotate(0 42 40)">
                                <circle cx="42" cy="40" r="28" fill="#E8D8BE" stroke="var(--cl-ink)" stroke-width="2" stroke-dasharray="7 4"/>
                                <circle cx="42" cy="40" r="19" fill="var(--cl-surface)" stroke="var(--cl-ink)" stroke-width="1.8"/>
                                <circle cx="42" cy="24" r="4.5" fill="var(--cl-accent)" stroke="var(--cl-ink)" stroke-width="1.5"/>
                            </g>
                            <g id="cl-gear-small" transform="rotate(0 86 40)">
                                <circle cx="86" cy="40" r="16" fill="#CFE3C8" stroke="var(--cl-ink)" stroke-width="2" stroke-dasharray="5 3"/>
                                <circle cx="86" cy="40" r="6" fill="var(--cl-surface)" stroke="var(--cl-ink)" stroke-width="1.6"/>
                            </g>
                        </svg>
                    </div>
                    <span class="cl-widget-lbl">${L('雙齒輪慣性棘輪', 'Dual Inertial Gears')}</span>
                </div>

                <div class="cl-widget-cell">
                    <div class="cl-spring-wrap" id="cl-spring-wrap">
                        <svg viewBox="0 0 80 70" width="76" height="62" fill="none">
                            <rect x="20" y="2" width="40" height="7" rx="3" fill="#B59772" stroke="var(--cl-ink)" stroke-width="1.6"/>
                            <path id="cl-spring-coil" d="M40 9 L32 16 L48 22 L32 28 L48 34 L40 40" stroke="var(--cl-ink)" stroke-width="2.2" stroke-linejoin="round" fill="none"/>
                            <circle id="cl-spring-ring" cx="40" cy="51" r="11" fill="none" stroke="var(--cl-gold)" stroke-width="4"/>
                        </svg>
                    </div>
                    <span class="cl-widget-lbl">${L('下拉彈簧回彈拉環', 'Pull-Back Spring Ring')}</span>
                </div>

                <div class="cl-widget-cell">
                    <button class="cl-mini-btn" id="cl-step-wheel" style="width:62px;height:62px;border-radius:50%;justify-content:center;flex-direction:column;border-width:2px;">
                        <svg width="24" height="24" viewBox="0 0 24 24" id="cl-wheel-ico" style="transition:transform 0.14s;"><circle cx="12" cy="12" r="9" fill="#F5E6C8" stroke="currentColor" stroke-width="1.8"/><line x1="12" y1="12" x2="12" y2="5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
                        <span style="font-size:0.62rem;" id="cl-wheel-val">0 / 8</span>
                    </button>
                    <span class="cl-widget-lbl">${L('8 段定格咔嗒旋鈕', '8-Click Rotary Dial')}</span>
                </div>

                <div class="cl-widget-cell">
                    <input type="range" min="0" max="9" step="1" value="4" id="cl-notch-slider" aria-label="${L('9 段齒槽滑塊', '9-Detent Slider')}" style="width:92%;accent-color:var(--cl-accent);cursor:pointer;">
                    <span class="cl-widget-lbl" id="cl-notch-lbl">${L('9 段齒槽滑塊 · 4', '9-Detent Slider · 4')}</span>
                </div>

                <div class="cl-widget-cell">
                    <div class="cl-silicone-grid">
                        <button type="button" class="cl-sil-btn" aria-label="${L('抹茶矽膠鍵', 'Matcha silicone pad')}" style="background:#9BC58B;"></button>
                        <button type="button" class="cl-sil-btn" aria-label="${L('暖橘矽膠鍵', 'Peach silicone pad')}" style="background:#E6A995;"></button>
                        <button type="button" class="cl-sil-btn" aria-label="${L('蜂蜜矽膠鍵', 'Honey silicone pad')}" style="background:#D9C298;"></button>
                        <button type="button" class="cl-sil-btn" aria-label="${L('霧藍矽膠鍵', 'Mist blue silicone pad')}" style="background:#9EB7C4;"></button>
                    </div>
                    <span class="cl-widget-lbl">${L('四色軟彈矽膠鍵', 'Soft Silicone Pads')}</span>
                </div>
            </div>
            <div class="cl-stage-tip">${L('6 款實體手感機關：開關點燈、甩轉連動齒輪、下拉彈簧拉環回彈', '6 tactile desk widgets: flip toggles, spin linked gears, pull and snap the spring ring.')}</div>
        `;

        const led = stage.querySelector('#cl-board-led');
        const syncLed = () => {
            const onCnt = stage.querySelectorAll('.cl-toggle-mech.on').length;
            led.classList.toggle('lit', onCnt === 2);
        };
        syncLed();
        stage.querySelectorAll('.cl-toggle-mech').forEach(t => {
            const flipToggle = () => {
                window.resumeAudioContext?.();
                const isOn = t.classList.toggle('on');
                t.setAttribute('aria-checked', isOn ? 'true' : 'false');
                syncLed();
                playMechTick(isOn ? 840 : 520, 0.03, 0.13);
                bumpCount(1);
            };
            t.onclick = flipToggle;
            t.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipToggle(); }
            });
        });

        const dialWrap = stage.querySelector('#cl-dial-wrap');
        const gBig = stage.querySelector('#cl-gear-big');
        const gSmall = stage.querySelector('#cl-gear-small');
        let angle = 0, vel = 0, lastTickIdx = 0, dragging = false, prevA = 0;

        const getA = (cx, cy) => {
            const r = dialWrap.getBoundingClientRect();
            return Math.atan2(cy - (r.top + r.height / 2), cx - (r.left + r.width * 0.36)) * (180 / Math.PI);
        };
        const applyGear = () => {
            gBig.setAttribute('transform', `rotate(${angle.toFixed(1)} 42 40)`);
            gSmall.setAttribute('transform', `rotate(${(-angle * 1.75).toFixed(1)} 86 40)`);
        };
        let spinActive = false;
        const spinLoop = () => {
            if (!stage.isConnected || !gBig.isConnected) { spinActive = false; return; }
            if (!dragging && Math.abs(vel) > 0.15) {
                angle += vel;
                vel *= 0.94;
                applyGear();
                const idx = Math.floor(angle / 24);
                if (idx !== lastTickIdx) { lastTickIdx = idx; playMechTick(660, 0.018, 0.07); bumpCount(1); }
                rt.setRaf(requestAnimationFrame(spinLoop));
            } else {
                vel = 0;
                spinActive = false;
            }
        };
        const wakeSpin = () => {
            if (!spinActive && Math.abs(vel) > 0.15) {
                spinActive = true;
                rt.setRaf(requestAnimationFrame(spinLoop));
            }
        };

        dialWrap.addEventListener('pointerdown', (e) => {
            e.preventDefault(); window.resumeAudioContext?.();
            dragging = true; vel = 0; dialWrap.setPointerCapture?.(e.pointerId);
            prevA = getA(e.clientX, e.clientY);
        });
        dialWrap.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            e.preventDefault();
            const cur = getA(e.clientX, e.clientY);
            let diff = cur - prevA;
            if (diff > 180) diff -= 360;
            if (diff < -180) diff += 360;
            prevA = cur; angle += diff; vel = diff * 0.85;
            applyGear();
            const idx = Math.floor(angle / 24);
            if (idx !== lastTickIdx) { lastTickIdx = idx; playMechTick(690, 0.018, 0.08); bumpCount(1); }
        });
        const stopDial = (e) => {
            if (!dragging) return;
            dragging = false;
            window.SafeUI?.safeReleasePointer(dialWrap, e && e.pointerId);
            wakeSpin();
        };
        dialWrap.addEventListener('pointerup', stopDial);
        dialWrap.addEventListener('pointercancel', stopDial);

        const spWrap = stage.querySelector('#cl-spring-wrap');
        const spCoil = stage.querySelector('#cl-spring-coil');
        const spRing = stage.querySelector('#cl-spring-ring');
        let pulling = false, pullStartY = 0, pullDist = 0, springVel = 0;
        const drawSpring = (stretch) => {
            const bottom = Math.max(26, 40 + stretch);
            const step = (bottom - 9) / 5;
            spCoil.setAttribute('d', `M40 9 L32 ${9 + step} L48 ${9 + step * 2} L32 ${9 + step * 3} L48 ${9 + step * 4} L40 ${bottom}`);
            spRing.setAttribute('cy', String(bottom + 11));
        };
        const bounceSpringBack = () => {
            if (pulling || !stage.isConnected || !spCoil.isConnected) return;
            springVel += -pullDist * 0.34;
            springVel *= 0.72;
            pullDist += springVel;
            drawSpring(pullDist);
            if (Math.abs(pullDist) > 0.25 || Math.abs(springVel) > 0.25) {
                rt.setRaf(requestAnimationFrame(bounceSpringBack));
            } else {
                pullDist = 0; springVel = 0; drawSpring(0);
            }
        };
        spWrap.addEventListener('pointerdown', (e) => {
            e.preventDefault(); window.resumeAudioContext?.();
            pulling = true; pullStartY = e.clientY; springVel = 0; spWrap.setPointerCapture?.(e.pointerId);
        });
        spWrap.addEventListener('pointermove', (e) => {
            if (!pulling) return;
            pullDist = Math.max(0, Math.min(20, (e.clientY - pullStartY) * 0.55));
            drawSpring(pullDist);
        });
        const snapSpring = (e) => {
            if (!pulling) return;
            pulling = false;
            window.SafeUI?.safeReleasePointer(spWrap, e && e.pointerId);
            if (pullDist > 4) {
                playSquishBoing(1.5);
                playMechTick(320, 0.05, 0.14);
                window.SafeFX?.ripple(spWrap, '#D4A373', 42);
                bumpCount(2);
            }
            rt.setRaf(requestAnimationFrame(bounceSpringBack));
        };
        spWrap.addEventListener('pointerup', snapSpring);
        spWrap.addEventListener('pointercancel', snapSpring);

        let wStep = 0;
        stage.querySelector('#cl-step-wheel').onclick = () => {
            window.resumeAudioContext?.();
            wStep = (wStep + 1) % 8;
            stage.querySelector('#cl-wheel-ico').style.transform = `rotate(${wStep * 45}deg)`;
            stage.querySelector('#cl-wheel-val').textContent = `${wStep} / 8`;
            playMechTick(540 + wStep * 45, 0.025, 0.11);
            bumpCount(1);
        };

        stage.querySelector('#cl-notch-slider').oninput = (e) => {
            window.resumeAudioContext?.();
            const v = Number(e.target.value);
            stage.querySelector('#cl-notch-lbl').textContent = `${L('9 段齒槽滑塊', '9-Detent Slider')} · ${v}`;
            playMechTick(420 + v * 52, 0.02, 0.09);
            bumpCount(1);
        };
        stage.querySelectorAll('.cl-sil-btn').forEach((b, i) => {
            const squishPad = () => {
                window.resumeAudioContext?.();
                playSquishBoing(0.65 + i * 0.24);
                bumpCount(1);
            };
            b.addEventListener('pointerdown', (e) => { e.preventDefault(); squishPad(); });
            b.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); squishPad(); }
            });
        });
    };

    // Toy 4: Spring-Mass Squishy Dough 3.0 (Authentic Safe Space Dough Spirit + 6 Artisanal Flavors + Matching Baby Doughlings)
    return { renderBubbles, renderKeypad, renderBoard };
};
