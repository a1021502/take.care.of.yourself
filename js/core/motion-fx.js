/*
 * Safe Space - Shared 60fps Kinetic & Optical FX Engine (Zero Emoji, Zero Deps)
 * Provides pooled Canvas particle bursts (stars, petals, leaves, notes, sparks, rings),
 * pointer-tracked 3D spring tilt + specular sheen, and Canvas roundRect compatibility fallback.
 */

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
        const rVal = Array.isArray(radii) ? radii[0] : (radii || 0);
        const r = Math.max(0, Math.min(rVal, Math.abs(w) / 2, Math.abs(h) / 2));
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        this.closePath();
        return this;
    };
}

window.SafeFX = (() => {
    let overlayCanvas = null;
    let overlayCtx = null;
    let particles = [];
    let rafId = null;

    const ensureOverlay = () => {
        if (overlayCanvas && document.body.contains(overlayCanvas)) return overlayCanvas;
        overlayCanvas = document.createElement('canvas');
        overlayCanvas.id = 'safe-fx-overlay';
        overlayCanvas.setAttribute('aria-hidden', 'true');
        Object.assign(overlayCanvas.style, {
            position: 'fixed',
            inset: '0',
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 'var(--z-fx, 2600)'
        });
        document.body.appendChild(overlayCanvas);
        overlayCtx = overlayCanvas.getContext('2d');
        syncOverlaySize();
        window.addEventListener('resize', syncOverlaySize);
        return overlayCanvas;
    };

    const syncOverlaySize = () => {
        if (!overlayCanvas || !overlayCtx) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        overlayCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
        overlayCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
        overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawShape = (ctx, p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (p.shape === 'star') {
            const r = p.size;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const rad = i % 2 === 0 ? r : r * 0.34;
                const a = (i / 8) * Math.PI * 2;
                if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
                else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath();
            ctx.fill();
        } else if (p.shape === 'leaf') {
            const r = p.size;
            ctx.beginPath();
            ctx.ellipse(0, 0, r * 1.15, r * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke();
        } else if (p.shape === 'petal') {
            const r = p.size;
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(r * 0.9, -r * 0.2, 0, r);
            ctx.quadraticCurveTo(-r * 0.9, -r * 0.2, 0, -r);
            ctx.fill();
        } else if (p.shape === 'note') {
            const r = p.size * 0.6;
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.ellipse(-r * 0.3, r * 0.5, r * 0.72, r * 0.52, -0.35, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(r * 0.3, r * 0.4); ctx.lineTo(r * 0.3, -r * 1.4); ctx.lineTo(r * 1.15, -r * 1.0); ctx.stroke();
        } else if (p.shape === 'ring') {
            const prog = 1 - p.life;
            ctx.lineWidth = Math.max(0.8, 2.6 * p.life);
            ctx.beginPath();
            ctx.arc(0, 0, p.size + prog * p.maxR, 0, Math.PI * 2);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    };

    let lastTickTs = 0;
    const tick = (now = performance.now()) => {
        if (!overlayCtx || !overlayCanvas) { rafId = null; lastTickTs = 0; return; }
        const dtScale = lastTickTs ? Math.min(2.5, Math.max(0.2, (now - lastTickTs) / 16.667)) : 1;
        lastTickTs = now;
        overlayCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            const dragPow = p.drag === 1 ? 1 : Math.pow(p.drag, dtScale);
            p.vx *= dragPow;
            p.vy = p.vy * dragPow + p.gravity * dtScale;
            p.x += p.vx * dtScale;
            p.y += p.vy * dtScale;
            p.rot += p.vrot * dtScale;
            p.life -= p.decay * dtScale;
            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }
            drawShape(overlayCtx, p);
        }

        if (particles.length > 0) {
            rafId = requestAnimationFrame(tick);
        } else {
            rafId = null;
            lastTickTs = 0;
        }
    };

    const startLoop = () => {
        if (!rafId) {
            lastTickTs = 0;
            rafId = requestAnimationFrame(tick);
        }
    };

    const resolveOrigin = (target) => {
        if (!target) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        if (typeof target.x === 'number' && typeof target.y === 'number') return target;
        if (target instanceof Element) {
            const r = target.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }
        return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    };

    const prefersReducedMotion = () => {
        try {
            return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (e) {
            return false;
        }
    };

    const burst = (target, opts = {}) => {
        if (prefersReducedMotion() || (typeof document !== 'undefined' && document.body?.classList.contains('calm-mode'))) return;
        ensureOverlay();
        const origin = resolveOrigin(target);
        const count = Math.min(36, opts.count || 14);
        const colors = opts.colors || ['#7A9F6E', '#9BC58B', '#D4A373', '#F4DC9A', '#EBA695'];
        const shape = opts.shape || 'star';
        const speed = opts.speed || 4.2;
        const gravity = opts.gravity !== undefined ? opts.gravity : 0.09;
        const size = opts.size || 6;

        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
            const spd = speed * (0.45 + Math.random() * 0.85);
            particles.push({
                x: origin.x + (Math.random() - 0.5) * 10,
                y: origin.y + (Math.random() - 0.5) * 10,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - (opts.upward || 1.2),
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.16,
                size: size * (0.7 + Math.random() * 0.65),
                color: colors[i % colors.length],
                shape: Array.isArray(shape) ? shape[i % shape.length] : shape,
                gravity,
                drag: opts.drag || 0.96,
                life: 1,
                decay: opts.decay || (0.017 + Math.random() * 0.012),
                maxR: 38
            });
        }
        if (opts.ring !== false) {
            particles.push({
                x: origin.x, y: origin.y, vx: 0, vy: 0, rot: 0, vrot: 0,
                size: 8, maxR: opts.ringRadius || 54,
                color: colors[0], shape: 'ring', gravity: 0, drag: 1, life: 0.9, decay: 0.032
            });
        }
        if (particles.length > 220) particles.splice(0, particles.length - 220);
        startLoop();
    };

    const ripple = (target, color = '#7A9F6E', maxR = 64) => {
        if (prefersReducedMotion() || (typeof document !== 'undefined' && document.body?.classList.contains('calm-mode'))) return;
        ensureOverlay();
        const origin = resolveOrigin(target);
        particles.push({
            x: origin.x, y: origin.y, vx: 0, vy: 0, rot: 0, vrot: 0,
            size: 6, maxR, color, shape: 'ring', gravity: 0, drag: 1, life: 0.95, decay: 0.028
        });
        startLoop();
    };

    const attachTilt = (el, maxDeg = 6) => {
        if (!el || prefersReducedMotion()) return () => {};
        const onMove = (e) => {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
            const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
            el.style.transform = `perspective(900px) rotateY(${(nx * maxDeg).toFixed(2)}deg) rotateX(${(-ny * maxDeg).toFixed(2)}deg)`;
            el.style.setProperty('--fx-sx', `${((nx + 1) * 50).toFixed(1)}%`);
            el.style.setProperty('--fx-sy', `${((ny + 1) * 50).toFixed(1)}%`);
        };
        const onLeave = () => {
            el.style.transform = '';
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        return () => {
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerleave', onLeave);
        };
    };

    // Living Ambient Sanctuary Canvas on Home Screen (auto-pauses inside feature modals & reduced-motion)
    let ambCanvas = null;
    let ambCtx = null;
    let ambRaf = null;
    let ambMotes = [];
    let ambPtr = { x: -999, y: -999, active: false };

    const initHomeAtmosphere = () => {
        if (prefersReducedMotion() || typeof document === 'undefined' || !document.body) return;
        if (ambCanvas && document.body.contains(ambCanvas)) return;
        ambCanvas = document.createElement('canvas');
        ambCanvas.id = 'safe-home-atmosphere';
        ambCanvas.setAttribute('aria-hidden', 'true');
        Object.assign(ambCanvas.style, {
            position: 'fixed',
            inset: '0',
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: '0',
            opacity: '0.88'
        });
        document.body.prepend(ambCanvas);
        ambCtx = ambCanvas.getContext('2d');

        const resizeAmb = () => {
            if (!ambCanvas || !ambCtx) return;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const w = window.innerWidth || 390, h = window.innerHeight || 844;
            ambCanvas.width = Math.max(1, Math.floor(w * dpr));
            ambCanvas.height = Math.max(1, Math.floor(h * dpr));
            ambCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!ambMotes.length) {
                const count = w < 600 ? 22 : 34;
                ambMotes = Array.from({ length: count }, (_, i) => ({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: 2 + Math.random() * 4.2,
                    vx: (Math.random() - 0.5) * 0.28,
                    vy: -(0.14 + Math.random() * 0.32),
                    rot: Math.random() * Math.PI * 2,
                    vrot: (Math.random() - 0.5) * 0.014,
                    kind: i % 4, // 0,1: pollen/firefly | 2: matcha leaf | 3: soft blossom petal
                    ph: Math.random() * Math.PI * 2
                }));
            }
        };
        resizeAmb();
        window.addEventListener('resize', resizeAmb);
        window.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch') return;
            ambPtr.x = e.clientX; ambPtr.y = e.clientY; ambPtr.active = true;
        }, { passive: true });
        const clearAmbPtr = () => { ambPtr.active = false; };
        window.addEventListener('pointerleave', clearAmbPtr, { passive: true });
        window.addEventListener('pointerup', clearAmbPtr, { passive: true });
        window.addEventListener('pointercancel', clearAmbPtr, { passive: true });
        window.addEventListener('blur', clearAmbPtr, { passive: true });

        // Pre-bake reusable dark-mode firefly glow sprite (eliminates 1,300+ radialGradient allocs/sec)
        let fireflySprite = null;
        const getFireflySprite = () => {
            if (fireflySprite) return fireflySprite;
            const sp = document.createElement('canvas');
            sp.width = 64; sp.height = 64;
            const sctx = sp.getContext('2d');
            if (sctx) {
                const gr = sctx.createRadialGradient(32, 32, 2, 32, 32, 32);
                gr.addColorStop(0, 'rgba(248, 224, 152, 0.72)');
                gr.addColorStop(0.45, 'rgba(155, 197, 139, 0.26)');
                gr.addColorStop(1, 'rgba(248, 224, 152, 0)');
                sctx.fillStyle = gr;
                sctx.beginPath(); sctx.arc(32, 32, 32, 0, Math.PI * 2); sctx.fill();
            }
            fireflySprite = sp;
            return sp;
        };

        const shouldRunAmb = () => {
            if (!ambCtx || !ambCanvas || document.hidden) return false;
            if (document.body.classList.contains('calm-mode')) return false;
            const splashEl = document.getElementById('splash-screen');
            if (splashEl && splashEl.style.display !== 'none' && !splashEl.classList.contains('splash-hidden')) return false;
            if (document.getElementById('safe-lock-overlay') || document.getElementById('safe-sanctuary-modal') || document.querySelector('.safe-hub-overlay')) return false;
            const settingsEl = document.getElementById('settings-modal');
            if (settingsEl && settingsEl.classList.contains('show')) return false;
            const modalEl = document.getElementById('active-feature-container');
            return !(modalEl && modalEl.style.display === 'flex');
        };

        let lastAmbTs = 0;
        const stepAmb = (now = performance.now()) => {
            ambRaf = null;
            if (!shouldRunAmb()) { lastAmbTs = 0; return; }
            const dtScale = lastAmbTs ? Math.min(2.5, Math.max(0.2, (now - lastAmbTs) / 16.667)) : 1;
            lastAmbTs = now;
            const w = window.innerWidth || 390, h = window.innerHeight || 844;
            const isDark = document.body.classList.contains('dark-mode');
            ambCtx.clearRect(0, 0, w, h);
            const sp = isDark ? getFireflySprite() : null;

            for (let i = 0; i < ambMotes.length; i++) {
                const m = ambMotes[i];
                m.x += (m.vx + Math.sin(now * 0.0009 + m.ph) * 0.22) * dtScale;
                m.y += m.vy * dtScale;
                m.rot += m.vrot * dtScale;
                if (ambPtr.active) {
                    const dx = m.x - ambPtr.x, dy = m.y - ambPtr.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 110 && dist > 1) {
                        const push = (1 - dist / 110) * 0.45 * dtScale;
                        m.x += (dx / dist) * push;
                        m.y += (dy / dist) * push;
                    }
                }
                if (m.y < -14) { m.y = h + 14; m.x = Math.random() * w; }
                if (m.x < -14) m.x = w + 14;
                if (m.x > w + 14) m.x = -14;

                const glow = 0.42 + 0.58 * Math.sin(now * 0.0022 + m.ph);
                ambCtx.save();
                ambCtx.translate(m.x, m.y);
                ambCtx.rotate(m.rot);
                if (isDark && sp) {
                    const sz = m.r * 6.4;
                    ambCtx.globalAlpha = glow;
                    ambCtx.drawImage(sp, -sz / 2, -sz / 2, sz, sz);
                } else if (m.kind === 2) {
                    // Soft translucent matcha leaf drifting
                    ambCtx.fillStyle = `rgba(122, 159, 110, ${0.22 * glow})`;
                    ambCtx.beginPath(); ambCtx.ellipse(0, 0, m.r * 1.8, m.r * 0.85, 0, 0, Math.PI * 2); ambCtx.fill();
                } else if (m.kind === 3) {
                    // Delicate terracotta blush petal
                    ambCtx.fillStyle = `rgba(214, 125, 104, ${0.18 * glow})`;
                    ambCtx.beginPath();
                    ambCtx.moveTo(0, -m.r * 1.4);
                    ambCtx.quadraticCurveTo(m.r * 1.2, 0, 0, m.r * 1.4);
                    ambCtx.quadraticCurveTo(-m.r * 1.2, 0, 0, -m.r * 1.4);
                    ambCtx.fill();
                } else {
                    // Warm sunlit honey dust mote
                    ambCtx.fillStyle = `rgba(212, 163, 115, ${0.32 * glow})`;
                    ambCtx.beginPath(); ambCtx.arc(0, 0, m.r * 0.72, 0, Math.PI * 2); ambCtx.fill();
                }
                ambCtx.restore();
            }
            ambRaf = requestAnimationFrame(stepAmb);
        };

        let syncAmbFn = null;
        const syncAmbRunState = () => {
            if (shouldRunAmb()) {
                if (!ambRaf) { lastAmbTs = 0; ambRaf = requestAnimationFrame(stepAmb); }
            } else if (ambRaf) {
                cancelAnimationFrame(ambRaf);
                ambRaf = null;
                lastAmbTs = 0;
            }
        };
        syncAmbFn = syncAmbRunState;
        window.__safeSyncAtmosphere = syncAmbFn;

        document.addEventListener('visibilitychange', syncAmbRunState);
        if (typeof MutationObserver === 'function') {
            const attrObs = new MutationObserver(syncAmbRunState);
            const modalTarget = document.getElementById('active-feature-container');
            if (modalTarget) attrObs.observe(modalTarget, { attributes: true, attributeFilter: ['style'] });
            const splashTarget = document.getElementById('splash-screen');
            if (splashTarget) attrObs.observe(splashTarget, { attributes: true, attributeFilter: ['style', 'class'] });
            const settingsTarget = document.getElementById('settings-modal');
            if (settingsTarget) attrObs.observe(settingsTarget, { attributes: true, attributeFilter: ['class', 'style'] });
            attrObs.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true });
        }
        syncAmbRunState();
    };

    const syncAtmosphere = () => {
        if (typeof window !== 'undefined' && typeof window.__safeSyncAtmosphere === 'function') {
            window.__safeSyncAtmosphere();
        }
    };

    return Object.freeze({ burst, ripple, attachTilt, initHomeAtmosphere, syncAtmosphere, prefersReducedMotion });
})();
