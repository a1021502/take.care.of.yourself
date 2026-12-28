/*
 * Safe Space - Clicker Sub-Module: Magnetic Celadon Marble Tray
 */
window.SafeClickerToys = window.SafeClickerToys || {};
window.SafeClickerToys.renderMarbleTray = (stage, rt) => {
    const { state, ico, L, CL_BANK, bumpCount, playCeramicClink } = rt;
    const renderMarbleTray = (stage) => {
        stage.innerHTML = `
            <div class="cl-sub-controls">
                <button class="cl-mini-btn ${state.magnetOn ? 'active' : ''}" id="cl-mag-toggle">${ico('sparkles', 11)} ${state.magnetOn ? L('中心微磁力：開', 'Magnet Core: ON') : L('自由無重力滑動', 'Free Float')}</button>
                <button class="cl-mini-btn" id="cl-marble-scatter">${ico('refresh', 11)} ${L('輕晃瓷盤', 'Swirl Tray')}</button>
            </div>
            <div class="cl-canvas-wrap marble-frame">
                <canvas class="cl-phys-canvas" id="cl-marble-canvas"></canvas>
            </div>
            <div class="cl-stage-tip">${L('撥動 7 顆手吹釉彩玻璃磁珠，欣賞磁場光絲、焦散透光與五聲音階瓷珠清響', 'Flick 7 hand-blown celadon & mineral glass marbles to hear pentatonic porcelain chimes and watch flux arcs.')}</div>
        `;

        const canvas = stage.querySelector('#cl-marble-canvas');
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        let W = 320, H = 240;

        const GEMS = CL_BANK.marbleGems || [];
        const marbles = [];
        const clinkRings = [];
        const sparks = [];

        const initMarbles = () => {
            const rect = canvas.getBoundingClientRect();
            W = Math.max(240, rect.width || 320);
            H = Math.max(190, rect.height || 240);
            canvas.width = W * dpr; canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            marbles.length = 0;
            GEMS.forEach((gem, i) => {
                const ang = (i / GEMS.length) * Math.PI * 2;
                marbles.push({
                    x: W / 2 + Math.cos(ang) * 60,
                    y: H / 2 + Math.sin(ang) * 48,
                    vx: (Math.random() - 0.5) * 3,
                    vy: (Math.random() - 0.5) * 3,
                    r: 18,
                    gem,
                    rot: ang,
                    idx: i,
                    trail: []
                });
            });
        };
        let rafRunning = false, lastStepTs = 0;
        const resizeMarbles = () => {
            if (!canvas.isConnected) return;
            const rect = canvas.getBoundingClientRect();
            const nw = Math.max(240, rect.width || 320);
            const nh = Math.max(190, rect.height || 240);
            if (Math.abs(nw - W) < 2 && Math.abs(nh - H) < 2) return;
            W = nw; H = nh;
            canvas.width = W * dpr; canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            marbles.forEach(m => {
                m.x = Math.max(m.r + 6, Math.min(W - m.r - 6, m.x));
                m.y = Math.max(m.r + 6, Math.min(H - m.r - 6, m.y));
            });
        };
        initMarbles();
        rt.addWindowListener('resize', resizeMarbles);

        let pointerActive = false, lastPx = 0, lastPy = 0, clinkCooldown = 0;
        const getPt = (e) => {
            const r = canvas.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top };
        };

        canvas.addEventListener('pointerdown', (e) => {
            e.preventDefault(); window.resumeAudioContext?.();
            pointerActive = true;
            const pt = getPt(e); lastPx = pt.x; lastPy = pt.y;
            canvas.setPointerCapture?.(e.pointerId);
            marbles.forEach(m => {
                const d = Math.hypot(m.x - pt.x, m.y - pt.y);
                if (d < m.r * 2.2) {
                    m.vx += (Math.random() - 0.5) * 7.5;
                    m.vy += (Math.random() - 0.5) * 7.5;
                    playCeramicClink(4, m.idx);
                    clinkRings.push({ x: m.x, y: m.y, r: m.r * 0.6, life: 1, col: m.gem.col });
                    bumpCount(1);
                }
            });
        });
        canvas.addEventListener('pointermove', (e) => {
            if (!pointerActive) return;
            e.preventDefault();
            const pt = getPt(e);
            const dvx = pt.x - lastPx, dvy = pt.y - lastPy;
            marbles.forEach(m => {
                const d = Math.hypot(m.x - pt.x, m.y - pt.y);
                if (d < m.r * 2.5) {
                    m.vx += dvx * 0.44;
                    m.vy += dvy * 0.44;
                }
            });
            lastPx = pt.x; lastPy = pt.y;
        });
        const stopPtr = (e) => {
            if (!pointerActive) return;
            pointerActive = false;
            window.SafeUI?.safeReleasePointer(canvas, e && e.pointerId);
        };
        canvas.addEventListener('pointerup', stopPtr);
        canvas.addEventListener('pointercancel', stopPtr);

        stage.querySelector('#cl-mag-toggle').onclick = () => {
            state.magnetOn = !state.magnetOn;
            const btn = stage.querySelector('#cl-mag-toggle');
            btn.classList.toggle('active', state.magnetOn);
            btn.innerHTML = `${ico('sparkles', 11)} ${state.magnetOn ? L('中心微磁力：開', 'Magnet Core: ON') : L('自由無重力滑動', 'Free Float')}`;
        };
        stage.querySelector('#cl-marble-scatter').onclick = () => {
            window.resumeAudioContext?.();
            marbles.forEach(m => { m.vx += (Math.random() - 0.5) * 10.5; m.vy += (Math.random() - 0.5) * 10.5; });
            playCeramicClink(5, 2);
            bumpCount(2);
        };

        const stepMarbles = (now = performance.now()) => {
            if (!canvas.isConnected || document.hidden) { rafRunning = false; lastStepTs = 0; return; }
            const dt = lastStepTs ? Math.min(2, Math.max(0.4, (now - lastStepTs) / 16.67)) : 1;
            lastStepTs = now;
            const damp = Math.pow(0.986, dt);
            const isDark = document.body.classList.contains('dark-mode');
            ctx.clearRect(0, 0, W, H);
            if (clinkCooldown > 0) clinkCooldown = Math.max(0, clinkCooldown - dt);

            const cx = W / 2, cy = H / 2;
            const dishR = Math.min(W, H) * 0.42;

            // Artisanal Celadon Glaze Potter's Rings + Compass Brass Ticks
            ctx.save();
            [0.35, 0.65, 0.92].forEach((f, idx) => {
                ctx.strokeStyle = isDark ? `rgba(155, 197, 139, ${0.12 - idx * 0.025})` : `rgba(116, 138, 108, ${0.18 - idx * 0.03})`;
                ctx.lineWidth = idx === 2 ? 1.5 : 1;
                ctx.beginPath(); ctx.arc(cx, cy, dishR * f, 0, Math.PI * 2); ctx.stroke();
            });
            // 12 Subtle Brass Compass Notches around outer celadon ring
            ctx.strokeStyle = isDark ? 'rgba(212, 163, 115, 0.32)' : 'rgba(176, 138, 86, 0.42)';
            ctx.lineWidth = 1.4;
            for (let t = 0; t < 12; t++) {
                const a = (t / 12) * Math.PI * 2;
                const r0 = dishR * (t % 3 === 0 ? 0.85 : 0.89);
                const r1 = dishR * 0.96;
                ctx.beginPath();
                ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
                ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
                ctx.stroke();
            }

            // Ornate Central Magnetic Emblem
            if (state.magnetOn) {
                for (let k = 0; k < 3; k++) {
                    const phase = ((now * 0.00045 + k / 3) % 1);
                    const rad = 14 + (1 - phase) * dishR * 0.85;
                    ctx.strokeStyle = `rgba(122, 159, 110, ${(1 - phase) * 0.32})`;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
                }
                // Brass compass star medallion at center
                ctx.fillStyle = isDark ? 'rgba(212, 163, 115, 0.25)' : 'rgba(212, 163, 115, 0.34)';
                ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#C79658'; ctx.lineWidth = 1.4; ctx.stroke();
                ctx.fillStyle = '#FFFDF5';
                ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            // Physics Step
            for (let i = 0; i < marbles.length; i++) {
                const m = marbles[i];
                if (state.magnetOn) {
                    m.vx += (cx - m.x) * 0.0019 * dt;
                    m.vy += (cy - m.y) * 0.0019 * dt;
                }
                m.vx *= damp; m.vy *= damp;
                m.x += m.vx * dt; m.y += m.vy * dt;
                const spd = Math.hypot(m.vx, m.vy);
                m.rot += spd * 0.045 * dt;
                if (spd > 1.1) {
                    m.trail.push({ x: m.x, y: m.y });
                    if (m.trail.length > 10) m.trail.shift();
                } else if (m.trail.length > 0) {
                    m.trail.shift();
                }

                const wallClink = (spdVal) => {
                    if (spdVal > 1.8 && clinkCooldown === 0) {
                        playCeramicClink(spdVal, m.idx);
                        clinkCooldown = 4;
                    }
                };
                if (m.x < m.r + 5) { m.x = m.r + 5; m.vx = Math.abs(m.vx) * 0.85; wallClink(Math.abs(m.vx)); }
                if (m.x > W - m.r - 5) { m.x = W - m.r - 5; m.vx = -Math.abs(m.vx) * 0.85; wallClink(Math.abs(m.vx)); }
                if (m.y < m.r + 5) { m.y = m.r + 5; m.vy = Math.abs(m.vy) * 0.85; wallClink(Math.abs(m.vy)); }
                if (m.y > H - m.r - 5) { m.y = H - m.r - 5; m.vy = -Math.abs(m.vy) * 0.85; wallClink(Math.abs(m.vy)); }
            }

            // Elastic Collisions + Sparks
            for (let i = 0; i < marbles.length; i++) {
                for (let j = i + 1; j < marbles.length; j++) {
                    const a = marbles[i], b = marbles[j];
                    const dx = b.x - a.x, dy = b.y - a.y;
                    const dist = Math.hypot(dx, dy);
                    const minD = a.r + b.r;
                    if (dist < minD && dist > 0.01) {
                        const nx = dx / dist, ny = dy / dist;
                        const overlap = (minD - dist) * 0.5;
                        a.x -= nx * overlap; a.y -= ny * overlap;
                        b.x += nx * overlap; b.y += ny * overlap;

                        const relV = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                        if (relV < 0) {
                            const imp = -0.92 * relV;
                            a.vx -= imp * nx; a.vy -= imp * ny;
                            b.vx += imp * nx; b.vy += imp * ny;
                            if (Math.abs(relV) > 1.1 && clinkCooldown === 0) {
                                const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
                                playCeramicClink(Math.abs(relV), (a.idx + b.idx) % 7);
                                if (!window.SafeFX?.prefersReducedMotion?.()) {
                                    clinkRings.push({ x: mx, y: my, r: 4, life: 1, col: '#D4A373' });
                                    for (let s = 0; s < 5; s++) {
                                        const sa = Math.random() * Math.PI * 2;
                                        sparks.push({ x: mx, y: my, vx: Math.cos(sa) * 2.2, vy: Math.sin(sa) * 2.2, life: 1 });
                                    }
                                }
                                clinkCooldown = 5;
                                bumpCount(1);
                            }
                        }
                    }
                }
            }

            // Glowing Magnetic Flux Arcs connecting nearby marbles
            if (state.magnetOn) {
                for (let i = 0; i < marbles.length; i++) {
                    const a = marbles[i];
                    // Soft flux thread to center pole
                    const dc = Math.hypot(cx - a.x, cy - a.y);
                    if (dc < 130) {
                        ctx.strokeStyle = `rgba(212, 163, 115, ${(1 - dc / 130) * 0.25})`;
                        ctx.lineWidth = 1.1;
                        ctx.beginPath();
                        ctx.moveTo(cx, cy);
                        ctx.quadraticCurveTo((cx + a.x) / 2 + Math.sin(now * 0.003 + i) * 8, (cy + a.y) / 2 + Math.cos(now * 0.003 + i) * 8, a.x, a.y);
                        ctx.stroke();
                    }
                    for (let j = i + 1; j < marbles.length; j++) {
                        const b = marbles[j];
                        const dist = Math.hypot(b.x - a.x, b.y - a.y);
                        if (dist < 86) {
                            const alpha = (1 - dist / 86) * 0.42;
                            ctx.strokeStyle = `rgba(122, 159, 110, ${alpha})`;
                            ctx.lineWidth = 1.3;
                            ctx.beginPath();
                            const midX = (a.x + b.x) / 2 + Math.sin(now * 0.004 + i + j) * 5;
                            const midY = (a.y + b.y) / 2 + Math.cos(now * 0.004 + i + j) * 5;
                            ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(midX, midY, b.x, b.y);
                            ctx.stroke();
                        }
                    }
                }
            }

            // Harmonic Shockwaves & Clink Sparks (dt-normalized for 120Hz displays)
            for (let i = clinkRings.length - 1; i >= 0; i--) {
                const cr = clinkRings[i];
                cr.r += 2.2 * dt; cr.life -= 0.042 * dt;
                if (cr.life <= 0) { clinkRings.splice(i, 1); continue; }
                ctx.strokeStyle = `rgba(212, 163, 115, ${cr.life * 0.78})`;
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2); ctx.stroke();
            }
            for (let i = sparks.length - 1; i >= 0; i--) {
                const sp = sparks[i];
                sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= 0.06 * dt;
                if (sp.life <= 0) { sparks.splice(i, 1); continue; }
                ctx.fillStyle = `rgba(255, 244, 210, ${sp.life})`;
                ctx.beginPath(); ctx.arc(sp.x, sp.y, 2 * sp.life, 0, Math.PI * 2); ctx.fill();
            }

            // Draw 10x Artisanal Glass & Porcelain Marbles
            marbles.forEach(m => {
                // Soft comet trail
                if (m.trail.length > 1) {
                    for (let t = 1; t < m.trail.length; t++) {
                        ctx.strokeStyle = `rgba(212, 163, 115, ${(t / m.trail.length) * 0.34})`;
                        ctx.lineWidth = (t / m.trail.length) * 6;
                        ctx.lineCap = 'round';
                        ctx.beginPath(); ctx.moveTo(m.trail[t - 1].x, m.trail[t - 1].y); ctx.lineTo(m.trail[t].x, m.trail[t].y); ctx.stroke();
                    }
                }
                // Ground shadow + transmitted glass caustic glow spot!
                ctx.fillStyle = isDark ? 'rgba(0,0,0,0.42)' : 'rgba(62, 52, 40, 0.2)';
                ctx.beginPath(); ctx.ellipse(m.x + 4, m.y + 6, m.r * 0.96, m.r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = m.gem.glow;
                ctx.beginPath(); ctx.ellipse(m.x + 6, m.y + 8, m.r * 0.45, m.r * 0.3, 0.4, 0, Math.PI * 2); ctx.fill();

                // Main glass body gradient
                const gr = ctx.createRadialGradient(m.x - m.r * 0.34, m.y - m.r * 0.34, 2, m.x, m.y, m.r);
                gr.addColorStop(0, '#FFFFFF');
                gr.addColorStop(0.28, m.gem.col);
                gr.addColorStop(0.84, m.gem.deep);
                gr.addColorStop(1, '#3B3632');
                ctx.fillStyle = gr;
                ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();

                // Rotating internal marbled glass ribbon swirl (clipped)
                ctx.save();
                ctx.beginPath(); ctx.arc(m.x, m.y, m.r - 1, 0, Math.PI * 2); ctx.clip();
                ctx.translate(m.x, m.y);
                ctx.rotate(m.rot);
                ctx.strokeStyle = m.gem.swirl;
                ctx.globalAlpha = 0.52;
                ctx.lineWidth = 4.2;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(-m.r * 0.75, -m.r * 0.25);
                ctx.bezierCurveTo(-m.r * 0.2, -m.r * 0.7, m.r * 0.2, m.r * 0.7, m.r * 0.75, m.r * 0.2);
                ctx.stroke();
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(-m.r * 0.6, m.r * 0.4);
                ctx.quadraticCurveTo(0, 0, m.r * 0.65, -m.r * 0.45);
                ctx.stroke();
                ctx.restore();

                // Primary curved window highlight + bottom-right rim light
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.beginPath();
                ctx.ellipse(m.x - m.r * 0.36, m.y - m.r * 0.36, m.r * 0.28, m.r * 0.14, -0.7, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = 'rgba(255, 253, 245, 0.5)';
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 0.78, 0.25, 1.35); ctx.stroke();

                ctx.strokeStyle = 'rgba(72, 62, 54, 0.38)';
                ctx.lineWidth = 1.1;
                ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.stroke();
            });

            rt.setRaf(requestAnimationFrame(stepMarbles));
        };
        const wakeMarbles = () => {
            if (document.hidden || !canvas.isConnected || rafRunning) return;
            rafRunning = true;
            lastStepTs = 0;
            rt.setRaf(requestAnimationFrame(stepMarbles));
        };
        rt.registerVisHandler(() => { if (!document.hidden) wakeMarbles(); });
        wakeMarbles();
    };
    return renderMarbleTray(stage);
};
