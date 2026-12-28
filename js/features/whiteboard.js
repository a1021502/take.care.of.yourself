/*
 * Safe Space - Feature: Emotional Whiteboard (v3.0 Minimalist Entry Art Atelier)
 * Clean uncluttered first-entry UI with collapsible Canvas/Brush/Release drawers,
 * retaining 100% of tools: 10 brushes/stamps/eraser, 5 stamps, 6 symmetries, 4 Morandi palettes (40 colors),
 * 4 paper textures, 6 calming templates, 4 ritual endings, Art Gallery,
 * AND Painter Dough Spirit artwork stamped on exported keepsake PNGs!
 * 100% Bilingual (zh-TW / en). Zero color emoji.
 */

renderers.renderWhiteboard = (container) => {
    const GAL_KEY = 'safeSpaceArtGallery';
    const ico = (name, size = 13) => window.SafeUI.ico(name, size);
    const L = window.SafeUI.L;

    const PALETTES = [
        { name: L('抹茶森林', 'Matcha Forest'), colors: ['#5C5552', '#7A9F6E', '#9BC58B', '#58754F', '#D4A373', '#D67D68', '#6E8F9F', '#9B6E9F', '#B5A89C', '#FDFBF7'] },
        { name: L('日落奶茶', 'Sunset Latte'), colors: ['#6B4E3D', '#C97B63', '#E3A587', '#F2C879', '#D9B38C', '#A6634B', '#8C6D58', '#EBD8C3', '#7A8C72', '#FFFDF8'] },
        { name: L('星夜霧藍', 'Starry Mist'), colors: ['#2F3E4E', '#547A8C', '#7CA1B5', '#A8C4D4', '#7E7299', '#B5A5C9', '#E8C584', '#E6A995', '#DCE8E4', '#FFFFFF'] },
        { name: L('春櫻花語', 'Sakura Bloom'), colors: ['#6E545B', '#D98C9B', '#F0B8C3', '#FCE1E6', '#9BC58B', '#CFE3C8', '#E8C284', '#BFA8CF', '#8E857F', '#FFFDF9'] }
    ];

    const BRUSHES = [
        { id: 'watercolor', name: L('水彩', 'Watercolor') },
        { id: 'charcoal', name: L('炭筆', 'Charcoal') },
        { id: 'ribbon', name: L('絲帶書法', 'Ribbon') },
        { id: 'vine', name: L('植物藤蔓', 'Vine') },
        { id: 'neon', name: L('霓虹微光', 'Glow') },
        { id: 'crayon', name: L('蠟筆', 'Crayon') },
        { id: 'stardust', name: L('星塵', 'Stardust') },
        { id: 'splatter', name: L('潑墨', 'Splatter') },
        { id: 'stamp', name: L('印章', 'Stamp') },
        { id: 'eraser', name: L('橡皮擦', 'Eraser') }
    ];

    const STAMPS = [
        { id: 'dough', name: L('小麵糰', 'Dough') },
        { id: 'moon', name: L('彎月', 'Moon') },
        { id: 'cloud', name: L('蓬蓬雲', 'Cloud') },
        { id: 'flower', name: L('小雛菊', 'Daisy') },
        { id: 'star', name: L('微光星', 'Star') }
    ];

    const SYMMETRIES = [
        { id: '1', label: L('自由', 'Free') },
        { id: 'mirror', label: L('鏡像', 'Mirror') },
        { id: 'quad', label: L('四象限', 'Quad') },
        { id: '6', label: L('曼陀羅6', 'Mandala 6') },
        { id: '8', label: L('曼陀羅8', 'Mandala 8') },
        { id: '12', label: L('萬花筒12', 'Kaleido 12') }
    ];

    const PAPERS = [
        { id: 'ivory', label: L('米白畫紙', 'Ivory Paper') },
        { id: 'slate', label: L('深夜黑板', 'Slate Board') },
        { id: 'grid', label: L('抹茶方格', 'Matcha Grid') },
        { id: 'kraft', label: L('暖牛皮紙', 'Kraft Paper') }
    ];

    const TEMPLATES = [
        { id: 'none', name: L('無底稿', 'Blank'), svg: '' },
        {
            id: 'dough', name: L('打盹麵糰', 'Nap Dough'),
            svg: `<path d="M200 65 C135 65 82 110 82 195 C82 260 125 292 200 292 C275 292 318 260 318 195 C318 110 265 65 200 65 Z" stroke="currentColor" stroke-width="2.5" fill="none" stroke-dasharray="6 6"/><path d="M148 180 Q162 192 176 180 M224 180 Q238 192 252 180" stroke="currentColor" stroke-width="2.5" fill="none"/><path d="M186 218 Q200 230 214 218" stroke="currentColor" stroke-width="2.5" fill="none"/>`
        },
        {
            id: 'valley', name: L('山谷月色', 'Moon Valley'),
            svg: `<circle cx="295" cy="82" r="32" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="5 5"/><path d="M0 245 Q100 135 205 220 T400 210" stroke="currentColor" stroke-width="2.2" fill="none" stroke-dasharray="6 6"/><path d="M0 295 Q130 210 260 270 T400 260" stroke="currentColor" stroke-width="2.2" fill="none" stroke-dasharray="6 6"/>`
        },
        {
            id: 'botanical', name: L('植物葉脈', 'Botanical'),
            svg: `<path d="M200 310 C200 220 200 130 200 45" stroke="currentColor" stroke-width="2.2" fill="none" stroke-dasharray="5 5"/><path d="M200 260 C130 240 105 180 120 120 C165 135 192 190 200 260 Z" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="5 5"/><path d="M200 230 C270 210 295 150 280 90 C235 105 208 160 200 230 Z" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="5 5"/>`
        },
        {
            id: 'mandala', name: L('靜心曼陀羅', 'Mandala'),
            svg: `<circle cx="200" cy="160" r="36" stroke="currentColor" stroke-width="1.8" fill="none" stroke-dasharray="4 5"/><circle cx="200" cy="160" r="78" stroke="currentColor" stroke-width="1.8" fill="none" stroke-dasharray="5 5"/><circle cx="200" cy="160" r="118" stroke="currentColor" stroke-width="1.8" fill="none" stroke-dasharray="6 6"/>`
        },
        {
            id: 'teacup', name: L('安心茶杯', 'Calm Teacup'),
            svg: `<path d="M125 135 H275 V215 A75 68 0 0 1 125 215 Z" stroke="currentColor" stroke-width="2.2" fill="none" stroke-dasharray="6 6"/><path d="M275 155 C312 155 312 205 275 205" stroke="currentColor" stroke-width="2.2" fill="none" stroke-dasharray="5 5"/><path d="M170 112 Q182 90 170 68 M205 112 Q217 85 205 62 M240 112 Q252 92 240 72" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="4 5"/>`
        }
    ];

    let state = {
        brush: 'watercolor',
        stampId: 'dough',
        paletteIdx: 0,
        color: '#7A9F6E',
        size: 14,
        opacity: 0.9,
        symmetry: '1',
        paper: 'ivory',
        template: 'none',
        gallery: SafeStorage.getJSON(GAL_KEY, []),
        animatingRitual: false,
        openDrawer: null // null | 'canvas' | 'brush' | 'release'
    };

    let undoStack = [];
    let redoStack = [];
    let scratchNode = null;
    let fxRaf = null;
    let liveFxRaf = null;
    let liveSparks = [];
    let cursorPreview = { active: false, x: 0, y: 0 };
    let ritualTimer = null;
    let vineDist = 0;

    const hexToRgba = (hex, a) => {
        const h = hex.replace('#', '');
        const r = parseInt(h.substring(0, 2), 16);
        const g = parseInt(h.substring(2, 4), 16);
        const b = parseInt(h.substring(4, 6), 16);
        return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
    };

    const startScratchAudio = () => {
        if (scratchNode || !window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const src = ctx.createBufferSource();
        src.buffer = window.getSharedNoiseBuffer(2.0);
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.value = 0;
        src.connect(bp); bp.connect(g); g.connect(ctx.destination);
        src.start();
        scratchNode = { ctx, src, bp, g };
    };

    const modulateScratch = (speed) => {
        if (!scratchNode) return;
        const now = scratchNode.ctx.currentTime;
        scratchNode.g.gain.setTargetAtTime(Math.min(0.08, speed * 0.0045), now, 0.04);
        scratchNode.bp.frequency.setTargetAtTime(1100 + Math.min(1800, speed * 85), now, 0.05);
    };

    const stopScratchAudio = () => {
        if (!scratchNode) return;
        try {
            scratchNode.g.gain.setTargetAtTime(0, scratchNode.ctx.currentTime, 0.03);
            scratchNode.src.stop(scratchNode.ctx.currentTime + 0.08);
        } catch (e) {}
        scratchNode = null;
    };

    const playRitualSound = (kind) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = window.getSharedNoiseBuffer(2.0);
        const f = ctx.createBiquadFilter();
        const g = ctx.createGain();

        if (kind === 'rain') {
            f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 0.6;
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.11, now + 0.25);
            g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
            src.connect(f); f.connect(g); g.connect(ctx.destination);
            src.start(now); src.stop(now + 1.85);
        } else if (kind === 'ember') {
            f.type = 'lowpass'; f.frequency.value = 320;
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.14, now + 0.2);
            g.gain.exponentialRampToValueAtTime(0.001, now + 1.65);
            src.connect(f); f.connect(g); g.connect(ctx.destination);
            src.start(now); src.stop(now + 1.7);
        } else if (kind === 'shred') {
            f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 1.8;
            g.gain.setValueAtTime(0.16, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
            src.connect(f); f.connect(g); g.connect(ctx.destination);
            src.start(now); src.stop(now + 0.9);
        } else {
            f.type = 'bandpass';
            f.frequency.setValueAtTime(520, now);
            f.frequency.exponentialRampToValueAtTime(1850, now + 0.6);
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.12, now + 0.14);
            g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
            src.connect(f); f.connect(g); g.connect(ctx.destination);
            src.start(now); src.stop(now + 1.1);
        }
    };

    const setDrawer = (name) => {
        state.openDrawer = state.openDrawer === name ? null : name;
        ['canvas', 'brush', 'release'].forEach(k => {
            container.querySelector(`#wb-drawer-${k}`)?.classList.toggle('open', state.openDrawer === k);
            container.querySelector(`#wb-toggle-${k}`)?.classList.toggle('active', state.openDrawer === k);
        });
    };

    const COLOR_NAMES = {
        '#5C5552': L('暖咖炭色', 'Warm Espresso'), '#7A9F6E': L('抹茶鼠尾草', 'Matcha Sage'), '#9BC58B': L('嫩芽綠', 'Sprout Green'), '#58754F': L('森林深綠', 'Forest Moss'),
        '#D4A373': L('蜂蜜焦糖', 'Honey Caramel'), '#D67D68': L('赤陶暖橘', 'Terracotta'), '#6E8F9F': L('晨霧藍', 'Morning Mist'), '#9B6E9F': L('靜夜薰衣草', 'Evening Lavender'),
        '#B5A89C': L('暖石亞麻', 'Warm Linen'), '#FDFBF7': L('象牙米白', 'Ivory Paper'), '#6B4E3D': L('深焙可可', 'Dark Cocoa'), '#C97B63': L('紅土磚色', 'Clay Brick'),
        '#E3A587': L('蜜桃奶茶', 'Peach Latte'), '#F2C879': L('日落金黃', 'Sunset Gold'), '#D9B38C': L('燕麥奶色', 'Oat Milk'), '#A6634B': L('肉桂赭紅', 'Cinnamon'),
        '#8C6D58': L('胡桃木棕', 'Walnut'), '#EBD8C3': L('奶油米色', 'Cream Sand'), '#7A8C72': L('橄欖灰綠', 'Olive Grey'), '#FFFDF8': L('暖雪白', 'Warm White'),
        '#2F3E4E': L('深夜靛藍', 'Midnight Slate'), '#547A8C': L('冷霧海藍', 'Harbor Blue'), '#7CA1B5': L('晴空灰藍', 'Sky Slate'), '#A8C4D4': L('冰川淺藍', 'Glacier Mist'),
        '#7E7299': L('暮光紫', 'Dusk Violet'), '#B5A5C9': L('紫藤淡紫', 'Wisteria'), '#E8C584': L('星光香檳', 'Starlight Gold'), '#E6A995': L('晚霞珊瑚', 'Sunset Coral'),
        '#DCE8E4': L('薄荷晨霜', 'Mint Frost'), '#FFFFFF': L('純白', 'Pure White'), '#6E545B': L('梅果深棕', 'Plum Umber'), '#D98C9B': L('乾燥玫瑰', 'Dusty Rose'),
        '#F0B8C3': L('櫻花粉', 'Sakura Pink'), '#FCE1E6': L('淡雪櫻', 'Blush Petal'), '#CFE3C8': L('抹茶奶霜', 'Matcha Cream'), '#E8C284': L('杏仁暖黃', 'Apricot Gold'),
        '#BFA8CF': L('丁香淡紫', 'Lilac Mist'), '#8E857F': L('暖灰岩', 'Warm Stone'), '#FFFDF9': L('和紙白', 'Washi White')
    };

    const renderSwatches = () => {
        const wrap = container.querySelector('#wb-swatches');
        const pal = PALETTES[state.paletteIdx];
        if (!wrap) return;
        wrap.innerHTML = pal.colors.map((c, idx) => {
            const cName = COLOR_NAMES[c] || `${pal.name} #${idx + 1}`;
            const isAct = c === state.color;
            return `<button type="button" class="wb-swatch ${isAct ? 'active' : ''}" data-color="${c}" style="background:${c};" title="${cName}" aria-label="${cName}" aria-pressed="${isAct}"></button>`;
        }).join('');
        wrap.querySelectorAll('.wb-swatch').forEach(sw => {
            sw.onclick = () => {
                state.color = sw.dataset.color;
                if (state.brush === 'eraser') {
                    state.brush = 'watercolor';
                    syncBrushLabels();
                }
                wrap.querySelectorAll('.wb-swatch').forEach(s => {
                    const active = s === sw;
                    s.classList.toggle('active', active);
                    s.setAttribute('aria-pressed', String(active));
                });
            };
        });
    };

    const syncBrushLabels = () => {
        const cur = BRUSHES.find(b => b.id === state.brush) || BRUSHES[0];
        const lbl = container.querySelector('#wb-brush-lbl');
        if (lbl) lbl.textContent = cur.name;
        container.querySelectorAll('[data-brush]').forEach(b => b.classList.toggle('active', b.dataset.brush === state.brush));
        container.querySelector('#wb-stamp-bar')?.classList.toggle('open', state.brush === 'stamp');
    };

    const buildHTML = () => {
        const curBrush = BRUSHES.find(b => b.id === state.brush) || BRUSHES[0];
        container.innerHTML = `
            <div class="wb-app" id="wb-app">
                <!-- Minimalist Top Bar -->
                <div class="wb-topbar">
                    <div class="wb-bar-group">
                        <button class="wb-chip" id="wb-undo" title="${L('復原', 'Undo')}">${ico('undo', 13)}<span>${L('復原', 'Undo')}</span></button>
                        <button class="wb-chip" id="wb-redo" title="${L('重做', 'Redo')}">${ico('redo', 13)}</button>
                    </div>
                    <div class="wb-bar-group">
                        <button class="wb-chip" id="wb-toggle-canvas">${ico('sparkles', 12)}<span>${L('畫紙與對稱', 'Canvas & Symmetry')}</span></button>
                        <button class="wb-chip" id="wb-open-gal">${ico('book', 13)}<span id="wb-gal-cnt">${state.gallery.length}</span></button>
                    </div>
                </div>

                <!-- Collapsible Canvas / Symmetry / Template Drawer -->
                <div class="wb-drawer wb-drawer-top" id="wb-drawer-canvas">
                    <div class="wb-drawer-sec">
                        <div class="wb-drawer-lbl">${L('對稱與曼陀羅模式', 'Symmetry & Mandala')}</div>
                        <div class="wb-drawer-pills">
                            ${SYMMETRIES.map(s => `<button class="wb-chip ${s.id === state.symmetry ? 'active' : ''}" data-sym="${s.id}">${s.label}</button>`).join('')}
                        </div>
                    </div>
                    <div class="wb-drawer-sec">
                        <div class="wb-drawer-lbl">${L('畫紙材質', 'Paper Texture')}</div>
                        <div class="wb-drawer-pills">
                            ${PAPERS.map(p => `<button class="wb-chip ${p.id === state.paper ? 'active' : ''}" data-paper="${p.id}">${p.label}</button>`).join('')}
                        </div>
                    </div>
                    <div class="wb-drawer-sec">
                        <div class="wb-drawer-lbl">${L('靜心描繪底稿', 'Calming Tracing Guide')}</div>
                        <div class="wb-drawer-pills">
                            ${TEMPLATES.map(t => `<button class="wb-chip ${t.id === state.template ? 'active' : ''}" data-tpl="${t.id}">${t.name}</button>`).join('')}
                        </div>
                    </div>
                </div>

                <!-- Maximized Art Canvas -->
                <div class="wb-canvas-shell paper-ivory" id="wb-shell">
                    <div class="wb-blank-invite" id="wb-blank-invite" aria-hidden="true">${L('隨手畫下一筆，不用畫得好看', 'Make any mark — it does not need to be pretty')}</div>
                    <svg class="wb-guide-svg" id="wb-guide-svg" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet"></svg>
                    <canvas class="wb-canvas" id="wb-canvas"></canvas>
                    <canvas class="wb-live-fx" id="wb-live-fx"></canvas>
                    <div class="wb-fx-overlay" id="wb-fx-overlay"></div>
                </div>

                <!-- Collapsible Brush, Stamp, Size & Palette Drawer -->
                <div class="wb-drawer wb-drawer-bottom" id="wb-drawer-brush">
                    <div class="wb-drawer-sec">
                        <div class="wb-drawer-lbl">${L('畫筆與材質（10 款）', 'Brushes & Tools (10)')}</div>
                        <div class="wb-drawer-pills">
                            ${BRUSHES.map(b => `<button class="wb-chip ${b.id === state.brush ? 'active' : ''}" data-brush="${b.id}">${b.name}</button>`).join('')}
                        </div>
                    </div>
                    <div class="wb-stamp-bar" id="wb-stamp-bar">
                        <span class="wb-drawer-lbl">${L('點擊畫布蓋印：', 'Tap canvas to stamp:')}</span>
                        ${STAMPS.map(st => `<button class="wb-chip ${st.id === state.stampId ? 'active' : ''}" data-stamp="${st.id}">${st.name}</button>`).join('')}
                    </div>
                    <div class="wb-sliders-row">
                        <div class="wb-size-wrap">
                            <span>${L('筆觸', 'Size')}</span>
                            <input type="range" min="3" max="36" value="${state.size}" class="wb-size-slider" id="wb-size-slider" aria-label="${L('畫筆粗細', 'Brush size')}">
                        </div>
                        <div class="wb-size-wrap">
                            <span>${L('透明', 'Opacity')}</span>
                            <input type="range" min="0.2" max="1" step="0.05" value="${state.opacity}" class="wb-size-slider" id="wb-alpha-slider" aria-label="${L('畫筆透明度', 'Brush opacity')}">
                        </div>
                        <button class="wb-chip" id="wb-pal-cycle">${L('色盤：', 'Palette: ')}<span id="wb-pal-name">${PALETTES[0].name}</span></button>
                    </div>
                </div>

                <!-- Collapsible Release Rituals & Save Drawer -->
                <div class="wb-drawer wb-drawer-bottom" id="wb-drawer-release">
                    <div class="wb-drawer-lbl">${L('畫完後，選擇釋放情緒或珍藏這張作品', 'Choose a release ritual or save your keepsake')}</div>
                    <div class="wb-ritual-grid">
                        <button class="wb-ritual-btn" id="wb-rain-wash">${ico('rain', 13)}<span>${L('細雨洗淨', 'Rain Wash')}</span></button>
                        <button class="wb-ritual-btn ember" id="wb-ember-burn">${ico('flame', 13)}<span>${L('餘燼焚燒', 'Ember Burn')}</span></button>
                        <button class="wb-ritual-btn" id="wb-shredder">${ico('trash', 13)}<span>${L('碎紙宣洩', 'Shredder')}</span></button>
                        <button class="wb-ritual-btn" id="wb-paper-plane">${ico('send', 13)}<span>${L('折紙飛機', 'Paper Plane')}</span></button>
                        <button class="wb-ritual-btn primary" id="wb-save-art">${ico('download', 13)}<span>${L('珍藏並下載畫作 PNG', 'Save & Export Art PNG')}</span></button>
                    </div>
                </div>

                <!-- Streamlined Single-Row Bottom Dock -->
                <div class="wb-dock">
                    <button class="wb-chip" id="wb-toggle-brush">${ico('pencil', 12)}<span id="wb-brush-lbl">${curBrush.name}</span></button>
                    <div class="wb-swatches" id="wb-swatches"></div>
                    <button class="wb-chip primary" id="wb-toggle-release">${ico('sparkles', 12)}<span>${L('釋放 / 珍藏', 'Release / Save')}</span></button>
                </div>

                <!-- Art Gallery Overlay -->
                <div class="wb-overlay" id="wb-gal-overlay">
                    <div class="wb-ov-head">
                        <strong style="display:flex;align-items:center;gap:6px;">${ico('book', 16)}<span>${L('我的情緒小畫廊', 'My Emotion Art Gallery')}</span></strong>
                        <button class="wb-chip" id="wb-close-gal">${ico('close', 13)}<span>${L('回畫布', 'Back')}</span></button>
                    </div>
                    <div class="wb-gal-grid" id="wb-gal-grid"></div>
                </div>
            </div>
        `;
    };

    let canvas, ctx, liveCv, liveCtx, dpr = 1, W = 320, H = 260;
    let wbResizeObs = null;

    const resizeCanvasPreserve = () => {
        if (!canvas || !ctx) return;
        const nw = Math.max(260, Math.round(canvas.clientWidth || canvas.getBoundingClientRect().width || 320));
        const nh = Math.max(200, Math.round(canvas.clientHeight || canvas.getBoundingClientRect().height || 260));
        const pw = Math.round(nw * dpr);
        const ph = Math.round(nh * dpr);
        if (nw === W && nh === H && canvas.width === pw && canvas.height === ph) return;
        let prevSnap = null;
        if (canvas.width > 0 && canvas.height > 0) {
            prevSnap = document.createElement('canvas');
            prevSnap.width = canvas.width;
            prevSnap.height = canvas.height;
            prevSnap.getContext('2d').drawImage(canvas, 0, 0);
        }
        W = nw; H = nh;
        canvas.width = pw;
        canvas.height = ph;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (prevSnap) {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(prevSnap, 0, 0, pw, ph);
            ctx.restore();
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        if (liveCv && liveCtx) {
            liveCv.width = pw; liveCv.height = ph;
            liveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        updateGuideOverlay();
    };

    const initCanvas = () => {
        canvas = container.querySelector('#wb-canvas');
        liveCv = container.querySelector('#wb-live-fx');
        ctx = canvas.getContext('2d', { willReadFrequently: true });
        liveCtx = liveCv ? liveCv.getContext('2d') : null;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        W = Math.max(260, Math.round(canvas.clientWidth || canvas.getBoundingClientRect().width || 320));
        H = Math.max(200, Math.round(canvas.clientHeight || canvas.getBoundingClientRect().height || 260));
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (liveCv && liveCtx) {
            liveCv.width = Math.round(W * dpr); liveCv.height = Math.round(H * dpr);
            liveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        if (typeof ResizeObserver !== 'undefined') {
            wbResizeObs = new ResizeObserver(resizeCanvasPreserve);
            wbResizeObs.observe(canvas);
        }
        pushSnapshot();
    };

    let liveFxWasDirty = true;
    const wakeLiveFx = () => {
        if (destroyed || !liveCtx || liveFxRaf) return;
        const step = () => {
            liveFxRaf = null;
            if (destroyed) return;
            const hasWork = !document.hidden && (liveSparks.length > 0 || (cursorPreview.active && !state.animatingRitual));
            if (hasWork) {
                liveFxWasDirty = true;
                liveCtx.clearRect(0, 0, W, H);
                for (let i = liveSparks.length - 1; i >= 0; i--) {
                    const sp = liveSparks[i];
                    sp.x += sp.vx; sp.y += sp.vy; sp.life -= 0.025;
                    if (sp.life <= 0) { liveSparks.splice(i, 1); continue; }
                    liveCtx.save();
                    liveCtx.globalAlpha = sp.life;
                    liveCtx.fillStyle = sp.col;
                    liveCtx.beginPath(); liveCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); liveCtx.fill();
                    liveCtx.restore();
                }
                if (cursorPreview.active && !state.animatingRitual) {
                    const drawDot = (x, y, main) => {
                        liveCtx.strokeStyle = main ? state.color : hexToRgba(state.color, 0.45);
                        liveCtx.lineWidth = main ? 1.6 : 1.1;
                        liveCtx.beginPath();
                        liveCtx.arc(x, y, Math.max(4, state.size * 0.55), 0, Math.PI * 2);
                        liveCtx.stroke();
                    };
                    const px = cursorPreview.x, py = cursorPreview.y;
                    drawDot(px, py, true);
                    if (state.symmetry === 'mirror') drawDot(W - px, py, false);
                    else if (state.symmetry === 'quad') {
                        drawDot(W - px, py, false); drawDot(px, H - py, false); drawDot(W - px, H - py, false);
                    } else if (Number(state.symmetry) > 1) {
                        const n = Number(state.symmetry), cx = W / 2, cy = H / 2, dx = px - cx, dy = py - cy;
                        for (let i = 1; i < n; i++) {
                            const a = (i / n) * Math.PI * 2;
                            drawDot(cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a), false);
                        }
                    }
                }
                liveFxRaf = requestAnimationFrame(step);
            } else if (liveFxWasDirty) {
                liveCtx.clearRect(0, 0, W, H);
                liveFxWasDirty = false;
            }
        };
        liveFxRaf = requestAnimationFrame(step);
    };

    const pushSnapshot = () => {
        if (!canvas) return;
        // Resize-safe PNG data URL snapshot (survives orientation/viewport resize cleanly)
        undoStack.push(canvas.toDataURL('image/png'));
        if (undoStack.length > 14) undoStack.shift();
        redoStack = [];
    };

    const restoreSnapshot = (dataUrl) => {
        if (!ctx || !dataUrl) return;
        const img = new Image();
        img.onload = () => {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            ctx.restore();
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        img.src = dataUrl;
    };

    const updateGuideOverlay = () => {
        const svg = container.querySelector('#wb-guide-svg');
        if (!svg) return;
        const gw = Math.max(260, W || 400);
        const gh = Math.max(200, H || 320);
        const cx = gw / 2;
        const cy = gh / 2;
        const diag = Math.hypot(gw, gh);
        svg.setAttribute('viewBox', `0 0 ${gw} ${gh}`);
        let parts = '';
        if (state.symmetry === 'mirror') {
            parts += `<line x1="${cx.toFixed(1)}" y1="0" x2="${cx.toFixed(1)}" y2="${gh}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 6"/>`;
        } else if (state.symmetry === 'quad') {
            parts += `<line x1="${cx.toFixed(1)}" y1="0" x2="${cx.toFixed(1)}" y2="${gh}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 6"/>`;
            parts += `<line x1="0" y1="${cy.toFixed(1)}" x2="${gw}" y2="${cy.toFixed(1)}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 6"/>`;
        } else if (Number(state.symmetry) > 1) {
            const n = Number(state.symmetry);
            for (let i = 0; i < n; i++) {
                const ang = (i / n) * Math.PI * 2;
                parts += `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + Math.cos(ang) * diag).toFixed(1)}" y2="${(cy + Math.sin(ang) * diag).toFixed(1)}" stroke="currentColor" stroke-width="1" stroke-dasharray="4 6"/>`;
            }
            parts += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3" fill="currentColor"/>`;
        }
        const tpl = TEMPLATES.find(t => t.id === state.template);
        if (tpl && tpl.svg) {
            const sx = gw / 400;
            const sy = gh / 320;
            parts += `<g transform="scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${tpl.svg}</g>`;
        }
        svg.style.color = state.paper === 'slate' ? '#EDE8E4' : '#5C5552';
        svg.innerHTML = parts;
    };

    const drawStampAt = (x, y) => {
        const r = Math.max(12, state.size * 1.35);
        const col = state.color;
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = state.opacity;
        ctx.strokeStyle = col;
        ctx.fillStyle = hexToRgba(col, 0.22);
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (state.stampId === 'dough') {
            ctx.beginPath();
            ctx.moveTo(0, -r * 0.72);
            ctx.bezierCurveTo(r * 0.9, -r * 0.72, r * 0.95, r * 0.65, 0, r * 0.65);
            ctx.bezierCurveTo(-r * 0.95, r * 0.65, -r * 0.9, -r * 0.72, 0, -r * 0.72);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(-r * 0.28, 0, r * 0.09, 0, Math.PI * 2); ctx.arc(r * 0.28, 0, r * 0.09, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(0, r * 0.16, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        } else if (state.stampId === 'moon') {
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.72, 0.35 * Math.PI, 1.65 * Math.PI);
            ctx.arc(r * 0.3, 0, r * 0.56, 1.55 * Math.PI, 0.45 * Math.PI, true);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (state.stampId === 'cloud') {
            ctx.beginPath();
            ctx.arc(-r * 0.35, r * 0.1, r * 0.36, Math.PI * 0.5, Math.PI * 1.5);
            ctx.arc(0, -r * 0.18, r * 0.42, Math.PI, 0);
            ctx.arc(r * 0.38, r * 0.1, r * 0.34, Math.PI * 1.5, Math.PI * 0.5);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (state.stampId === 'flower') {
            for (let i = 0; i < 6; i++) {
                ctx.save();
                ctx.rotate((i / 6) * Math.PI * 2);
                ctx.beginPath(); ctx.ellipse(0, -r * 0.44, r * 0.22, r * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.restore();
            }
            ctx.fillStyle = '#F0C975';
            ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const rad = i % 2 === 0 ? r * 0.8 : r * 0.26;
                const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
                if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
                else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
    };

    const drawSegmentSingle = (x0, y0, x1, y1, speed, vineMeta = null) => {
        const sz = state.size;
        const col = state.color;
        const al = state.opacity;

        if (state.brush === 'eraser') {
            ctx.save();
            ctx.globalCompositeOperation = 'destination-out';
            ctx.strokeStyle = 'rgba(0,0,0,1)';
            ctx.lineWidth = sz * 1.45;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            ctx.restore();
            return;
        }

        if (state.brush === 'charcoal') {
            const dist = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
            const steps = Math.ceil(dist / 2.2);
            const dry = Math.max(0.28, 1 - speed * 0.025);
            ctx.fillStyle = hexToRgba(col, 0.35 * dry * al);
            for (let s = 0; s <= steps; s++) {
                const t = s / steps;
                const bx = x0 + (x1 - x0) * t, by = y0 + (y1 - y0) * t;
                const grains = Math.max(4, Math.floor(sz * 0.85));
                for (let g = 0; g < grains; g++) {
                    const ang = Math.random() * Math.PI * 2;
                    const rad = Math.random() * sz * 0.55;
                    ctx.fillRect(bx + Math.cos(ang) * rad, by + Math.sin(ang) * rad, 1.8, 1.8);
                }
            }
        } else if (state.brush === 'watercolor') {
            ctx.save();
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = hexToRgba(col, 0.13 * al);
            ctx.lineWidth = sz * 1.45;
            ctx.shadowColor = hexToRgba(col, 0.22 * al);
            ctx.shadowBlur = sz * 0.7;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            ctx.strokeStyle = hexToRgba(col, 0.18 * al);
            ctx.lineWidth = sz * 0.7;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            ctx.restore();
        } else if (state.brush === 'ribbon') {
            const nibX = Math.cos(0.7) * sz * 0.6;
            const nibY = Math.sin(0.7) * sz * 0.6;
            ctx.save();
            ctx.fillStyle = hexToRgba(col, 0.82 * al);
            ctx.beginPath();
            ctx.moveTo(x0 - nibX, y0 - nibY);
            ctx.lineTo(x0 + nibX, y0 + nibY);
            ctx.lineTo(x1 + nibX, y1 + nibY);
            ctx.lineTo(x1 - nibX, y1 - nibY);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        } else if (state.brush === 'vine') {
            ctx.save();
            ctx.strokeStyle = hexToRgba(col, 0.88 * al);
            ctx.lineWidth = Math.max(1.8, sz * 0.18);
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            if (vineMeta && vineMeta.leaf) {
                const ang = Math.atan2(y1 - y0, x1 - x0);
                const side = vineMeta.side;
                const leafLen = Math.max(6, sz * 0.62);
                ctx.translate(x1, y1);
                ctx.rotate(ang + side * 0.9);
                ctx.fillStyle = hexToRgba(col, 0.65 * al);
                ctx.beginPath();
                ctx.ellipse(leafLen * 0.55, 0, leafLen * 0.55, leafLen * 0.28, 0, 0, Math.PI * 2);
                ctx.fill();
                if (vineMeta.berry) {
                    ctx.fillStyle = '#F2C879';
                    ctx.beginPath(); ctx.arc(0, -side * 5, 3, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
        } else if (state.brush === 'neon') {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.shadowColor = col;
            ctx.shadowBlur = sz * 1.4;
            ctx.strokeStyle = hexToRgba(col, 0.55 * al);
            ctx.lineWidth = sz * 0.9;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            ctx.shadowBlur = 4;
            ctx.strokeStyle = hexToRgba('#FFFFFF', 0.85 * al);
            ctx.lineWidth = Math.max(2, sz * 0.28);
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            ctx.restore();
        } else if (state.brush === 'crayon') {
            ctx.save();
            ctx.strokeStyle = hexToRgba(col, 0.78 * al);
            ctx.lineCap = 'round';
            for (let k = 0; k < 3; k++) {
                const ox = (Math.random() - 0.5) * sz * 0.35;
                const oy = (Math.random() - 0.5) * sz * 0.35;
                ctx.lineWidth = Math.max(1.5, sz * 0.45);
                ctx.beginPath(); ctx.moveTo(x0 + ox, y0 + oy); ctx.lineTo(x1 + ox, y1 + oy); ctx.stroke();
            }
            ctx.restore();
        } else if (state.brush === 'stardust') {
            ctx.save();
            ctx.strokeStyle = hexToRgba(col, 0.7 * al);
            ctx.shadowColor = col; ctx.shadowBlur = 10;
            ctx.lineWidth = Math.max(2, sz * 0.28);
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
            if (Math.random() < 0.65) {
                const sx = x1 + (Math.random() - 0.5) * sz * 2.2;
                const sy = y1 + (Math.random() - 0.5) * sz * 2.2;
                const sr = 2 + Math.random() * 4.5;
                ctx.fillStyle = state.paper === 'slate' ? '#FFF8DC' : col;
                ctx.beginPath();
                ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.3, sy - sr * 0.3);
                ctx.lineTo(sx + sr, sy); ctx.lineTo(sx + sr * 0.3, sy + sr * 0.3);
                ctx.lineTo(sx, sy + sr); ctx.lineTo(sx - sr * 0.3, sy + sr * 0.3);
                ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.3, sy - sr * 0.3);
                ctx.closePath(); ctx.fill();
            }
            ctx.restore();
        } else if (state.brush === 'splatter') {
            ctx.save();
            ctx.fillStyle = hexToRgba(col, 0.72 * al);
            const drops = 3 + Math.min(9, Math.floor(speed * 0.4));
            for (let i = 0; i < drops; i++) {
                const rad = Math.random() * sz * (0.9 + speed * 0.05);
                const ang = Math.random() * Math.PI * 2;
                ctx.beginPath();
                ctx.arc(x1 + Math.cos(ang) * rad, y1 + Math.sin(ang) * rad, 1.2 + Math.random() * sz * 0.26, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    };

    const applySymmetryAction = (x0, y0, x1, y1, speed, isStamp = false) => {
        const cx = W / 2, cy = H / 2;
        let vineMeta = null;
        if (!isStamp && state.brush === 'vine') {
            vineDist += Math.hypot(x1 - x0, y1 - y0);
            if (vineDist > Math.max(16, state.size * 1.4)) {
                vineDist = 0;
                vineMeta = { leaf: true, side: Math.random() > 0.5 ? 1 : -1, berry: Math.random() < 0.34 };
            }
        }
        const doIt = (ax0, ay0, ax1, ay1) => isStamp ? drawStampAt(ax0, ay0) : drawSegmentSingle(ax0, ay0, ax1, ay1, speed, vineMeta);

        if (state.symmetry === '1') {
            doIt(x0, y0, x1, y1);
        } else if (state.symmetry === 'mirror') {
            doIt(x0, y0, x1, y1);
            doIt(W - x0, y0, W - x1, y1);
        } else if (state.symmetry === 'quad') {
            doIt(x0, y0, x1, y1);
            doIt(W - x0, y0, W - x1, y1);
            doIt(x0, H - y0, x1, H - y1);
            doIt(W - x0, H - y0, W - x1, H - y1);
        } else {
            const n = Number(state.symmetry) || 6;
            const dx0 = x0 - cx, dy0 = y0 - cy;
            const dx1 = x1 - cx, dy1 = y1 - cy;
            for (let i = 0; i < n; i++) {
                const ang = (i / n) * Math.PI * 2;
                const c = Math.cos(ang), s = Math.sin(ang);
                doIt(cx + dx0 * c - dy0 * s, cy + dx0 * s + dy0 * c, cx + dx1 * c - dy1 * s, cy + dx1 * s + dy1 * c);
            }
        }
    };

    const runRainWash = () => {
        setDrawer(null);
        if (state.animatingRitual) return;
        state.animatingRitual = true;
        playRitualSound('rain');
        const fx = container.querySelector('#wb-fx-overlay');
        fx.innerHTML = Array.from({ length: 24 }, (_, i) =>
            `<div class="wb-raindrop" style="left:${Math.random() * 100}%; animation-delay:${(i * 0.05).toFixed(2)}s;"></div>`
        ).join('');

        let elapsed = 0, lastTs = 0;
        const bleed = (now) => {
            const dtScale = lastTs ? Math.min(2, Math.max(0.4, (now - lastTs) / 16.67)) : 1;
            lastTs = now;
            elapsed += dtScale;
            ctx.save();
            ctx.globalAlpha = Math.pow(0.91, dtScale);
            ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 4 * dtScale, W, H);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = `rgba(0,0,0,${(0.065 * dtScale).toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
            ctx.restore();

            if (elapsed < 50) fxRaf = requestAnimationFrame(bleed);
            else {
                ctx.clearRect(0, 0, W, H); fx.innerHTML = '';
                state.animatingRitual = false; pushSnapshot();
            }
        };
        fxRaf = requestAnimationFrame(bleed);
    };

    const runEmberBurn = () => {
        setDrawer(null);
        if (state.animatingRitual) return;
        state.animatingRitual = true;
        playRitualSound('ember');
        const embers = Array.from({ length: 55 }, () => ({
            x: Math.random() * W,
            y: H * (0.4 + Math.random() * 0.6),
            vx: (Math.random() - 0.5) * 1.4,
            vy: -(1.5 + Math.random() * 3.2),
            r: 1.5 + Math.random() * 3.2,
            life: 1
        }));

        let elapsed = 0, lastTs = 0;
        const burn = (now) => {
            const dtScale = lastTs ? Math.min(2, Math.max(0.4, (now - lastTs) / 16.67)) : 1;
            lastTs = now;
            elapsed += dtScale;
            ctx.save();
            ctx.globalAlpha = Math.pow(0.9, dtScale);
            ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, -2.5 * dtScale, W, H);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = `rgba(0,0,0,${(0.06 * dtScale).toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
            ctx.restore();

            ctx.save();
            embers.forEach(e => {
                e.x += (e.vx + Math.sin(elapsed * 0.1 + e.y * 0.05) * 0.5) * dtScale;
                e.y += e.vy * dtScale;
                e.life -= 0.017 * dtScale;
                if (e.life > 0) {
                    ctx.fillStyle = e.life > 0.5 ? `rgba(244, 180, 92, ${e.life})` : `rgba(214, 112, 82, ${e.life})`;
                    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
                }
            });
            ctx.restore();

            if (elapsed < 58) fxRaf = requestAnimationFrame(burn);
            else {
                ctx.clearRect(0, 0, W, H);
                state.animatingRitual = false; pushSnapshot();
            }
        };
        fxRaf = requestAnimationFrame(burn);
    };

    const runShredder = () => {
        setDrawer(null);
        if (state.animatingRitual) return;
        state.animatingRitual = true;
        playRitualSound('shred');
        window.triggerHaptic?.([25, 25, 25]);
        const fx = container.querySelector('#wb-fx-overlay');
        const snapUrl = canvas.toDataURL('image/png');
        ctx.clearRect(0, 0, W, H);

        const strips = 14;
        const bgCol = state.paper === 'slate' ? '#262422' : state.paper === 'kraft' ? '#EFE3CE' : '#FDFBF7';
        fx.innerHTML = `<div class="wb-shred-bar"></div>` + Array.from({ length: strips }, (_, i) => {
            const pct = 100 / strips;
            const left = i * pct;
            const bgPosX = (i / (strips - 1)) * 100;
            const rot1 = (i % 2 === 0 ? 1 : -1) * (1 + Math.random() * 2);
            const rot2 = rot1 * 2.8;
            const delay = (i % 3) * 0.05 + Math.random() * 0.08;
            return `<div class="wb-shred-strip" style="left:${left.toFixed(2)}%;width:${(pct + 0.3).toFixed(2)}%;background-color:${bgCol};background-image:url(${snapUrl});background-size:${W}px ${H}px;background-position:${bgPosX.toFixed(1)}% 0;animation-delay:${delay.toFixed(2)}s;--sr:${rot1.toFixed(1)}deg;--sr2:${rot2.toFixed(1)}deg;"></div>`;
        }).join('');

        ritualTimer = setTimeout(() => {
            fx.innerHTML = '';
            state.animatingRitual = false;
            pushSnapshot();
        }, 1400);
    };

    const runPaperPlaneRelease = () => {
        setDrawer(null);
        if (state.animatingRitual) return;
        state.animatingRitual = true;
        playRitualSound('plane');
        const shell = container.querySelector('#wb-shell');
        const fx = container.querySelector('#wb-fx-overlay');
        shell.style.transform = 'scale(0.88)';
        shell.style.opacity = '0.35';

        fx.innerHTML = `<div class="wb-plane-fly"><svg width="88" height="88" viewBox="0 0 64 64" fill="none"><path d="M56 10L8 29l17 8 8 17L56 10Z" fill="#FDFBF7" stroke="#5C5552" stroke-width="2.4" stroke-linejoin="round"/><path d="M25 37L56 10M25 37l4 11 5-6" stroke="#7A9F6E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
        window.SafeFX?.burst(shell, { count: 16, shape: ['star', 'petal'], colors: ['#7A9F6E', '#D4A373', '#F4DC9A'], speed: 4.5 });

        ritualTimer = setTimeout(() => {
            ctx.clearRect(0, 0, W, H);
            shell.style.transform = '';
            shell.style.opacity = '';
            fx.innerHTML = '';
            state.animatingRitual = false;
            pushSnapshot();
        }, 1250);
    };

    const paintPaperSurface = (targetCtx, x, y, w, h) => {
        targetCtx.fillStyle = state.paper === 'slate' ? '#262422' : state.paper === 'kraft' ? '#EFE3CE' : '#FDFBF7';
        targetCtx.fillRect(x, y, w, h);
        if (state.paper === 'grid') {
            targetCtx.save();
            targetCtx.strokeStyle = 'rgba(122, 159, 110, 0.16)';
            targetCtx.lineWidth = 1;
            const step = Math.max(16, Math.round(w / 20));
            for (let gx = x + step; gx < x + w; gx += step) {
                targetCtx.beginPath(); targetCtx.moveTo(gx, y); targetCtx.lineTo(gx, y + h); targetCtx.stroke();
            }
            for (let gy = y + step; gy < y + h; gy += step) {
                targetCtx.beginPath(); targetCtx.moveTo(x, gy); targetCtx.lineTo(x + w, gy); targetCtx.stroke();
            }
            targetCtx.restore();
        }
    };

    const compositeArtworkDataURL = () => {
        const pad = Math.round(28 * dpr);
        const foot = Math.round(92 * dpr);
        const out = document.createElement('canvas');
        out.width = canvas.width + pad * 2;
        out.height = canvas.height + pad + foot;
        const octx = out.getContext('2d');

        // Warm gallery mat card background
        octx.fillStyle = '#FCFAF7';
        octx.fillRect(0, 0, out.width, out.height);

        // Outer botanical border frame
        octx.strokeStyle = '#4E6E44';
        octx.lineWidth = Math.max(2, Math.round(2.5 * dpr));
        octx.strokeRect(Math.round(10 * dpr), Math.round(10 * dpr), out.width - Math.round(20 * dpr), out.height - Math.round(20 * dpr));

        // Artwork surface & subtle Artist Dough watermark behind transparent brush areas
        paintPaperSurface(octx, pad, pad, canvas.width, canvas.height);

        if (window.SafeCanvasExport?.drawDoughSpirit) {
            octx.save();
            octx.beginPath();
            octx.rect(pad, pad, canvas.width, canvas.height);
            octx.clip();
            window.SafeCanvasExport.drawDoughSpirit(octx, pad + canvas.width * 0.5, pad + canvas.height * 0.52, Math.min(canvas.width, canvas.height) * 0.38, 'artist', state.paper === 'slate' ? 0.08 : 0.06);
            octx.restore();
        }

        octx.drawImage(canvas, pad, pad);
        octx.strokeStyle = 'rgba(92, 85, 82, 0.18)';
        octx.lineWidth = Math.max(1.5, dpr);
        octx.strokeRect(pad, pad, canvas.width, canvas.height);

        // Bottom museum label + Artist Dough Spirit companion illustration (responsive to DPR/width)
        const d = new Date();
        const dateStr = `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
        const badgeR = Math.round(28 * dpr);
        const maxTextW = Math.max(120, out.width - pad * 2 - badgeR * 2 - Math.round(18 * dpr));
        octx.fillStyle = '#4E6B46';
        octx.font = `800 ${Math.round(16 * dpr)}px "Zen Maru Gothic", sans-serif`;
        octx.fillText(L('平安空間 · 情緒藝術工坊', 'SAFE SPACE · EMOTION CANVAS'), pad + 4, out.height - Math.round(46 * dpr), maxTextW);
        octx.fillStyle = '#756E6A';
        octx.font = `600 ${Math.round(12 * dpr)}px "Zen Maru Gothic", sans-serif`;
        octx.fillText(L(`手繪紀念畫卡 · ${dateStr}`, `Hand-Painted Keepsake · ${dateStr}`), pad + 4, out.height - Math.round(24 * dpr), maxTextW);

        if (window.SafeCanvasExport?.drawDoughSpirit) {
            window.SafeCanvasExport.drawDoughSpirit(octx, out.width - pad - badgeR, out.height - Math.round(44 * dpr), badgeR, 'artist', 0.96);
        }
        return out.toDataURL('image/png');
    };

    const renderGallery = () => {
        const grid = container.querySelector('#wb-gal-grid');
        const cnt = container.querySelector('#wb-gal-cnt');
        if (cnt) cnt.textContent = state.gallery.length;
        if (!grid) return;
        if (state.gallery.length === 0) {
            grid.innerHTML = `<div style="grid-column:span 2;text-align:center;padding:48px 16px;color:var(--wb-sub);">${ico('pencil', 34)}<div style="margin-top:8px;">${L('畫廊還是空的，畫完點右下「釋放 / 珍藏」即可收藏作品', 'Your gallery is empty. Tap "Release / Save" to keep an artwork.')}</div></div>`;
            return;
        }
        grid.innerHTML = state.gallery.map((g, i) => {
            const safeThumb = (typeof isSafeImageUrl === 'function' && isSafeImageUrl(g.thumb)) ? escapeHTML(g.thumb) : '';
            return `
            <div class="wb-gal-card">
                <img src="${safeThumb}" alt="${L('情緒畫作', 'Emotion Artwork')}" data-dl-g="${i}" style="cursor:pointer;" title="${L('點擊下載高解析原圖', 'Tap to download full-resolution PNG')}">
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.72rem;color:var(--wb-sub);">
                    <span>${escapeHTML(g.date || '')}</span>
                    <button type="button" class="wb-chip" style="padding:2px 6px;" data-del-g="${i}" aria-label="${L('刪除畫作', 'Delete artwork')}">${ico('trash', 12)}</button>
                </div>
            </div>`;
        }).join('');
        grid.querySelectorAll('[data-dl-g]').forEach(imgEl => {
            imgEl.setAttribute('role', 'button');
            imgEl.setAttribute('tabindex', '0');
            const dl = async () => {
                const item = state.gallery[parseInt(imgEl.dataset.dlG, 10)];
                if (!item) return;
                let src = item.thumb;
                if (item.mediaKey && window.SafeMediaDB) {
                    const hi = await window.SafeMediaDB.get(item.mediaKey);
                    if (hi) src = hi;
                }
                window.SafeCanvasExport?.savePNG(src, `safe-space-art-${item.id || Date.now()}.png`, { title: L('情緒藝術作品', 'Emotion Art Keepsake') });
            };
            imgEl.onclick = dl;
            imgEl.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); dl(); }
            });
        });
        grid.querySelectorAll('[data-del-g]').forEach(btn => {
            btn.onclick = () => {
                const removed = state.gallery.splice(parseInt(btn.dataset.delG, 10), 1)[0];
                if (removed && removed.mediaKey && window.SafeMediaDB) window.SafeMediaDB.del(removed.mediaKey);
                SafeStorage.setJSON(GAL_KEY, state.gallery);
                renderGallery();
            };
        });
    };

    const bindEvents = () => {
        let drawing = false, lastX = 0, lastY = 0;
        const getPt = (e) => {
            const r = canvas.getBoundingClientRect();
            return {
                x: (e.clientX - r.left) * (W / Math.max(1, r.width)),
                y: (e.clientY - r.top) * (H / Math.max(1, r.height))
            };
        };

        canvas.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            if (state.openDrawer) setDrawer(null);
            if (state.animatingRitual) return;
            const invite = container.querySelector('#wb-blank-invite');
            if (invite) invite.classList.add('hidden');
            e.preventDefault(); window.resumeAudioContext?.();
            const pt = getPt(e);
            if (state.brush === 'stamp') {
                applySymmetryAction(pt.x, pt.y, pt.x, pt.y, 0, true);
                pushSnapshot();
                window.triggerHaptic?.(10);
                return;
            }
            drawing = true; vineDist = 0;
            canvas.setPointerCapture?.(e.pointerId);
            lastX = pt.x; lastY = pt.y;
            applySymmetryAction(pt.x, pt.y, pt.x + 0.2, pt.y + 0.2, 2, false);
            if (state.brush === 'charcoal' || state.brush === 'crayon') startScratchAudio();
        });

        canvas.addEventListener('pointermove', (e) => {
            const pt = getPt(e);
            // Only show persistent hover cursor ring for mouse/pen; touch leaves no pointerleave so never spin 60fps idle!
            if (e.pointerType !== 'touch') {
                cursorPreview.active = true;
                cursorPreview.x = pt.x; cursorPreview.y = pt.y;
                wakeLiveFx();
            }
            if (!drawing || state.animatingRitual) return;
            e.preventDefault();
            const speed = Math.hypot(pt.x - lastX, pt.y - lastY);
            applySymmetryAction(lastX, lastY, pt.x, pt.y, speed, false);
            if (!window.SafeFX?.prefersReducedMotion?.() && (state.brush === 'stardust' || state.brush === 'neon' || state.brush === 'vine') && liveSparks.length < 45 && Math.random() < 0.45) {
                liveSparks.push({
                    x: pt.x + (Math.random() - 0.5) * 14, y: pt.y + (Math.random() - 0.5) * 14,
                    vx: (Math.random() - 0.5) * 0.9, vy: -(0.5 + Math.random() * 1.1),
                    r: 1.6 + Math.random() * 2.2, col: state.brush === 'neon' ? '#FFF8DC' : state.color, life: 1
                });
            }
            if (scratchNode) modulateScratch(speed);
            lastX = pt.x; lastY = pt.y;
        });
        canvas.addEventListener('pointerleave', () => { cursorPreview.active = false; wakeLiveFx(); });

        const endDraw = (e) => {
            if (e && e.pointerType === 'touch') {
                cursorPreview.active = false;
                wakeLiveFx();
            }
            if (!drawing) return;
            drawing = false;
            window.SafeUI?.safeReleasePointer(canvas, e && e.pointerId);
            stopScratchAudio();
            pushSnapshot();
        };
        canvas.addEventListener('pointerup', endDraw);
        canvas.addEventListener('pointercancel', endDraw);

        // Collapsible Drawers
        container.querySelector('#wb-toggle-canvas').onclick = () => setDrawer('canvas');
        container.querySelector('#wb-toggle-brush').onclick = () => setDrawer('brush');
        container.querySelector('#wb-toggle-release').onclick = () => setDrawer('release');

        container.querySelectorAll('[data-sym]').forEach(btn => {
            btn.onclick = () => {
                state.symmetry = btn.dataset.sym;
                container.querySelectorAll('[data-sym]').forEach(b => b.classList.toggle('active', b === btn));
                updateGuideOverlay();
            };
        });

        container.querySelectorAll('[data-paper]').forEach(btn => {
            btn.onclick = () => {
                state.paper = btn.dataset.paper;
                container.querySelectorAll('[data-paper]').forEach(b => b.classList.toggle('active', b === btn));
                container.querySelector('#wb-shell').className = `wb-canvas-shell paper-${state.paper}`;
                updateGuideOverlay();
            };
        });

        container.querySelectorAll('[data-tpl]').forEach(btn => {
            btn.onclick = () => {
                state.template = btn.dataset.tpl;
                container.querySelectorAll('[data-tpl]').forEach(b => b.classList.toggle('active', b === btn));
                updateGuideOverlay();
            };
        });

        container.querySelector('#wb-undo').onclick = () => {
            if (state.animatingRitual || undoStack.length <= 1) return;
            redoStack.push(undoStack.pop());
            restoreSnapshot(undoStack[undoStack.length - 1]);
        };
        container.querySelector('#wb-redo').onclick = () => {
            if (state.animatingRitual || redoStack.length === 0) return;
            const snap = redoStack.pop();
            undoStack.push(snap);
            restoreSnapshot(snap);
        };

        container.querySelectorAll('[data-brush]').forEach(btn => {
            btn.onclick = () => {
                state.brush = btn.dataset.brush;
                syncBrushLabels();
            };
        });
        container.querySelectorAll('[data-stamp]').forEach(btn => {
            btn.onclick = () => {
                state.stampId = btn.dataset.stamp;
                container.querySelectorAll('[data-stamp]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });

        container.querySelector('#wb-pal-cycle').onclick = () => {
            state.paletteIdx = (state.paletteIdx + 1) % PALETTES.length;
            const pal = PALETTES[state.paletteIdx];
            const pn = container.querySelector('#wb-pal-name');
            if (pn) pn.textContent = pal.name;
            state.color = pal.colors[1];
            renderSwatches();
        };

        container.querySelector('#wb-size-slider').oninput = (e) => { state.size = Number(e.target.value); };
        container.querySelector('#wb-alpha-slider').oninput = (e) => { state.opacity = parseFloat(e.target.value); };

        container.querySelector('#wb-rain-wash').onclick = runRainWash;
        container.querySelector('#wb-ember-burn').onclick = runEmberBurn;
        container.querySelector('#wb-shredder').onclick = runShredder;
        container.querySelector('#wb-paper-plane').onclick = runPaperPlaneRelease;

        container.querySelector('#wb-save-art').onclick = () => {
            setDrawer(null);
            const dataUrl = compositeArtworkDataURL();
            const d = new Date();
            const thumbCanvas = document.createElement('canvas');
            thumbCanvas.width = 320; thumbCanvas.height = 240;
            const tctx = thumbCanvas.getContext('2d');
            paintPaperSurface(tctx, 0, 0, 320, 240);
            tctx.drawImage(canvas, 0, 0, 320, 240);
            const artId = Date.now();
            const mediaKey = `wb_art_${artId}`;
            if (window.SafeMediaDB) window.SafeMediaDB.put(mediaKey, dataUrl);
            state.gallery.unshift({
                id: artId,
                mediaKey,
                date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`,
                thumb: thumbCanvas.toDataURL('image/jpeg', 0.72)
            });
            while (state.gallery.length > 14) {
                const evicted = state.gallery.pop();
                if (evicted && evicted.mediaKey && window.SafeMediaDB) window.SafeMediaDB.del(evicted.mediaKey);
            }
            while (state.gallery.length > 0 && !SafeStorage.setJSON(GAL_KEY, state.gallery)) {
                const evicted = state.gallery.pop();
                if (evicted && evicted.mediaKey && window.SafeMediaDB) window.SafeMediaDB.del(evicted.mediaKey);
            }
            container.querySelector('#wb-gal-cnt').textContent = state.gallery.length;
            window.SafeSanctuary?.recordActivity({ featureId: 'whiteboard', labelZh: '情緒塗鴉表達', labelEn: 'Emotion Canvas Release', dewdrops: 2 });
            window.SafeCanvasExport.savePNG(dataUrl, `safe-space-art-${Date.now()}.png`, { title: L('情緒藝術作品', 'Emotion Art Keepsake') });
        };

        const galOv = container.querySelector('#wb-gal-overlay');
        container.querySelector('#wb-open-gal').onclick = () => { setDrawer(null); renderGallery(); galOv.classList.add('open'); };
        container.querySelector('#wb-close-gal').onclick = () => galOv.classList.remove('open');

        window.currentFeatureBack = () => {
            if (galOv.classList.contains('open')) { galOv.classList.remove('open'); return true; }
            if (state.openDrawer) { setDrawer(null); return true; }
            return false;
        };
    };

    let destroyed = false;
    let bootRaf = null;
    window.currentFeatureCleanup = () => {
        destroyed = true;
        if (bootRaf) cancelAnimationFrame(bootRaf);
        stopScratchAudio();
        if (fxRaf) cancelAnimationFrame(fxRaf);
        if (liveFxRaf) cancelAnimationFrame(liveFxRaf);
        if (wbResizeObs) { try { wbResizeObs.disconnect(); } catch (e) {} wbResizeObs = null; }
        clearTimeout(ritualTimer);
    };

    buildHTML();
    renderSwatches();
    bootRaf = requestAnimationFrame(() => {
        bootRaf = null;
        if (destroyed || !container.querySelector('#wb-canvas')) return;
        initCanvas();
        updateGuideOverlay();
        bindEvents();
    });
};
