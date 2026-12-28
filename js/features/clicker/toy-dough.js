/*
 * Safe Space - Clicker Sub-Module: Spring-Mass Squishy Dough Studio
 */
window.SafeClickerToys = window.SafeClickerToys || {};
window.SafeClickerToys.renderSquishyDough = (stage, rt) => {
    const { state, ico, L, CL_BANK, bumpCount, playSquishBoing } = rt;
    const renderSquishyDough = (stage) => {
        const FLAVORS = Object.fromEntries(
            Object.entries(CL_BANK.mochiFlavors || {}).map(([k, v]) => [k, { ...v, label: L(v.label, v.labelEn) }])
        );

        stage.innerHTML = `
            <div class="cl-sub-controls">
                ${Object.entries(FLAVORS).map(([k, v]) => `<button class="cl-mini-btn ${state.mochiFlavor === k ? 'active' : ''}" data-flav="${k}">${v.label}</button>`).join('')}
                <button class="cl-mini-btn" id="cl-spawn-baby">${ico('plus', 11)} ${L('呼喚小糰子', 'Add Doughling')}</button>
            </div>
            <div class="cl-canvas-wrap">
                <canvas class="cl-phys-canvas" id="cl-dough-canvas"></canvas>
            </div>
            <div class="cl-stage-tip">${L('揉捏、拉扯 Q 彈麵糰精靈！切換 6 種手作口味，也能呼喚同口味小糰子一起彈跳', 'Squish and stretch the Dough Spirit! Switch 6 artisanal flavors and spawn matching mini doughlings.')}</div>
        `;

        const canvas = stage.querySelector('#cl-dough-canvas');
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        let W = 320, H = 240, cx = 160, cy = 135, R = 76;
        const N = 22;
        const nodes = [];
        const babies = [];
        let blinkTimer = 140;

        // Deterministic sesame & matcha dusting seeds
        const speckles = Array.from({ length: 34 }, (_, i) => ({
            ang: (i * 2.39996) % (Math.PI * 2),
            rad: 0.2 + ((i * 0.29) % 0.7),
            r: 1.1 + (i % 3) * 0.6
        }));

        const initNodes = () => {
            const rect = canvas.getBoundingClientRect();
            W = Math.max(240, rect.width || 320);
            H = Math.max(190, rect.height || 240);
            canvas.width = W * dpr; canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = W / 2; cy = H / 2 + 12;
            R = Math.min(W, H) * 0.31;
            nodes.length = 0;
            for (let i = 0; i < N; i++) {
                const a = (i / N) * Math.PI * 2;
                // Canonical plump mochi silhouette: broad cozy base, smooth rounded crown
                const rx = R * (Math.sin(a) > 0 ? 1.16 : 1.04);
                const ry = Math.sin(a) > 0 ? R * 0.84 : R * 1.02;
                nodes.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, hx: cx + Math.cos(a) * rx, hy: cy + Math.sin(a) * ry, vx: 0, vy: 0 });
            }
        };
        let rafRunning = false, lastStepTs = 0;
        initNodes();
        rt.addWindowListener('resize', () => {
            if (!canvas.isConnected) return;
            initNodes();
            if (!rafRunning && !document.hidden) wakeDough();
        });

        const spawnBaby = () => {
            if (babies.length >= 5) babies.shift();
            babies.push({
                x: cx + (Math.random() - 0.5) * 110,
                y: 34,
                vx: (Math.random() - 0.5) * 4.2,
                vy: -2 - Math.random() * 2,
                r: 22 + Math.random() * 4,
                squish: 1,
                blink: 80 + Math.floor(Math.random() * 120)
            });
            playSquishBoing(1.45);
            bumpCount(1);
            wakeDough();
        };

        stage.querySelectorAll('[data-flav]').forEach(btn => {
            btn.onclick = () => {
                state.mochiFlavor = btn.dataset.flav;
                stage.querySelectorAll('[data-flav]').forEach(b => b.classList.toggle('active', b === btn));
                playSquishBoing(1.1);
                wakeDough();
            };
        });
        stage.querySelector('#cl-spawn-baby').onclick = spawnBaby;

        let grabbed = false, grabX = cx, grabY = cy, mood = 'calm', moodTimer = 0;
        const getLocal = (e) => {
            const r = canvas.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top };
        };

        canvas.addEventListener('pointerdown', (e) => {
            e.preventDefault(); window.resumeAudioContext?.();
            grabbed = true; canvas.setPointerCapture?.(e.pointerId);
            const pt = getLocal(e); grabX = pt.x; grabY = pt.y;
            mood = 'stretched'; playSquishBoing(0.8); bumpCount(1);
            nodes.forEach(nd => {
                if (Math.hypot(nd.x - pt.x, nd.y - pt.y) < R * 0.95) {
                    nd.vx += (pt.x - cx) * 0.14; nd.vy += (pt.y - cy) * 0.14;
                }
            });
            babies.forEach(b => {
                if (Math.hypot(b.x - pt.x, b.y - pt.y) < b.r * 2.2) {
                    b.vy = -6.5; b.vx = (b.x - pt.x) * 0.25; b.squish = 1.35;
                }
            });
            wakeDough();
        });
        canvas.addEventListener('pointermove', (e) => {
            if (!grabbed) return; e.preventDefault();
            const pt = getLocal(e); grabX = pt.x; grabY = pt.y;
            wakeDough();
        });
        const releaseDough = (e) => {
            if (!grabbed) return;
            grabbed = false;
            window.SafeUI?.safeReleasePointer(canvas, e && e.pointerId);
            const stretch = Math.hypot(grabX - cx, grabY - cy);
            playSquishBoing(Math.min(2.2, stretch / 55));
            mood = stretch > 74 ? 'dizzy' : 'happy'; moodTimer = 100;
            wakeDough();
        };
        canvas.addEventListener('pointerup', releaseDough);
        canvas.addEventListener('pointercancel', releaseDough);

        const drawFlavorInterior = (key, ox, oy, rad, isMini) => {
            if (key === 'matcha') {
                // Fine matcha powder dusting halo at crown
                const dustG = ctx.createRadialGradient(ox, oy - rad * 0.72, 2, ox, oy - rad * 0.6, rad * 0.95);
                dustG.addColorStop(0, 'rgba(95, 135, 81, 0.34)');
                dustG.addColorStop(1, 'rgba(95, 135, 81, 0)');
                ctx.fillStyle = dustG;
                ctx.fillRect(ox - rad * 1.4, oy - rad * 1.3, rad * 2.8, rad * 2.4);
                ctx.fillStyle = 'rgba(84, 122, 68, 0.42)';
                const count = isMini ? 8 : 22;
                for (let i = 0; i < count; i++) {
                    const sp = speckles[i];
                    const sy = oy - rad * 0.52 + Math.sin(sp.ang) * rad * 0.36;
                    const sx = ox + Math.cos(sp.ang) * rad * 0.72 * sp.rad;
                    ctx.beginPath(); ctx.arc(sx, sy, isMini ? 0.9 : sp.r, 0, Math.PI * 2); ctx.fill();
                }
            } else if (key === 'sesame') {
                // Rich black sesame flecks scattered across dough
                const count = isMini ? 10 : speckles.length;
                for (let i = 0; i < count; i++) {
                    const sp = speckles[i];
                    const sx = ox + Math.cos(sp.ang) * rad * sp.rad * 1.02;
                    const sy = oy + Math.sin(sp.ang) * rad * sp.rad * 0.85;
                    ctx.fillStyle = i % 3 === 0 ? '#3E3A37' : '#6A635D';
                    ctx.beginPath();
                    ctx.ellipse(sx, sy, isMini ? 1 : sp.r * 1.15, isMini ? 0.7 : sp.r * 0.7, sp.ang, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (key === 'berry') {
                // Subtle pink berry seeds + jam blush
                ctx.fillStyle = 'rgba(217, 93, 116, 0.55)';
                const pts = isMini ? [[-0.5, -0.15], [0.48, -0.12], [-0.36, 0.36], [0.38, 0.34]]
                    : [[-0.64, -0.22], [0.62, -0.2], [-0.74, 0.18], [0.72, 0.16], [-0.45, 0.48], [0.46, 0.46], [-0.15, -0.58], [0.22, -0.52]];
                pts.forEach(([px, py]) => {
                    ctx.beginPath();
                    ctx.ellipse(ox + px * rad, oy + py * rad, isMini ? 1.1 : 2.1, isMini ? 1.8 : 3.2, px * 0.4, 0, Math.PI * 2);
                    ctx.fill();
                });
            } else if (key === 'pudding') {
                // Rich glossy scalloped caramel drip cap flowing over the top dome
                ctx.fillStyle = '#8C481E';
                ctx.beginPath();
                ctx.moveTo(ox - rad * 1.15, oy - rad * 1.15);
                ctx.lineTo(ox + rad * 1.15, oy - rad * 1.15);
                ctx.lineTo(ox + rad * 1.15, oy - rad * 0.34);
                ctx.quadraticCurveTo(ox + rad * 0.72, oy - rad * 0.1, ox + rad * 0.52, oy - rad * 0.38);
                ctx.quadraticCurveTo(ox + rad * 0.28, oy - rad * 0.56, ox + rad * 0.08, oy - rad * 0.24);
                ctx.quadraticCurveTo(ox - rad * 0.14, oy - rad * 0.04, ox - rad * 0.34, oy - rad * 0.38);
                ctx.quadraticCurveTo(ox - rad * 0.62, oy - rad * 0.58, ox - rad * 0.82, oy - rad * 0.28);
                ctx.quadraticCurveTo(ox - rad * 1.0, oy - rad * 0.12, ox - rad * 1.15, oy - rad * 0.36);
                ctx.closePath();
                ctx.fill();
                // Caramel specular glint
                ctx.strokeStyle = 'rgba(255, 240, 210, 0.65)';
                ctx.lineWidth = isMini ? 1.5 : 3.2;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.arc(ox - rad * 0.18, oy - rad * 0.62, rad * 0.36, Math.PI * 1.12, Math.PI * 1.58);
                ctx.stroke();
            } else if (key === 'honey') {
                // Translucent golden honey glaze drips
                const hg = ctx.createLinearGradient(ox, oy - rad, ox, oy - rad * 0.1);
                hg.addColorStop(0, 'rgba(235, 162, 46, 0.92)');
                hg.addColorStop(1, 'rgba(246, 198, 92, 0.78)');
                ctx.fillStyle = hg;
                ctx.beginPath();
                ctx.moveTo(ox - rad * 1.15, oy - rad * 1.15);
                ctx.lineTo(ox + rad * 1.15, oy - rad * 1.15);
                ctx.lineTo(ox + rad * 1.15, oy - rad * 0.44);
                ctx.quadraticCurveTo(ox + rad * 0.62, oy - rad * 0.22, ox + rad * 0.42, oy - rad * 0.46);
                ctx.quadraticCurveTo(ox + rad * 0.15, oy - rad * 0.1, ox - rad * 0.06, oy - rad * 0.46);
                ctx.quadraticCurveTo(ox - rad * 0.45, oy - rad * 0.16, ox - rad * 0.7, oy - rad * 0.48);
                ctx.lineTo(ox - rad * 1.15, oy - rad * 0.44);
                ctx.closePath();
                ctx.fill();
            }
        };

        const drawFlavorTopping = (key, topX, topY, rad, isMini) => {
            const s = isMini ? 0.45 : 1;
            ctx.save();
            ctx.translate(topX, topY);
            ctx.scale(s, s);
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            if (key === 'plain') {
                // Delicate pink sakura blossom petal resting on crown
                ctx.fillStyle = '#F7C6D2';
                ctx.strokeStyle = '#5C5552';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, 6);
                ctx.bezierCurveTo(-14, -4, -14, -18, -3, -15);
                ctx.lineTo(0, -10);
                ctx.lineTo(3, -15);
                ctx.bezierCurveTo(14, -18, 14, -4, 0, 6);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
            } else if (key === 'matcha') {
                // Twin sculpted matcha leaves + glossy red azuki bean
                ctx.fillStyle = '#7AA66A';
                ctx.strokeStyle = '#4B6342';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(-10, -4, 15, 7.5, -0.45, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#9BC58B';
                ctx.beginPath();
                ctx.ellipse(11, -7, 13, 6.5, 0.35, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
                // Leaf veins
                ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-2, -1); ctx.moveTo(4, -5); ctx.lineTo(18, -9); ctx.stroke();
                // Glossy Azuki bean
                ctx.fillStyle = '#7A353B';
                ctx.strokeStyle = '#5C5552';
                ctx.beginPath(); ctx.ellipse(1, 2, 7.5, 5.8, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,0.65)';
                ctx.beginPath(); ctx.ellipse(-1.5, 0.2, 2.5, 1.2, -0.3, 0, Math.PI * 2); ctx.fill();
            } else if (key === 'berry') {
                // Whipped cream swirl + lush fresh strawberry
                ctx.fillStyle = '#FFFDF9';
                ctx.strokeStyle = '#5C5552';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(0, 3, 21, 9, 0, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
                ctx.beginPath();
                ctx.ellipse(0, -3, 14, 7, 0, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
                // Fresh strawberry
                ctx.fillStyle = '#DF5B6E';
                ctx.beginPath();
                ctx.moveTo(0, -25);
                ctx.bezierCurveTo(13, -24, 13, -8, 0, -2);
                ctx.bezierCurveTo(-13, -8, -13, -24, 0, -25);
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#F7DC94';
                [[-4, -15], [3, -16], [-2, -9], [4, -10]].forEach(([sx, sy]) => {
                    ctx.beginPath(); ctx.arc(sx, sy, 1.3, 0, Math.PI * 2); ctx.fill();
                });
                // Calyx leaves
                ctx.fillStyle = '#7A9F6E';
                ctx.beginPath();
                ctx.moveTo(0, -24); ctx.lineTo(-9, -29); ctx.lineTo(-3, -23); ctx.lineTo(0, -30); ctx.lineTo(3, -23); ctx.lineTo(9, -29);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            } else if (key === 'pudding') {
                // Cream tuft + glossy maraschino cherry
                ctx.fillStyle = '#FFFDF7';
                ctx.strokeStyle = '#5C5552';
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.ellipse(0, 1, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#D14B50';
                ctx.beginPath(); ctx.arc(0, -9, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,0.75)';
                ctx.beginPath(); ctx.ellipse(-3, -12, 3, 1.8, -0.5, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#5C5552';
                ctx.beginPath(); ctx.moveTo(2, -18); ctx.quadraticCurveTo(9, -28, 15, -26); ctx.stroke();
            } else if (key === 'sesame') {
                // Soft cream mochi bow + toasted golden sesame pearls
                ctx.fillStyle = '#FFFDF9';
                ctx.strokeStyle = '#5C5552';
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.ellipse(-10, -2, 10, 6, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.ellipse(10, -2, 10, 6, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#D4A373';
                ctx.beginPath(); ctx.arc(0, -2, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            } else if (key === 'honey') {
                // Melting golden butter square pat + honey shimmer star
                ctx.fillStyle = '#FFE388';
                ctx.strokeStyle = '#7A5B2C';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(-15, -10, 30, 14, 4);
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
                ctx.beginPath(); ctx.roundRect(-11, -7, 12, 4, 2); ctx.fill();
            }
            ctx.restore();
        };

        const drawDoughFace = (fx, fy, rad, faceMood, cheekColor, isBlinking) => {
            const eyeGap = rad * 0.34;
            const eyeY = fy + rad * 0.02;
            const eyeR = Math.max(3.6, rad * 0.115);

            // Generous warm oval rosy cheeks (canonical Safe Space Dough Spirit proportions)
            ctx.fillStyle = cheekColor;
            ctx.beginPath(); ctx.ellipse(fx - eyeGap * 1.48, eyeY + rad * 0.18, rad * 0.17, rad * 0.105, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(fx + eyeGap * 1.48, eyeY + rad * 0.18, rad * 0.17, rad * 0.105, 0, 0, Math.PI * 2); ctx.fill();

            ctx.strokeStyle = '#5C5552';
            ctx.fillStyle = '#5C5552';
            ctx.lineWidth = Math.max(2.2, rad * 0.044);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            if (faceMood === 'stretched') {
                // Wide surprised bright eyes + cute open 'o' mouth
                [-1, 1].forEach(dir => {
                    const ex = fx + dir * eyeGap;
                    ctx.fillStyle = '#5C5552';
                    ctx.beginPath(); ctx.arc(ex, eyeY, eyeR * 1.18, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath(); ctx.arc(ex - eyeR * 0.32, eyeY - eyeR * 0.34, eyeR * 0.42, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(ex + eyeR * 0.32, eyeY + eyeR * 0.28, eyeR * 0.2, 0, Math.PI * 2); ctx.fill();
                });
                ctx.fillStyle = '#D67D68';
                ctx.beginPath(); ctx.ellipse(fx, eyeY + rad * 0.24, rad * 0.11, rad * 0.14, 0, 0, Math.PI * 2); ctx.fill();
                ctx.stroke();
            } else if (faceMood === 'dizzy') {
                // Cute > < squint + wavy mouth
                const sz = eyeR * 1.1;
                ctx.beginPath();
                ctx.moveTo(fx - eyeGap - sz, eyeY - sz * 0.7); ctx.lineTo(fx - eyeGap + sz * 0.7, eyeY); ctx.lineTo(fx - eyeGap - sz, eyeY + sz * 0.7);
                ctx.moveTo(fx + eyeGap + sz, eyeY - sz * 0.7); ctx.lineTo(fx + eyeGap - sz * 0.7, eyeY); ctx.lineTo(fx + eyeGap + sz, eyeY + sz * 0.7);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(fx - rad * 0.14, eyeY + rad * 0.24);
                ctx.quadraticCurveTo(fx - rad * 0.05, eyeY + rad * 0.16, fx, eyeY + rad * 0.24);
                ctx.quadraticCurveTo(fx + rad * 0.05, eyeY + rad * 0.32, fx + rad * 0.14, eyeY + rad * 0.24);
                ctx.stroke();
            } else if (faceMood === 'happy') {
                // Joyful curved crescent smile eyes ^ ^ + wide sweet smile
                ctx.beginPath(); ctx.arc(fx - eyeGap, eyeY + eyeR * 0.25, eyeR * 1.1, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
                ctx.beginPath(); ctx.arc(fx + eyeGap, eyeY + eyeR * 0.25, eyeR * 1.1, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
                ctx.beginPath(); ctx.arc(fx, eyeY + rad * 0.16, rad * 0.14, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
            } else if (isBlinking) {
                ctx.beginPath();
                ctx.moveTo(fx - eyeGap - eyeR, eyeY); ctx.quadraticCurveTo(fx - eyeGap, eyeY + eyeR * 0.55, fx - eyeGap + eyeR, eyeY);
                ctx.moveTo(fx + eyeGap - eyeR, eyeY); ctx.quadraticCurveTo(fx + eyeGap, eyeY + eyeR * 0.55, fx + eyeGap + eyeR, eyeY);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(fx - rad * 0.12, eyeY + rad * 0.2);
                ctx.quadraticCurveTo(fx, eyeY + rad * 0.3, fx + rad * 0.12, eyeY + rad * 0.2);
                ctx.stroke();
            } else {
                // Iconic glossy large Safe Space Dough Spirit eyes with dual catchlights + gentle w/u smile
                [-1, 1].forEach(dir => {
                    const ex = fx + dir * eyeGap;
                    ctx.fillStyle = '#5C5552';
                    ctx.beginPath(); ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath(); ctx.arc(ex - eyeR * 0.3, eyeY - eyeR * 0.32, eyeR * 0.38, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(ex + eyeR * 0.32, eyeY + eyeR * 0.26, eyeR * 0.16, 0, Math.PI * 2); ctx.fill();
                });
                ctx.beginPath();
                ctx.moveTo(fx - rad * 0.13, eyeY + rad * 0.19);
                ctx.quadraticCurveTo(fx - rad * 0.06, eyeY + rad * 0.29, fx, eyeY + rad * 0.22);
                ctx.quadraticCurveTo(fx + rad * 0.06, eyeY + rad * 0.29, fx + rad * 0.13, eyeY + rad * 0.19);
                ctx.stroke();
            }
        };

        const stepPhysics = (now = performance.now()) => {
            if (!canvas.isConnected || document.hidden) { rafRunning = false; lastStepTs = 0; return; }
            const dt = lastStepTs ? Math.min(2, Math.max(0.4, (now - lastStepTs) / 16.67)) : 1;
            lastStepTs = now;
            const damp = Math.pow(0.84, dt);
            const isDark = document.body.classList.contains('dark-mode');
            const flv = FLAVORS[state.mochiFlavor] || FLAVORS.plain;
            ctx.clearRect(0, 0, W, H);

            // Soft wooden pastry tray mat behind the dough
            ctx.fillStyle = isDark ? 'rgba(155, 197, 139, 0.07)' : 'rgba(212, 163, 115, 0.11)';
            ctx.beginPath(); ctx.ellipse(W / 2, cy + R * 0.86, R * 1.55, R * 0.34, 0, 0, Math.PI * 2); ctx.fill();

            let maxEnergy = 0;
            for (let i = 0; i < N; i++) {
                const nd = nodes[i], prev = nodes[(i - 1 + N) % N], next = nodes[(i + 1) % N];
                nd.vx += ((nd.hx - nd.x) * 0.085 + ((prev.x + next.x) * 0.5 - nd.x) * 0.06) * dt;
                nd.vy += ((nd.hy - nd.y) * 0.085 + ((prev.y + next.y) * 0.5 - nd.y) * 0.06) * dt;
                if (grabbed) {
                    const dx = grabX - nd.x, dy = grabY - nd.y, dist = Math.hypot(dx, dy);
                    if (dist < R * 1.45) {
                        const inf = 1 - dist / (R * 1.45);
                        nd.vx += dx * 0.18 * inf * dt; nd.vy += dy * 0.18 * inf * dt;
                    }
                }
                nd.vx *= damp; nd.vy *= damp;
                nd.x += nd.vx * dt; nd.y += nd.vy * dt;
                maxEnergy = Math.max(maxEnergy, Math.abs(nd.vx) + Math.abs(nd.vy) + Math.abs(nd.hx - nd.x) + Math.abs(nd.hy - nd.y));
            }

            if (moodTimer > 0 && --moodTimer === 0 && !grabbed) mood = 'calm';
            if (--blinkTimer < -8) blinkTimer = 140 + Math.floor(Math.random() * 110);
            const isBlinking = blinkTimer < 0;

            let avgX = 0, avgY = 0, minNodeY = Infinity, topNodeX = cx;
            nodes.forEach(nd => {
                avgX += nd.x; avgY += nd.y;
                if (nd.y < minNodeY) { minNodeY = nd.y; topNodeX = nd.x; }
            });
            avgX /= N; avgY /= N;

            // Shadow
            ctx.fillStyle = isDark ? 'rgba(0,0,0,0.36)' : 'rgba(92,85,82,0.12)';
            ctx.beginPath(); ctx.ellipse(avgX, cy + R * 0.9, R * 1.04, 11, 0, 0, Math.PI * 2); ctx.fill();

            // Main Dough Body Path
            const traceBody = () => {
                ctx.beginPath();
                for (let i = 0; i < N; i++) {
                    const curr = nodes[i], next = nodes[(i + 1) % N];
                    if (i === 0) {
                        const prev = nodes[N - 1];
                        ctx.moveTo((prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
                    }
                    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
                }
                ctx.closePath();
            };

            const bodyG = ctx.createRadialGradient(avgX - R * 0.28, avgY - R * 0.35, R * 0.1, avgX, avgY + R * 0.1, R * 1.25);
            bodyG.addColorStop(0, flv.top);
            bodyG.addColorStop(0.62, flv.mid);
            bodyG.addColorStop(1, flv.base);

            traceBody();
            ctx.fillStyle = bodyG;
            ctx.fill();

            // Clipped interior flavor artwork + soft gloss arc
            ctx.save();
            traceBody();
            ctx.clip();
            drawFlavorInterior(state.mochiFlavor, avgX, avgY, R, false);
            // Soft pillowy upper-left gloss highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
            ctx.beginPath();
            ctx.ellipse(avgX - R * 0.36, avgY - R * 0.42, R * 0.24, R * 0.12, -0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Clean outer outline
            traceBody();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#5C5552';
            ctx.stroke();

            // Flavor crown garnish resting on top
            drawFlavorTopping(state.mochiFlavor, topNodeX, minNodeY + 3, R, false);

            // Authentic proportional Dough Spirit face
            drawDoughFace(avgX, avgY + R * 0.08, R, mood, flv.cheek, isBlinking);

            // Authentic Baby Doughlings (true mochi-dome shape + authentic face + mini garnish!)
            babies.forEach(b => {
                b.vy += 0.28 * dt;
                b.x += b.vx * dt; b.y += b.vy * dt;
                b.squish += (1 - b.squish) * Math.min(1, 0.14 * dt);
                if (--b.blink < -7) b.blink = 110 + Math.floor(Math.random() * 120);
                const dMain = Math.hypot(b.x - avgX, b.y - avgY);
                if (dMain < R + b.r - 4 && dMain > 1) {
                    const nx = (b.x - avgX) / dMain, ny = (b.y - avgY) / dMain;
                    b.x = avgX + nx * (R + b.r); b.y = avgY + ny * (R + b.r);
                    b.vx = nx * 4.2; b.vy = ny * 4.2 - 1.5; b.squish = 1.32;
                }
                if (b.y > H - b.r - 10) {
                    b.y = H - b.r - 10; b.vy *= -0.68; b.vx *= 0.95; b.squish = 1.28;
                    if (Math.abs(b.vy) < 0.7) b.vy = -(2.5 + Math.random() * 2);
                }
                if (b.x < b.r + 8) { b.x = b.r + 8; b.vx = Math.abs(b.vx); }
                if (b.x > W - b.r - 8) { b.x = W - b.r - 8; b.vx = -Math.abs(b.vx); }

                ctx.save();
                ctx.translate(b.x, b.y);
                ctx.scale(b.squish, 2 - b.squish);
                const br = b.r;
                const traceBaby = () => {
                    ctx.beginPath();
                    ctx.moveTo(0, -br * 0.92);
                    ctx.bezierCurveTo(br * 0.96, -br * 0.92, br * 1.18, -br * 0.12, br * 1.12, br * 0.42);
                    ctx.bezierCurveTo(br * 1.06, br * 0.86, br * 0.56, br * 0.92, 0, br * 0.92);
                    ctx.bezierCurveTo(-br * 0.56, br * 0.92, -br * 1.06, br * 0.86, -br * 1.12, br * 0.42);
                    ctx.bezierCurveTo(-br * 1.18, -br * 0.12, -br * 0.96, -br * 0.92, 0, -br * 0.92);
                    ctx.closePath();
                };
                const bg = ctx.createRadialGradient(-br * 0.25, -br * 0.3, 2, 0, 0, br * 1.2);
                bg.addColorStop(0, flv.top); bg.addColorStop(0.65, flv.mid); bg.addColorStop(1, flv.base);
                traceBaby();
                ctx.fillStyle = bg; ctx.fill();
                ctx.save();
                traceBaby();
                ctx.clip();
                drawFlavorInterior(state.mochiFlavor, 0, 0, br, true);
                ctx.restore();
                traceBaby();
                ctx.strokeStyle = '#5C5552'; ctx.lineWidth = 2.1; ctx.stroke();

                drawFlavorTopping(state.mochiFlavor, 0, -br * 0.9, br, true);
                drawDoughFace(0, br * 0.08, br * 0.96, 'calm', flv.cheek, b.blink < 0);
                ctx.restore();
            });

            const reduced = window.SafeFX?.prefersReducedMotion?.();
            if (reduced && !grabbed && babies.length === 0 && moodTimer === 0 && maxEnergy < 0.25) {
                rafRunning = false;
                lastStepTs = 0;
                return;
            }
            rt.setRaf(requestAnimationFrame(stepPhysics));
        };
        const wakeDough = () => {
            if (document.hidden || !canvas.isConnected || rafRunning) return;
            rafRunning = true;
            lastStepTs = 0;
            rt.setRaf(requestAnimationFrame(stepPhysics));
        };
        rt.registerVisHandler(() => { if (!document.hidden) wakeDough(); });
        wakeDough();
    };

    // Toy 5: 10x Kyoto Zen Sand Garden (Mossy Faceted Stones, Stone Lantern, Bamboo Rake, Embossed Sand)
    return renderSquishyDough(stage);
};
