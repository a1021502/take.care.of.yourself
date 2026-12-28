/*
 * Safe Space - Clicker Sub-Module: Kyoto Zen Sand Garden
 */
window.SafeClickerToys = window.SafeClickerToys || {};
window.SafeClickerToys.renderZenSand = (stage, rt) => {
    const { state, ico, L, bumpCount, playMechTick, startSandAudio, stopSandAudio } = rt;
    const renderZenSand = (stage) => {
        stage.innerHTML = `
            <div class="cl-sub-controls">
                <button class="cl-mini-btn ${state.rakeProngs === 3 ? 'active' : ''}" data-rake="3">${L('三齒寬耙', '3-Prong')}</button>
                <button class="cl-mini-btn ${state.rakeProngs === 5 ? 'active' : ''}" data-rake="5">${L('五齒細耙', '5-Prong')}</button>
                <button class="cl-mini-btn ${state.rakeProngs === 0 ? 'active' : ''}" data-rake="0">${L('擺放庭石', 'Move Stones')}</button>
                <button class="cl-mini-btn" id="cl-sand-pattern">${ico('sparkles', 11)} ${L('枯山水預設紋', 'Zen Pattern')}</button>
                <button class="cl-mini-btn" id="cl-sand-flat">${ico('refresh', 11)} ${L('撫平', 'Smooth')}</button>
            </div>
            <div class="cl-canvas-wrap sand-frame">
                <canvas class="cl-phys-canvas" id="cl-sand-canvas"></canvas>
            </div>
            <div class="cl-stage-tip">${L('執竹耙在細白石英沙上緩緩耙出波紋，可擺放苔蘚庭石與欣賞石燈籠暖光', 'Draw soothing bamboo-rake grooves across quartz sand, arrange mossy garden stones, or rake preset waves.')}</div>
        `;

        const canvas = stage.querySelector('#cl-sand-canvas');
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        let W = 320, H = 240;

        const sandBuf = document.createElement('canvas');
        const sctx = sandBuf.getContext('2d');

        const stones = [
            { x: 0.27, y: 0.37, rx: 28, ry: 20, rot: -0.22, baseCol: '#6F6A64', lightCol: '#B6AEA5', moss: [[-0.45, 0.35, 0.55], [0.1, 0.45, 0.38]], shape: [1, 0.92, 1.06, 0.88, 0.98, 1.08, 0.9, 0.96] },
            { x: 0.72, y: 0.64, rx: 23, ry: 17, rot: 0.32, baseCol: '#7E766E', lightCol: '#C2B9AF', moss: [[-0.3, 0.4, 0.48]], shape: [0.95, 1.06, 0.9, 1.04, 0.92, 0.98, 1.05, 0.92] },
            { x: 0.61, y: 0.31, rx: 16, ry: 12, rot: 0.14, baseCol: '#5E5853', lightCol: '#A0988F', moss: [[0.25, 0.38, 0.42]], shape: [1.05, 0.94, 1.0, 0.9, 1.06, 0.94, 0.98, 0.92] }
        ];
        const petals = [
            { x: 0.43, y: 0.75, rot: 0.4, type: 'bamboo', col: '#7A9F6E' },
            { x: 0.21, y: 0.77, rot: -0.6, type: 'sakura', col: '#F2BFC8' },
            { x: 0.52, y: 0.52, rot: 1.1, type: 'sakura', col: '#F6CFD6' },
            { x: 0.82, y: 0.38, rot: -0.2, type: 'maple', col: '#D67D68' }
        ];
        const sandGrains = [];
        const userStrokes = [];
        let rakePreview = null;
        let lastDark = document.body.classList.contains('dark-mode');
        let lastZenRipples = true;
        let sandRafRunning = false;

        const flattenSand = (withZenRipples = true) => {
            lastZenRipples = withZenRipples;
            const isDark = document.body.classList.contains('dark-mode');
            const bg = sctx.createLinearGradient(0, 0, W, H);
            if (isDark) {
                bg.addColorStop(0, '#4B4238'); bg.addColorStop(0.5, '#423A31'); bg.addColorStop(1, '#373028');
            } else {
                bg.addColorStop(0, '#F5ECE0'); bg.addColorStop(0.5, '#EDE0CC'); bg.addColorStop(1, '#E4D4BC');
            }
            sctx.fillStyle = bg;
            sctx.fillRect(0, 0, W, H);

            // Multi-tone fine quartz sand texture
            for (let i = 0; i < 1100; i++) {
                const r = Math.random();
                sctx.fillStyle = r > 0.65
                    ? (isDark ? 'rgba(255,245,230,0.08)' : 'rgba(255,255,255,0.42)')
                    : r > 0.3
                        ? (isDark ? 'rgba(0,0,0,0.16)' : 'rgba(138,116,88,0.11)')
                        : (isDark ? 'rgba(212,163,115,0.06)' : 'rgba(176,148,112,0.14)');
                sctx.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4);
            }

            if (withZenRipples) {
                // Soft flowing background horizontal rake lines
                const step = 9;
                for (let y = 12; y < H - 10; y += step) {
                    sctx.beginPath();
                    for (let x = 0; x <= W; x += 14) {
                        const wy = y + Math.sin(x * 0.022 + y * 0.01) * 3.5;
                        if (x === 0) sctx.moveTo(x, wy); else sctx.lineTo(x, wy);
                    }
                    sctx.strokeStyle = isDark ? 'rgba(255,244,225,0.08)' : 'rgba(255,254,250,0.52)';
                    sctx.lineWidth = 2.4;
                    sctx.stroke();

                    sctx.beginPath();
                    for (let x = 0; x <= W; x += 14) {
                        const wy = y + 2 + Math.sin(x * 0.022 + y * 0.01) * 3.5;
                        if (x === 0) sctx.moveTo(x, wy); else sctx.lineTo(x, wy);
                    }
                    sctx.strokeStyle = isDark ? 'rgba(18,14,10,0.34)' : 'rgba(154,132,102,0.28)';
                    sctx.lineWidth = 2;
                    sctx.stroke();
                }
                // Concentric sanctuary rings around each mossy rock
                stones.forEach(st => {
                    const sx = st.x * W, sy = st.y * H;
                    for (let k = 1; k <= 3; k++) {
                        const rx = st.rx + k * 9.5;
                        const ry = st.ry + k * 8.5;
                        sctx.save();
                        sctx.translate(sx, sy);
                        sctx.rotate(st.rot);
                        sctx.strokeStyle = isDark ? 'rgba(255,244,225,0.11)' : 'rgba(255,254,250,0.62)';
                        sctx.lineWidth = 2.6;
                        sctx.beginPath(); sctx.ellipse(-1, -1, rx, ry, 0, 0, Math.PI * 2); sctx.stroke();
                        sctx.strokeStyle = isDark ? 'rgba(16,12,8,0.38)' : 'rgba(148,124,94,0.36)';
                        sctx.lineWidth = 2;
                        sctx.beginPath(); sctx.ellipse(1.2, 1.2, rx, ry, 0, 0, Math.PI * 2); sctx.stroke();
                        sctx.restore();
                    }
                });
            }
        };

        const drawMossyStone = (st) => {
            const sx = st.x * W, sy = st.y * H;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(st.rot);

            const traceRock = (scaleX = 1, scaleY = 1, ox = 0, oy = 0) => {
                const pts = st.shape.length;
                ctx.beginPath();
                for (let i = 0; i <= pts; i++) {
                    const ang = (i / pts) * Math.PI * 2;
                    const mult = st.shape[i % pts];
                    const px = ox + Math.cos(ang) * st.rx * mult * scaleX;
                    const py = oy + Math.sin(ang) * st.ry * mult * scaleY;
                    if (i === 0) ctx.moveTo(px, py);
                    else {
                        const prevA = ((i - 0.5) / pts) * Math.PI * 2;
                        const pm = (st.shape[(i - 1) % pts] + mult) * 0.52;
                        ctx.quadraticCurveTo(
                            ox + Math.cos(prevA) * st.rx * pm * scaleX,
                            oy + Math.sin(prevA) * st.ry * pm * scaleY,
                            px, py
                        );
                    }
                }
                ctx.closePath();
            };

            // Deep cast shadow + soft recessed sand halo
            traceRock(1.06, 1.06, 4.5, 6);
            ctx.fillStyle = 'rgba(54, 42, 30, 0.28)';
            ctx.fill();

            // Main sculpted mineral stone body
            const gr = ctx.createRadialGradient(-st.rx * 0.34, -st.ry * 0.38, 2, 0, 0, st.rx * 1.25);
            gr.addColorStop(0, st.lightCol);
            gr.addColorStop(0.55, st.baseCol);
            gr.addColorStop(1, '#443F3B');
            traceRock(1, 1, 0, 0);
            ctx.fillStyle = gr;
            ctx.fill();

            // Clipped natural mineral striation lines & sunlit top facet
            ctx.save();
            traceRock(1, 1, 0, 0);
            ctx.clip();
            ctx.fillStyle = 'rgba(255, 250, 242, 0.18)';
            ctx.beginPath(); ctx.ellipse(-st.rx * 0.25, -st.ry * 0.34, st.rx * 0.55, st.ry * 0.32, -0.3, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255, 250, 240, 0.16)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-st.rx, -st.ry * 0.1); ctx.quadraticCurveTo(0, -st.ry * 0.35, st.rx, st.ry * 0.15);
            ctx.moveTo(-st.rx * 0.8, st.ry * 0.3); ctx.quadraticCurveTo(0, st.ry * 0.1, st.rx * 0.9, st.ry * 0.45);
            ctx.stroke();

            // Plush velvet Kyoto moss clusters clinging to rock base
            st.moss.forEach(([mx, my, mr]) => {
                const bx = mx * st.rx, by = my * st.ry, r = mr * st.ry;
                ctx.fillStyle = '#5F8453';
                ctx.beginPath(); ctx.ellipse(bx, by, r * 1.35, r * 0.9, 0.2, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#89B07B';
                ctx.beginPath(); ctx.ellipse(bx - r * 0.25, by - r * 0.2, r * 0.72, r * 0.52, -0.1, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#A9CE99';
                ctx.beginPath(); ctx.arc(bx - r * 0.3, by - r * 0.25, r * 0.24, 0, Math.PI * 2); ctx.fill();
            });
            ctx.restore();

            traceRock(1, 1, 0, 0);
            ctx.strokeStyle = 'rgba(46, 40, 36, 0.52)';
            ctx.lineWidth = 1.3;
            ctx.stroke();
            ctx.restore();
        };

        const drawStoneLantern = (now) => {
            const lx = W - 34, ly = 34;
            const pulse = 0.82 + 0.18 * Math.sin(now * 0.004);
            ctx.save();
            ctx.translate(lx, ly);
            // Warm lantern candlelight glow across sand
            const glow = ctx.createRadialGradient(0, 2, 2, 0, 2, 34 * pulse);
            glow.addColorStop(0, 'rgba(255, 214, 128, 0.52)');
            glow.addColorStop(1, 'rgba(255, 214, 128, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath(); ctx.arc(0, 2, 34 * pulse, 0, Math.PI * 2); ctx.fill();
            // Cast shadow
            ctx.fillStyle = 'rgba(54, 42, 30, 0.24)';
            ctx.beginPath(); ctx.ellipse(3, 12, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
            // Stone base pedestal
            ctx.fillStyle = '#99928A'; ctx.strokeStyle = '#524B45'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.roundRect(-10, 4, 20, 10, 3); ctx.fill(); ctx.stroke();
            // Firebox with warm candle window
            ctx.fillStyle = '#857E77';
            ctx.fillRect(-7, -7, 14, 11); ctx.strokeRect(-7, -7, 14, 11);
            ctx.fillStyle = `rgba(255, 226, 148, ${0.8 + 0.2 * pulse})`;
            ctx.beginPath(); ctx.roundRect(-3.5, -4.5, 7, 6.5, 2); ctx.fill();
            // Curved pagoda roof (kasa)
            ctx.fillStyle = '#A8A097';
            ctx.beginPath();
            ctx.moveTo(-16, -6); ctx.quadraticCurveTo(0, -19, 16, -6); ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Top jewel finial (hōju)
            ctx.fillStyle = '#8E867E';
            ctx.beginPath(); ctx.arc(0, -15, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
        };

        let lastSandTs = 0;
        const renderComposite = (now = 0) => {
            const dtScale = lastSandTs ? Math.min(2, Math.max(0.4, (now - lastSandTs) / 16.67)) : 1;
            lastSandTs = now;
            ctx.clearRect(0, 0, W, H);
            ctx.drawImage(sandBuf, 0, 0, W, H);

            // Soft inner cedar tray corner shadows + brass corner inlays
            const insetShadow = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
            insetShadow.addColorStop(0, 'rgba(0,0,0,0)');
            insetShadow.addColorStop(1, 'rgba(62, 46, 28, 0.14)');
            ctx.fillStyle = insetShadow;
            ctx.fillRect(0, 0, W, H);

            // Brass corner brackets
            ctx.strokeStyle = 'rgba(196, 154, 88, 0.72)';
            ctx.lineWidth = 2.5;
            const c = 14;
            [[4, 4, 1, 1], [W - 4, 4, -1, 1], [4, H - 4, 1, -1], [W - 4, H - 4, -1, -1]].forEach(([bx, by, dx, dy]) => {
                ctx.beginPath(); ctx.moveTo(bx, by + dy * c); ctx.lineTo(bx, by); ctx.lineTo(bx + dx * c, by); ctx.stroke();
            });

            stones.forEach(drawMossyStone);
            drawStoneLantern(now);

            // Sculpted petals & bamboo leaves
            petals.forEach(lf => {
                ctx.save();
                ctx.translate(lf.x * W, lf.y * H);
                ctx.rotate(lf.rot);
                ctx.fillStyle = 'rgba(54,42,30,0.16)';
                ctx.beginPath(); ctx.ellipse(1.5, 2.2, 8.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = lf.col;
                ctx.strokeStyle = 'rgba(84, 72, 64, 0.45)';
                ctx.lineWidth = 1;
                if (lf.type === 'sakura') {
                    ctx.beginPath();
                    ctx.moveTo(-7, 0); ctx.bezierCurveTo(-2, -6, 6, -5, 7, -1); ctx.lineTo(4, 0); ctx.lineTo(7, 1); ctx.bezierCurveTo(6, 5, -2, 6, -7, 0);
                    ctx.fill(); ctx.stroke();
                } else {
                    ctx.beginPath(); ctx.ellipse(0, 0, 9.5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
                }
                ctx.restore();
            });

            // Flying sand particles while raking (dt-normalized for 120Hz displays)
            for (let i = sandGrains.length - 1; i >= 0; i--) {
                const g = sandGrains[i];
                g.x += g.vx * dtScale; g.y += g.vy * dtScale; g.life -= 0.05 * dtScale;
                if (g.life <= 0) { sandGrains.splice(i, 1); continue; }
                ctx.fillStyle = `rgba(244, 232, 212, ${g.life * 0.85})`;
                ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
            }

            // 10x Bamboo Rake Head & Handle while actively raking
            if (rakePreview && state.rakeProngs > 0) {
                const { x, y, ang } = rakePreview;
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(ang);
                const prongs = state.rakeProngs;
                const spacing = prongs === 3 ? 11 : 7;
                const span = (prongs - 1) * spacing + 12;
                // Cast shadow
                ctx.fillStyle = 'rgba(54, 42, 30, 0.22)';
                ctx.beginPath(); ctx.roundRect(-2, -span / 2 + 4, 9, span, 3); ctx.fill();
                // Bamboo handle extending behind
                ctx.fillStyle = '#C8A575'; ctx.strokeStyle = '#6B5135'; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.roundRect(-42, -3, 40, 6, 3); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(-22, -3); ctx.lineTo(-22, 3); ctx.stroke();
                // Crossbar + carved wooden teeth
                ctx.fillStyle = '#B38959';
                ctx.beginPath(); ctx.roundRect(-4, -span / 2, 8, span, 3); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#6B5135';
                for (let p = 0; p < prongs; p++) {
                    const py = (p - (prongs - 1) / 2) * spacing;
                    ctx.beginPath(); ctx.arc(2.5, py, 2.2, 0, Math.PI * 2); ctx.fill();
                }
                ctx.restore();
            }
        };

        const initSand = (replayAfter = false) => {
            const rect = canvas.getBoundingClientRect();
            const nw = Math.max(240, rect.width || 320);
            const nh = Math.max(190, rect.height || 240);
            if (replayAfter && Math.abs(nw - W) < 2 && Math.abs(nh - H) < 2) return;
            W = nw; H = nh;
            canvas.width = W * dpr; canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            sandBuf.width = W * dpr; sandBuf.height = H * dpr;
            sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            flattenSand(lastZenRipples);
            if (replayAfter) replayUserStrokes();
        };
        initSand(false);

        let lastIdleDraw = 0;
        const loopSand = (now) => {
            if (!canvas.isConnected || document.hidden) { sandRafRunning = false; lastSandTs = 0; return; }
            const curDark = document.body.classList.contains('dark-mode');
            if (curDark !== lastDark) {
                lastDark = curDark;
                flattenSand(lastZenRipples);
                replayUserStrokes();
                lastIdleDraw = 0;
            }
            const isBusy = active || sandGrains.length > 0;
            // Full 60fps while raking/moving stones; serene 15fps throttle when idle for lantern candle glow
            if (isBusy || (now - lastIdleDraw >= 66)) {
                lastIdleDraw = now;
                renderComposite(now);
            }
            if (!window.SafeFX?.prefersReducedMotion?.() || isBusy) {
                sandRafRunning = true;
                rt.setRaf(requestAnimationFrame(loopSand));
            } else {
                sandRafRunning = false;
            }
        };
        const wakeSandLoop = () => {
            if (document.hidden || !canvas.isConnected) return;
            if (!sandRafRunning) {
                sandRafRunning = true;
                rt.setRaf(requestAnimationFrame(loopSand));
            }
        };
        rt.registerVisHandler(() => { if (!document.hidden) wakeSandLoop(); });
        wakeSandLoop();

        let active = false, lastX = 0, lastY = 0, draggedStone = null, strokeSteps = 0;
        const getPt = (e) => {
            const r = canvas.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top };
        };

        const carveGrooves = (x0, y0, x1, y1, overrideProngs = null, isReplay = false) => {
            const dx = x1 - x0, dy = y1 - y0;
            const len = Math.hypot(dx, dy);
            if (len < 1.5) return;
            const nx = -dy / len, ny = dx / len;
            const prongs = overrideProngs || state.rakeProngs || 3;
            const spacing = prongs === 3 ? 11 : 7;
            const half = (prongs - 1) / 2;
            const isDark = document.body.classList.contains('dark-mode');

            if (!isReplay) {
                if (userStrokes.length >= 2500) userStrokes.shift();
                userStrokes.push({ x0: x0 / W, y0: y0 / H, x1: x1 / W, y1: y1 / H, prongs });
            }

            sctx.lineCap = 'round';
            for (let p = 0; p < prongs; p++) {
                const off = (p - half) * spacing;
                const ox = nx * off, oy = ny * off;
                // Warm sunlit crest ridge
                sctx.strokeStyle = isDark ? 'rgba(255,244,225,0.16)' : 'rgba(255,254,250,0.78)';
                sctx.lineWidth = prongs === 3 ? 5.2 : 3.4;
                sctx.beginPath();
                sctx.moveTo(x0 + ox - 1.6, y0 + oy - 1.6);
                sctx.lineTo(x1 + ox - 1.6, y1 + oy - 1.6);
                sctx.stroke();
                // Deep shaded trough valley
                sctx.strokeStyle = isDark ? 'rgba(18,14,10,0.52)' : 'rgba(146,120,88,0.48)';
                sctx.lineWidth = prongs === 3 ? 4.4 : 2.8;
                sctx.beginPath();
                sctx.moveTo(x0 + ox + 1.3, y0 + oy + 1.3);
                sctx.lineTo(x1 + ox + 1.3, y1 + oy + 1.3);
                sctx.stroke();
            }
            if (!isReplay && sandGrains.length < 24 && Math.random() < 0.6) {
                sandGrains.push({ x: x1 + (Math.random() - 0.5) * 18, y: y1 + (Math.random() - 0.5) * 18, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, r: 1.2 + Math.random() * 1.3, life: 1 });
            }
        };
        const replayUserStrokes = () => {
            userStrokes.forEach(s => carveGrooves(s.x0 * W, s.y0 * H, s.x1 * W, s.y1 * H, s.prongs, true));
        };
        let resizeSandTimer = null;
        rt.addWindowListener('resize', () => {
            if (!canvas.isConnected) return;
            clearTimeout(resizeSandTimer);
            resizeSandTimer = rt.addTimer(() => {
                if (!canvas.isConnected) return;
                initSand(true);
                renderComposite(performance.now());
            }, 120);
        });

        canvas.addEventListener('pointerdown', (e) => {
            e.preventDefault(); window.resumeAudioContext?.();
            const pt = getPt(e);
            active = true; lastX = pt.x; lastY = pt.y; strokeSteps = 0;
            canvas.setPointerCapture?.(e.pointerId);
            if (state.rakeProngs === 0) {
                draggedStone = stones.find(st => Math.hypot(pt.x - st.x * W, pt.y - st.y * H) < st.rx + 10) || null;
            } else {
                draggedStone = null;
                startSandAudio();
            }
        });
        canvas.addEventListener('pointermove', (e) => {
            if (!active) return;
            e.preventDefault();
            const pt = getPt(e);
            if (draggedStone) {
                draggedStone.x = Math.max(0.12, Math.min(0.84, pt.x / W));
                draggedStone.y = Math.max(0.14, Math.min(0.86, pt.y / H));
            } else if (state.rakeProngs > 0) {
                const spd = Math.hypot(pt.x - lastX, pt.y - lastY);
                if (spd > 1.5) {
                    rakePreview = { x: pt.x, y: pt.y, ang: Math.atan2(pt.y - lastY, pt.x - lastX) };
                    petals.forEach(lf => {
                        const lx = lf.x * W, ly = lf.y * H;
                        if (Math.hypot(lx - pt.x, ly - pt.y) < 32) {
                            lf.x = Math.max(0.08, Math.min(0.92, lf.x + (pt.x - lastX) / W * 1.4));
                            lf.y = Math.max(0.1, Math.min(0.9, lf.y + (pt.y - lastY) / H * 1.4));
                            lf.rot += 0.25;
                        }
                    });
                }
                carveGrooves(lastX, lastY, pt.x, pt.y);
                if (rt.getSandAudio()) {
                    const now = rt.getSandAudio().ctx.currentTime;
                    rt.getSandAudio().g.gain.setTargetAtTime(Math.min(0.08, spd * 0.005), now, 0.04);
                }
                if (++strokeSteps % 16 === 0) bumpCount(1);
            }
            lastX = pt.x; lastY = pt.y;
            if (window.SafeFX?.prefersReducedMotion?.()) renderComposite(performance.now());
            else wakeSandLoop();
        });
        const endSand = (e) => {
            if (!active) return;
            active = false; draggedStone = null; rakePreview = null;
            window.SafeUI?.safeReleasePointer(canvas, e && e.pointerId);
            stopSandAudio();
            renderComposite(performance.now());
        };
        canvas.addEventListener('pointerup', endSand);
        canvas.addEventListener('pointercancel', endSand);

        stage.querySelectorAll('[data-rake]').forEach(btn => {
            btn.onclick = () => {
                state.rakeProngs = parseInt(btn.dataset.rake, 10);
                stage.querySelectorAll('[data-rake]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });
        stage.querySelector('#cl-sand-pattern').onclick = () => {
            lastDark = document.body.classList.contains('dark-mode');
            userStrokes.length = 0;
            flattenSand(true);
            renderComposite(performance.now());
            playMechTick(540, 0.06, 0.08);
        };
        stage.querySelector('#cl-sand-flat').onclick = () => {
            lastDark = document.body.classList.contains('dark-mode');
            userStrokes.length = 0;
            flattenSand(false);
            renderComposite(performance.now());
            playMechTick(440, 0.05, 0.08);
        };
    };

    // Toy 6: 10x Magnetic Celadon Ceramic Marble Tray (Hand-blown Swirled Marbles + Flux Arcs + Caustics)
    return renderZenSand(stage);
};
