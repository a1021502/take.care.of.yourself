/*
 * Safe Space - Feature: Questions Guide (20x Visual & Bilingual Edition)
 * - 5 Scenic Illustrated Counseling Journeys with per-route animated Canvas worlds
 * - Expanded Worry Monster Builder (12 shapes x 10 colors x 10 faces x 10 props) + Freehand Draw-Your-Own Monster Canvas!
 * - Route 5 (Future Capsule Letter): Choose delay presets or exact date/time + recipient email +
 *   1-tap native Phone Calendar Alarm (.ics with VALARM) + Browser Notification + mailto: draft + Live Countdown Vault
 * - Full 100% Bilingual (zh-TW / en) + Dough Spirit Illustrated Scroll PNG Export
 */

renderers.renderQuestions = (container) => {
    const STORAGE_KEY = 'safeSpaceQuestionsLogs';
    const FUTURE_KEY = 'safeSpaceFutureLettersV1';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;

    // Lazy-loaded static data bank (./js/data/questions-routes-bank.json)
    const QN_BANK = (window.SafeData && window.SafeData.get('questions')) || {};
    const STRENGTH_PEBBLES = QN_BANK.strengthPebbles || [];

    // Scenic hand-drawn route banner SVGs (zero emoji!)
    const ROUTE_SCENES = {
        miracle: `<svg viewBox="0 0 240 76" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs><linearGradient id="qns1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDF4DC"/><stop offset="55%" stop-color="#DCECD8"/><stop offset="100%" stop-color="#9BBFA1"/></linearGradient></defs>
            <rect width="240" height="76" fill="url(#qns1)"/>
            <circle cx="182" cy="26" r="18" fill="#F6DC93" opacity="0.88"/>
            <circle cx="182" cy="26" r="28" fill="#F6DC93" opacity="0.22"/>
            <path d="M0 48 Q55 34 115 46 T240 44 L240 76 L0 76 Z" fill="#7A9F6E" opacity="0.34"/>
            <path d="M0 56 Q70 50 135 58 T240 54 L240 76 L0 76 Z" fill="#6E8F9F" opacity="0.45"/>
            <path d="M18 65 Q52 61 84 65 M138 64 Q175 60 218 64" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
            <g transform="translate(56 26) scale(0.42)">
                <path d="M50 15C30 15 10 30 10 60C10 85 25 95 50 95C75 95 90 85 90 60C90 30 70 15 50 15Z" fill="#FFFFFF" stroke="#5C5552" stroke-width="3.2"/>
                <circle cx="36" cy="54" r="3.6" fill="#5C5552"/><circle cx="64" cy="54" r="3.6" fill="#5C5552"/>
                <circle cx="27" cy="62" r="4.5" fill="#FFD1DC"/><circle cx="73" cy="62" r="4.5" fill="#FFD1DC"/>
                <path d="M44 66 Q50 72 56 66" stroke="#5C5552" stroke-width="2.6" stroke-linecap="round"/>
            </g>
            <ellipse cx="77" cy="65" rx="22" ry="4" fill="#9BC58B" stroke="#58754F" stroke-width="1.3"/>
        </svg>`,
        externalize: `<svg viewBox="0 0 240 76" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs><linearGradient id="qns2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E7EFF3"/><stop offset="100%" stop-color="#D5E2E8"/></linearGradient></defs>
            <rect width="240" height="76" fill="url(#qns2)"/>
            <rect x="0" y="56" width="240" height="20" fill="#E8DCCB"/>
            <line x1="0" y1="56" x2="240" y2="56" stroke="#C5B39E" stroke-width="1.4"/>
            <path d="M118 0 L118 18" stroke="#8C7A68" stroke-width="1.8"/>
            <path d="M104 26 Q118 14 132 26 Z" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.5"/>
            <polygon points="104,26 132,26 154,64 82,64" fill="#F4DC9A" opacity="0.2"/>
            <!-- Left cozy chair & Dough -->
            <rect x="26" y="42" width="46" height="20" rx="7" fill="#A9C99E" stroke="#58754F" stroke-width="1.5"/>
            <g transform="translate(33 21) scale(0.34)">
                <path d="M50 15C30 15 10 30 10 60C10 85 25 95 50 95C75 95 90 85 90 60C90 30 70 15 50 15Z" fill="#FFFFFF" stroke="#5C5552" stroke-width="3.5"/>
                <circle cx="36" cy="54" r="3.8" fill="#5C5552"/><circle cx="64" cy="54" r="3.8" fill="#5C5552"/>
                <path d="M44 67 Q50 71 56 67" stroke="#5C5552" stroke-width="2.6" stroke-linecap="round"/>
            </g>
            <!-- Right sofa & quirky visitor monster -->
            <rect x="164" y="44" width="52" height="18" rx="6" fill="#E5CBB0" stroke="#8C6D46" stroke-width="1.5"/>
            <path d="M178 46 C172 46 171 36 177 33 C175 24 186 19 193 24 C200 18 211 22 210 31 C216 34 216 45 208 46 Z" fill="#E3D9EC" stroke="#7B5C87" stroke-width="1.6"/>
            <circle cx="187" cy="34" r="2" fill="#7B5C87"/><circle cx="198" cy="34" r="2" fill="#7B5C87"/>
            <path d="M189 40 Q193 37 196 40" stroke="#7B5C87" stroke-width="1.5"/>
        </svg>`,
        exceptions: `<svg viewBox="0 0 240 76" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs><linearGradient id="qns3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FBF3DF"/><stop offset="100%" stop-color="#E7D8B6"/></linearGradient></defs>
            <rect width="240" height="76" fill="url(#qns3)"/>
            <circle cx="120" cy="34" r="46" fill="#F4DC9A" opacity="0.34"/>
            <path d="M0 54 Q60 44 125 52 T240 48 L240 76 L0 76 Z" fill="#C9A24B" opacity="0.28"/>
            <ellipse cx="66" cy="58" rx="18" ry="10" fill="#CFE3C8" stroke="#58754F" stroke-width="1.5"/>
            <ellipse cx="106" cy="61" rx="22" ry="11" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.6"/>
            <ellipse cx="150" cy="57" rx="19" ry="10" fill="#FADAD1" stroke="#A65A49" stroke-width="1.5"/>
            <ellipse cx="186" cy="62" rx="15" ry="8" fill="#D5E1E8" stroke="#547A8C" stroke-width="1.5"/>
            <path d="M106 20 L108 26 L114 28 L108 30 L106 36 L104 30 L98 28 L104 26 Z" fill="#C9A24B"/>
            <path d="M158 18 L159.5 22 L163.5 23.5 L159.5 25 L158 29 L156.5 25 L152.5 23.5 L156.5 22 Z" fill="#D67D68"/>
            <path d="M56 26 L57.5 30 L61.5 31.5 L57.5 33 L56 37 L54.5 33 L50.5 31.5 L54.5 30 Z" fill="#7A9F6E"/>
        </svg>`,
        parts: `<svg viewBox="0 0 240 76" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs><linearGradient id="qns4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EFE7F3"/><stop offset="100%" stop-color="#E3ECE3"/></linearGradient></defs>
            <rect width="240" height="76" fill="url(#qns4)"/>
            <line x1="120" y1="66" x2="120" y2="18" stroke="#6E5B75" stroke-width="2.6" stroke-linecap="round"/>
            <line x1="94" y1="66" x2="146" y2="66" stroke="#6E5B75" stroke-width="2.6" stroke-linecap="round"/>
            <line x1="62" y1="26" x2="178" y2="20" stroke="#C9A24B" stroke-width="2.8" stroke-linecap="round"/>
            <circle cx="120" cy="23" r="4" fill="#F4DC9A" stroke="#6E5B75" stroke-width="1.5"/>
            <line x1="66" y1="26" x2="58" y2="48" stroke="#B89B5A" stroke-width="1.3"/><line x1="66" y1="26" x2="74" y2="48" stroke="#B89B5A" stroke-width="1.3"/>
            <path d="M50 48 Q66 58 82 48 Z" fill="#F4C7BC" stroke="#A65A49" stroke-width="1.4"/>
            <circle cx="66" cy="43" r="6" fill="#F6DC93"/>
            <line x1="174" y1="20" x2="166" y2="43" stroke="#B89B5A" stroke-width="1.3"/><line x1="174" y1="20" x2="182" y2="43" stroke="#B89B5A" stroke-width="1.3"/>
            <path d="M158 43 Q174 53 190 43 Z" fill="#CFE3C8" stroke="#58754F" stroke-width="1.4"/>
            <path d="M177 35 A5.5 5.5 0 1 1 171 39 A4.5 4.5 0 0 0 177 35 Z" fill="#7B5C87"/>
        </svg>`,
        capsule: `<svg viewBox="0 0 240 76" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs><linearGradient id="qns5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#35394A"/><stop offset="60%" stop-color="#4B4354"/><stop offset="100%" stop-color="#6B4D4B"/></linearGradient></defs>
            <rect width="240" height="76" fill="url(#qns5)"/>
            <circle cx="38" cy="18" r="1.5" fill="#FFF7DF"/><circle cx="72" cy="14" r="1.2" fill="#FFF7DF"/>
            <circle cx="192" cy="18" r="1.8" fill="#F6DC93"/><circle cx="214" cy="48" r="1.3" fill="#FFF7DF"/>
            <circle cx="28" cy="54" r="1.2" fill="#F4C7BC"/>
            <path d="M188 22 A11 11 0 1 1 177 34 A8.5 8.5 0 0 0 188 22 Z" fill="#F6DC93"/>
            <!-- Floating Wax-Sealed Envelope -->
            <g transform="translate(86 18) rotate(-4)">
                <rect x="0" y="0" width="68" height="42" rx="7" fill="#FDF6EC" stroke="#D4A373" stroke-width="1.8"/>
                <path d="M3 4 L34 25 L65 4" stroke="#D4A373" stroke-width="1.6" fill="none"/>
                <circle cx="34" cy="24" r="7.5" fill="#D67D68" stroke="#FFFDF9" stroke-width="1.3"/>
                <path d="M34 21 C32 19 29.5 21 31 23.5 L34 26.5 L37 23.5 C38.5 21 36 19 34 21 Z" fill="#FFFDF9"/>
            </g>
            <!-- Glowing Hourglass -->
            <g transform="translate(36 22)">
                <path d="M2 2 H20 M2 34 H20 M4 2 C4 14 11 16 11 18 C11 20 4 22 4 34 M18 2 C18 14 11 16 11 18 C11 20 18 22 18 34" stroke="#F4DC9A" stroke-width="1.5" fill="rgba(244,220,154,0.16)"/>
            </g>
        </svg>`
    };

    const getRoutes = () => (QN_BANK.routes || []).map((r) => ({
        id: r.id,
        badge: L(r.badge, r.badgeEn),
        title: L(r.title, r.titleEn),
        color: r.color,
        soft: r.soft,
        desc: L(r.desc, r.descEn),
        steps: L(r.steps, r.stepsEn),
        closing: L(r.closing, r.closingEn),
        layers: (r.layers || []).map((ly) => ({
            kicker: L(ly.kicker, ly.kickerEn),
            q: L(ly.q, ly.qEn),
            sub: L(ly.sub, ly.subEn),
            ...(ly.widget ? { widget: ly.widget } : {}),
            chips: L(ly.chips, ly.chipsEn)
        }))
    }));

    // 12 Shapes x 10 Colors x 10 Faces x 10 Props for Worry Monster (loaded from questions-routes-bank.json)
    const M_SHAPES = QN_BANK.monsterShapes || [];
    const M_COLORS = QN_BANK.monsterColors || [];
    const M_FACES = QN_BANK.monsterFaces || [];
    const M_PROPS = QN_BANK.monsterProps || [];

    const DRAW_COLORS = ['#5C5552', '#7A9F6E', '#6E8F9F', '#D67D68', '#9B6E9F', '#C9A24B', '#EBA695', '#FFFFFF'];

    const toLocalInputString = (dateObj) => {
        const p = (n) => String(n).padStart(2, '0');
        return `${dateObj.getFullYear()}-${p(dateObj.getMonth() + 1)}-${p(dateObj.getDate())}T${p(dateObj.getHours())}:${p(dateObj.getMinutes())}`;
    };

    const defaultFutureDate = () => {
        const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        d.setSeconds(0, 0);
        return d;
    };

    const formatCountdown = (unlockAt) => {
        const diff = unlockAt - Date.now();
        if (diff <= 0) return L('已到達開啟時間！', 'Ready to open!');
        const mins = Math.floor(diff / 60000);
        const days = Math.floor(mins / 1440);
        const hrs = Math.floor((mins % 1440) / 60);
        const remM = mins % 60;
        if (days > 0) return L(`剩餘 ${days} 天 ${hrs} 小時`, `${days}d ${hrs}h left`);
        if (hrs > 0) return L(`剩餘 ${hrs} 小時 ${remM} 分`, `${hrs}h ${remM}m left`);
        return L(`剩餘 ${Math.max(1, remM)} 分鐘`, `${Math.max(1, remM)}m left`);
    };

    const downloadLetterICS = (letter) => {
        const dt = new Date(letter.unlockAt);
        const fmtUTC = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
        const start = fmtUTC(dt);
        const end = fmtUTC(new Date(dt.getTime() + 15 * 60000));
        const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
        const summary = L(`平安空間 · 拆開寄給未來的信：${letter.title}`, `Safe Space · Open Future Letter: ${letter.title}`);
        const desc = esc(L(
            '約定時間到了！打開平安空間「問句引導 -> 時光信箱」即可拆開這封過去寫給自己的信。（為守護隱私，行事曆不含信件內文）',
            'Time to unseal! Open Safe Space -> Guided Reflections -> Time-Capsule Inbox to read your letter privately. (Body omitted for privacy.)'
        ));
        const ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Safe Space//Future Letter//EN',
            'BEGIN:VEVENT',
            `UID:safespace-letter-${letter.id}@safespace.local`,
            `DTSTAMP:${fmtUTC(new Date())}`,
            `DTSTART:${start}`,
            `DTEND:${end}`,
            `SUMMARY:${esc(summary)}`,
            `DESCRIPTION:${desc}`,
            'BEGIN:VALARM',
            'TRIGGER:-PT0M',
            'ACTION:DISPLAY',
            `DESCRIPTION:${esc(summary)}`,
            'END:VALARM',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `safe-space-future-letter-${letter.id}.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    };

    const buildMailtoHref = (letter) => {
        const to = encodeURIComponent(letter.email || '');
        const dtStr = new Date(letter.unlockAt).toLocaleString(isEn() ? 'en-US' : 'zh-TW');
        const subj = encodeURIComponent(L(`【平安空間・未來信】${letter.title}（約定於 ${dtStr} 開啟）`, `[Safe Space Future Letter] ${letter.title} (Scheduled ${dtStr})`));
        const body = encodeURIComponent(`${letter.body}\n\n— ${L('封存於平安空間', 'Sealed in Safe Space')} (${dtStr})`);
        return `mailto:${to}?subject=${subj}&body=${body}`;
    };

    let state = {
        view: 'home', // home | dive | summary | logs
        routeId: null,
        layerIdx: 0,
        answers: [],
        buoyPre: 5,
        buoyPost: 6,
        monster: { shape: 0, color: 0, face: 0, prop: 1, name: L('挑剔小雲', 'Grumpy Cloud'), scale: 100, mode: 'preset', customDataUrl: '' },
        drawColor: '#5C5552',
        drawSize: 6,
        drawHistory: [],
        pebbles: [],
        scaleTilt: 0,
        futurePreset: '7d',
        futureDatetime: toLocalInputString(defaultFutureDate()),
        futureEmail: '',
        futureNotify: typeof Notification !== 'undefined' && Notification.permission === 'granted',
        lastScheduledLetter: null,
        logs: SafeStorage.getJSON(STORAGE_KEY, []),
        futureLetters: SafeStorage.getJSON(FUTURE_KEY, []),
        selectedStarIdx: 0
    };

    let lakeRaf = null;
    let pendingRouteRaf = null;
    let skyRaf = null;
    let scaleRaf = null;
    let isMounted = true;
    let lakeRipples = [];
    let scaleCurAngle = 0;
    let scaleVel = 0;

    const getActiveRoute = () => getRoutes().find(r => r.id === state.routeId) || null;

    const playWaterDrop = (pitch = 420) => {
        window.SafeAudio?.tone({ freq: pitch * 0.74, endFreq: pitch * 1.24, type: 'sine', dur: 0.24, vol: 0.1, attack: 0.015 });
    };

    const renderMonsterVisual = (m, size = 72) => {
        if (m && m.mode === 'draw' && m.customDataUrl && typeof isSafeImageUrl === 'function' && isSafeImageUrl(m.customDataUrl)) {
            return `<img src="${escapeHTML(m.customDataUrl)}" alt="" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:12px;display:block;">`;
        }
        const sh = M_SHAPES[(m.shape || 0) % M_SHAPES.length];
        const co = M_COLORS[(m.color || 0) % M_COLORS.length];
        const fa = M_FACES[(m.face || 0) % M_FACES.length];
        const pr = M_PROPS[(m.prop || 0) % M_PROPS.length];
        return `<svg viewBox="0 0 100 92" width="${size}" height="${size}" fill="none" style="color:${co.stroke};">
            <path d="${sh.path}" fill="${co.fill}" stroke="${co.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
            ${fa.svg}${pr.svg}
        </svg>`;
    };

    const renderDoughMini = (score = 5, size = 60) => {
        const mouth = score >= 7 ? 'M43 66 Q50 74 57 66' : score >= 4 ? 'M45 68 Q50 70 55 68' : 'M45 71 Q50 66 55 71';
        return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
            <path d="M50 15C30 15 10 30 10 60C10 85 25 95 50 95C75 95 90 85 90 60C90 30 70 15 50 15Z" fill="#FFFFFF" stroke="#5C5552" stroke-width="2.6"/>
            <circle cx="28" cy="62" r="4" fill="#FFD1DC" opacity="0.9"/><circle cx="72" cy="62" r="4" fill="#FFD1DC" opacity="0.9"/>
            <circle cx="36" cy="54" r="3.5" fill="#5C5552"/><circle cx="64" cy="54" r="3.5" fill="#5C5552"/>
            <path d="${mouth}" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
        </svg>`;
    };

    // Per-Route Living Animated Canvas Backgrounds!
    const startRouteCanvas = () => {
        if (lakeRaf) { cancelAnimationFrame(lakeRaf); lakeRaf = null; }
        const canvas = container.querySelector('#qn-lake-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const r = canvas.getBoundingClientRect();
        const W = Math.max(260, r.width || 400);
        const H = Math.max(240, r.height || 400);
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const route = getActiveRoute();
        const rid = route ? route.id : 'miracle';
        const particles = Array.from({ length: 28 }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            r: 1.8 + Math.random() * 4.5,
            vx: (Math.random() - 0.5) * 0.4,
            vy: 0.25 + Math.random() * 0.5,
            ph: Math.random() * Math.PI * 2
        }));
        const koi = Array.from({ length: 3 }, (_, i) => ({
            x: (W / 3) * i + 40, y: H * (0.28 + i * 0.24),
            dir: i % 2 === 0 ? 1 : -1, spd: 0.42 + i * 0.14, len: 28 + i * 6, ph: i * 2.1
        }));

        const shell = container.querySelector('.qn-dive-shell');
        if (shell) {
            shell.addEventListener('pointerdown', (e) => {
                const sr = shell.getBoundingClientRect();
                lakeRipples.push({ x: e.clientX - sr.left, y: e.clientY - sr.top, r: 6, life: 1 });
            });
        }

        const palettes = {
            miracle: { light: ['#EEF6EC', '#CFE4DC'], dark: ['#2B352E', '#233035'], ray: 'rgba(255,248,214,0.34)', accent: 'rgba(122,159,110,0.28)' },
            externalize: { light: ['#EDF3F6', '#DCE6EC'], dark: ['#283138', '#222A31'], ray: 'rgba(244,220,154,0.22)', accent: 'rgba(110,143,159,0.28)' },
            exceptions: { light: ['#FBF4E2', '#EFE0BD'], dark: ['#352F24', '#2A251D'], ray: 'rgba(246,220,147,0.34)', accent: 'rgba(201,162,75,0.32)' },
            parts: { light: ['#F2EAF6', '#E3ECE5'], dark: ['#312936', '#262E2B'], ray: 'rgba(227,211,238,0.28)', accent: 'rgba(155,110,159,0.28)' },
            capsule: { light: ['#F9EDE9', '#E6DCE8'], dark: ['#2D2736', '#3A2C2D'], ray: 'rgba(244,199,188,0.24)', accent: 'rgba(214,125,104,0.3)' }
        };

        const loop = (now) => {
            const isDark = document.body.classList.contains('dark-mode');
            const pal = palettes[rid] || palettes.miracle;
            const pair = isDark ? pal.dark : pal.light;
            ctx.clearRect(0, 0, W, H);

            const grad = ctx.createLinearGradient(0, 0, 0, H);
            grad.addColorStop(0, pair[0]);
            grad.addColorStop(1, pair[1]);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            // Soft diagonal light shafts
            ctx.save();
            for (let i = 0; i < 4; i++) {
                const sway = Math.sin(now * 0.0007 + i * 1.6) * 26;
                const x = W * (0.14 + i * 0.25) + sway;
                ctx.fillStyle = isDark ? 'rgba(255, 250, 230, 0.05)' : pal.ray;
                ctx.beginPath();
                ctx.moveTo(x - 20, 0); ctx.lineTo(x + 24, 0);
                ctx.lineTo(x + 74, H); ctx.lineTo(x - 6, H);
                ctx.closePath(); ctx.fill();
            }
            ctx.restore();

            if (rid === 'miracle') {
                // Gliding spirit koi + underwater ripples
                koi.forEach(f => {
                    f.x += f.spd * f.dir;
                    if (f.dir > 0 && f.x > W + 50) f.x = -50;
                    if (f.dir < 0 && f.x < -50) f.x = W + 50;
                    const fy = f.y + Math.sin(now * 0.0016 + f.ph) * 10;
                    const wag = Math.sin(now * 0.008 + f.ph) * 5;
                    ctx.save();
                    ctx.translate(f.x, fy); ctx.scale(f.dir, 1);
                    ctx.fillStyle = pal.accent;
                    ctx.beginPath(); ctx.ellipse(0, 0, f.len * 0.48, f.len * 0.19, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.moveTo(-f.len * 0.42, 0); ctx.lineTo(-f.len * 0.85, -8 + wag); ctx.lineTo(-f.len * 0.85, 8 + wag); ctx.closePath(); ctx.fill();
                    ctx.restore();
                });
            } else if (rid === 'capsule') {
                // Floating miniature stardust & twinkling constellations
                particles.forEach((p, idx) => {
                    p.y -= p.vy * 0.55;
                    if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
                    const a = 0.28 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.003 + p.ph));
                    ctx.fillStyle = idx % 3 === 0 ? `rgba(214,125,104,${a})` : `rgba(201,162,75,${a})`;
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, 0, Math.PI * 2); ctx.fill();
                });
            } else if (rid === 'exceptions') {
                // Warm golden fireflies drifting upward
                particles.forEach(p => {
                    p.x += Math.sin(now * 0.0014 + p.ph) * 0.55;
                    p.y -= p.vy * 0.65;
                    if (p.y < -12) { p.y = H + 10; p.x = Math.random() * W; }
                    const glow = 0.35 + 0.45 * Math.sin(now * 0.004 + p.ph);
                    ctx.fillStyle = `rgba(212, 163, 75, ${glow})`;
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2); ctx.fill();
                });
            } else {
                // Soft rising translucent bubbles / floating feathers
                particles.forEach(p => {
                    p.y -= p.vy * 0.7;
                    if (p.y < -12) { p.y = H + 10; p.x = Math.random() * W; }
                    const bx = p.x + Math.sin(now * 0.0018 + p.ph) * 8;
                    ctx.beginPath();
                    ctx.arc(bx, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = isDark ? 'rgba(237,232,228,0.14)' : 'rgba(255,255,255,0.52)';
                    ctx.fill();
                });
            }

            // Interactive pointer water ripples
            for (let i = lakeRipples.length - 1; i >= 0; i--) {
                const rp = lakeRipples[i];
                rp.r += 2.2; rp.life -= 0.022;
                if (rp.life <= 0) { lakeRipples.splice(i, 1); continue; }
                ctx.strokeStyle = isDark ? `rgba(155, 197, 139, ${rp.life * 0.5})` : `rgba(110, 143, 159, ${rp.life * 0.45})`;
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
            }

            if (!window.SafeFX?.prefersReducedMotion?.()) lakeRaf = requestAnimationFrame(loop);
        };
        lakeRaf = requestAnimationFrame(loop);
    };

    const exportScrollPNG = (log) => {
        const canvas = document.createElement('canvas');
        canvas.width = 860; canvas.height = 1220;
        const ctx = canvas.getContext('2d');
        window.SafeCanvasExport.drawFramedCard(ctx, 860, 1220, {
            bg: '#FCFAF7', borderColor: log.color || '#4E6E44', borderWidth: 4, inset: 34,
            doughTheme: 'dive'
        });
        const hasCustomMonster = Boolean(log.monster && log.monster.mode === 'draw' && log.monster.customDataUrl);
        const headerMaxW = hasCustomMonster ? 470 : 620;
        ctx.fillStyle = log.color || '#4E6E44'; ctx.font = '700 20px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L(`SAFE SPACE 心靈深潛卷軸 · ${log.badge} · ${log.date}`, `SAFE SPACE REFLECTION SCROLL · ${log.badge} · ${log.date}`), 72, 92, headerMaxW);
        ctx.fillStyle = '#524B48'; ctx.font = '900 32px "Noto Serif TC", serif';
        ctx.fillText(log.routeTitle, 72, 144, headerMaxW);

        // Leave generous bottom 140px Safe Print Zone (closing text + Dough badge never collide!)
        let y = 204;
        const maxBodyY = 980;
        log.items.forEach(it => {
            if (y > maxBodyY - 40) return;
            ctx.fillStyle = '#66605C'; ctx.font = '700 18px "Zen Maru Gothic", sans-serif';
            ctx.fillText(it.kicker, 72, y, 710); y += 26;
            ctx.fillStyle = '#524B48'; ctx.font = '500 21px "Noto Serif TC", serif';
            const lines = window.SafeCanvasExport.wrapLines(ctx, it.a, 710).slice(0, 3);
            lines.forEach((ln) => { if (y < maxBodyY) { ctx.fillText(ln, 72, y); y += 30; } });
            y += 12;
        });

        // Closing note placed strictly above the bottom-left Dough badge (x starts at 112)
        ctx.fillStyle = '#4E6E44'; ctx.font = '700 20px "Zen Maru Gothic", sans-serif';
        window.SafeCanvasExport.wrapLines(ctx, log.closing, 680).slice(0, 2).forEach((ln, idx) => {
            ctx.fillText(ln, 112, 1086 + idx * 28);
        });

        const finishSave = () => window.SafeCanvasExport.savePNG(canvas, `safe-space-reflection-${Date.now()}.png`, { title: L('心靈深潛卷軸', 'Reflection Scroll') });
        if (hasCustomMonster) {
            const img = new Image();
            img.onload = () => {
                ctx.save();
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = '#6E8F9F';
                ctx.lineWidth = 2;
                ctx.fillRect(674, 72, 122, 92);
                ctx.strokeRect(674, 72, 122, 92);
                ctx.drawImage(img, 678, 76, 114, 84);
                ctx.restore();
                finishSave();
            };
            img.onerror = finishSave;
            img.src = log.monster.customDataUrl;
        } else {
            finishSave();
        }
    };

    const render = () => {
        if (lakeRaf) { cancelAnimationFrame(lakeRaf); lakeRaf = null; }
        if (skyRaf) { cancelAnimationFrame(skyRaf); skyRaf = null; }
        if (scaleRaf) { cancelAnimationFrame(scaleRaf); scaleRaf = null; }
        container.innerHTML = `
            <div class="qn-app">
                <div class="qn-view ${state.view === 'home' ? '' : 'hidden'}" id="qn-v-home"></div>
                <div class="qn-view ${state.view === 'dive' ? '' : 'hidden'}" id="qn-v-dive"></div>
                <div class="qn-view ${state.view === 'summary' ? '' : 'hidden'}" id="qn-v-summary"></div>
                <div class="qn-view ${state.view === 'logs' ? '' : 'hidden'}" id="qn-v-logs"></div>
            </div>
        `;
        if (state.view === 'home') renderHome(container.querySelector('#qn-v-home'));
        else if (state.view === 'dive') renderDive(container.querySelector('#qn-v-dive'));
        else if (state.view === 'summary') renderSummary(container.querySelector('#qn-v-summary'));
        else if (state.view === 'logs') renderLogs(container.querySelector('#qn-v-logs'));
    };

    const renderHome = (el) => {
        const routes = getRoutes();
        state.futureLetters = SafeStorage.getJSON(FUTURE_KEY, []);
        const dueCount = state.futureLetters.filter(fl => fl.unlockAt <= Date.now() && !fl.opened).length;
        el.innerHTML = `
            <div class="qn-header-row">
                <span class="qn-subtitle">${L('5 條視覺化心靈深潛航線 · 各配專屬互動工具', '5 Illustrated Guided Journeys · Unique Interactive Tools')}</span>
                <button class="qn-pill-btn" id="qn-open-logs">${ico('sparkles', 13)}<span>${L('內在星圖', 'Star Vault')} (${state.logs.length + state.futureLetters.length})${dueCount > 0 ? ' · ' + dueCount + '!' : ''}</span></button>
            </div>
            <div class="qn-route-scroll">
                <div class="qn-route-grid">
                    ${routes.map(r => `
                        <div class="qn-route-card" data-route="${r.id}" style="--r-color:${r.color};--r-soft:${r.soft};">
                            <div class="qn-route-scene">${ROUTE_SCENES[r.id] || ''}</div>
                            <div class="qn-route-body">
                                <div class="qn-route-top">
                                    <span class="qn-route-badge">${r.badge}</span>
                                    ${ico('compass', 15)}
                                </div>
                                <div class="qn-route-title">${r.title}</div>
                                <div class="qn-route-desc">${r.desc}</div>
                                <div class="qn-route-steps">${r.steps.map(s => `<span class="qn-step-dot-tag">${s}</span>`).join('')}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        el.querySelector('#qn-open-logs').onclick = () => { state.view = 'logs'; render(); };
        el.querySelectorAll('.qn-route-card').forEach(card => {
            card.onclick = () => {
                const route = routes.find(r => r.id === card.dataset.route);
                state.routeId = route.id;
                state.layerIdx = 0;
                state.answers = route.layers.map(() => '');
                state.buoyPre = 5;
                state.buoyPost = 6;
                state.pebbles = [];
                state.scaleTilt = 0;
                state.monster.scale = 100;
                state.lastScheduledLetter = null;
                state.view = 'dive';
                playWaterDrop(360);
                render();
            };
        });
    };

    const renderDive = (el) => {
        const route = getActiveRoute();
        if (!route) { state.view = 'home'; render(); return; }
        const idx = state.layerIdx;
        const layer = route.layers[idx];
        const mName = (state.monster.name || L('困擾訪客', 'Worry Guest')).trim();
        const safeMonsterName = escapeHTML(mName);
        const qText = escapeHTML(layer.q.replace(/\{monster\}/g, mName));

        let widgetHTML = '';
        if (layer.widget === 'buoy_pre' || layer.widget === 'buoy_post') {
            const val = layer.widget === 'buoy_pre' ? state.buoyPre : state.buoyPost;
            widgetHTML = `
                <div class="qn-widget-card">
                    <div class="qn-buoy-row">
                        <div class="qn-buoy-lake" id="qn-buoy-lake">
                            <div class="qn-buoy-water" id="qn-buoy-water" style="height:${12 + val * 7.8}%"></div>
                            <div class="qn-buoy-floater" id="qn-buoy-floater" style="bottom:${12 + val * 7.8}%">${renderDoughMini(val, 56)}</div>
                        </div>
                        <div style="flex:1;display:flex;flex-direction:column;gap:5px;">
                            <div style="font-size:0.75rem;color:var(--qn-sub);font-weight:700;">${layer.widget === 'buoy_post' ? L(`初始 ${state.buoyPre} 分 → 此刻水位`, `Start ${state.buoyPre} → Now`) : L('SFBT 心湖水位浮標', 'SFBT Mind-Lake Buoy')}</div>
                            <div style="font-size:1.4rem;font-weight:900;color:var(--qn-accent);" id="qn-buoy-num">${val} / 10</div>
                            <input type="range" min="0" max="10" step="0.5" value="${val}" id="qn-buoy-slider" style="width:100%;accent-color:var(--qn-accent);cursor:pointer;">
                        </div>
                    </div>
                </div>
            `;
        } else if (layer.widget === 'monster') {
            const sh = M_SHAPES[state.monster.shape % M_SHAPES.length];
            const co = M_COLORS[state.monster.color % M_COLORS.length];
            const fa = M_FACES[state.monster.face % M_FACES.length];
            const pr = M_PROPS[state.monster.prop % M_PROPS.length];
            widgetHTML = `
                <div class="qn-widget-card">
                    <div class="qn-couch-stage">
                        <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">${renderDoughMini(6, 56)}<span style="font-size:0.68rem;color:var(--qn-sub);font-weight:700;">${L('真實的你', 'True You')}</span></div>
                        <span class="qn-route-badge">${L('對面沙發就座', 'Across the Sofa')}</span>
                        <div style="display:flex;flex-direction:column;align-items:center;gap:3px;"><div id="qn-monster-svg">${renderMonsterVisual(state.monster, 72)}</div><span style="font-size:0.68rem;color:var(--qn-sub);font-weight:700;" id="qn-monster-cap">${safeMonsterName}</span></div>
                    </div>

                    <div class="qn-mon-mode-tabs">
                        <button type="button" class="qn-mon-mode-btn ${state.monster.mode !== 'draw' ? 'active' : ''}" id="qn-mode-preset">${L('造型拼裝 (12×10×10×10)', 'Mix & Match (12×10×10×10)')}</button>
                        <button type="button" class="qn-mon-mode-btn ${state.monster.mode === 'draw' ? 'active' : ''}" id="qn-mode-draw">${L('自己畫小怪獸', 'Draw Your Own')}</button>
                    </div>

                    ${state.monster.mode === 'draw' ? `
                        <div class="qn-draw-wrap">
                            <canvas class="qn-draw-canvas" id="qn-mon-canvas" width="240" height="156"></canvas>
                            <div class="qn-draw-bar">
                                ${DRAW_COLORS.map(c => `<button type="button" class="qn-swatch ${state.drawColor === c ? 'active' : ''}" data-dc="${c}" style="background:${c};${c === '#FFFFFF' ? 'box-shadow:inset 0 0 0 1px rgba(0,0,0,0.2);' : ''}"></button>`).join('')}
                            </div>
                            <div class="qn-draw-bar">
                                <button type="button" class="qn-cycle-btn" id="qn-draw-sz">${L('筆刷', 'Brush')}: ${state.drawSize}px</button>
                                <button type="button" class="qn-cycle-btn" id="qn-draw-undo">${L('復原', 'Undo')}</button>
                                <button type="button" class="qn-cycle-btn" id="qn-draw-clear">${L('清空重畫', 'Clear')}</button>
                            </div>
                        </div>
                    ` : `
                        <div class="qn-monster-controls">
                            <button type="button" class="qn-cycle-btn" id="qn-m-shape">${L('形：', 'Shape: ')}${L(sh.name, sh.nameEn)}</button>
                            <button type="button" class="qn-cycle-btn" id="qn-m-color">${L('色：', 'Color: ')}${L(co.name, co.nameEn)}</button>
                            <button type="button" class="qn-cycle-btn" id="qn-m-face">${L('臉：', 'Face: ')}${L(fa.name, fa.nameEn)}</button>
                            <button type="button" class="qn-cycle-btn" id="qn-m-prop">${L('物：', 'Prop: ')}${L(pr.name, pr.nameEn)}</button>
                        </div>
                        <button type="button" class="qn-cycle-btn" id="qn-m-rand" style="width:100%;">${ico('sparkles', 12)} ${L('隨機混搭一隻煩惱訪客', 'Randomize Worry Monster')}</button>
                    `}
                    <input type="text" class="qn-input-sm" id="qn-m-name" maxlength="16" value="${safeMonsterName}" placeholder="${L('幫困擾取一個拉開距離的名字…', 'Give this worry a playful name…')}">
                </div>
            `;
        } else if (layer.widget === 'monster_shrink') {
            widgetHTML = `
                <div class="qn-widget-card">
                    <div class="qn-couch-stage" style="min-height:98px;">
                        <div style="display:flex;flex-direction:column;align-items:center;">${renderDoughMini(7, 62)}<span style="font-size:0.68rem;color:var(--qn-accent);font-weight:700;">${L('拿回空間的你', 'Grounded You')}</span></div>
                        <div style="display:flex;flex-direction:column;align-items:center;position:relative;">
                            <div id="qn-shrink-mon-scale" style="transform:scale(${state.monster.scale / 100});transform-origin:center bottom;transition:transform 0.2s;">
                                <div id="qn-shrink-mon" class="qn-mon-alive ${state.monster.scale >= 85 ? 'shiver' : ''}">${renderMonsterVisual(state.monster, 74)}</div>
                            </div>
                            <svg width="78" height="18" viewBox="0 0 80 20" fill="none" style="margin-top:-6px;"><rect x="6" y="4" width="68" height="12" rx="5" fill="#E8D8BE" stroke="#8C6D46" stroke-width="1.6"/><rect x="2" y="1" width="10" height="15" rx="4" fill="#D4B892" stroke="#8C6D46" stroke-width="1.4"/><rect x="68" y="1" width="10" height="15" rx="4" fill="#D4B892" stroke="#8C6D46" stroke-width="1.4"/></svg>
                        </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:10px;font-size:0.74rem;font-weight:700;">
                        <span>${L('縮小推遠', 'Shrink')}</span>
                        <input type="range" min="35" max="115" value="${state.monster.scale}" id="qn-shrink-slider" style="flex:1;accent-color:var(--qn-accent);">
                        <span id="qn-shrink-pct">${state.monster.scale}%</span>
                    </div>
                </div>
            `;
        } else if (layer.widget === 'pebbles') {
            widgetHTML = `
                <div class="qn-widget-card">
                    <div style="font-size:0.74rem;font-weight:700;color:var(--qn-sub);">${L('已收入力量袋（最多 3 顆）：', 'Strength Pouch (up to 3): ')}<strong style="color:var(--qn-accent);" id="qn-peb-cnt">${state.pebbles.length} / 3</strong></div>
                    <div class="qn-pebble-grid">
                        ${STRENGTH_PEBBLES.map(([zh, en]) => {
                            const lbl = L(zh, en);
                            return `<button type="button" class="qn-pebble ${state.pebbles.includes(lbl) ? 'picked' : ''}" data-peb="${escapeHTML(lbl)}">${escapeHTML(lbl)}</button>`;
                        }).join('')}
                    </div>
                </div>
            `;
        } else if (layer.widget === 'scale') {
            widgetHTML = `
                <div class="qn-widget-card">
                    <svg class="qn-scale-svg" viewBox="0 0 260 92" fill="none">
                        <line x1="130" y1="84" x2="130" y2="24" stroke="var(--qn-ink)" stroke-width="3" stroke-linecap="round"/>
                        <line x1="96" y1="84" x2="164" y2="84" stroke="var(--qn-ink)" stroke-width="3" stroke-linecap="round"/>
                        <g id="qn-scale-beam" transform="rotate(${state.scaleTilt * 0.32} 130 28)">
                            <line x1="42" y1="28" x2="218" y2="28" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round"/>
                            <circle cx="52" cy="48" r="17" fill="rgba(214,125,104,0.22)" stroke="#D67D68" stroke-width="2"/>
                            <text x="52" y="52" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--qn-ink)">${L('催促', 'Push')}</text>
                            <circle cx="208" cy="48" r="17" fill="rgba(122,159,110,0.22)" stroke="#7A9F6E" stroke-width="2"/>
                            <text x="208" y="52" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--qn-ink)">${L('疲憊', 'Rest')}</text>
                        </g>
                    </svg>
                    <div style="display:flex;align-items:center;gap:8px;font-size:0.72rem;font-weight:700;">
                        <span style="color:#D67D68;">${L('催促較重', 'Push heavier')}</span>
                        <input type="range" min="-50" max="50" value="${state.scaleTilt}" id="qn-scale-slider" style="flex:1;accent-color:var(--qn-accent);">
                        <span style="color:#7A9F6E;">${L('疲憊較重', 'Rest heavier')}</span>
                    </div>
                </div>
            `;
        } else if (layer.widget === 'future_schedule') {
            const presets = [
                ['1h', L('1 小時後', '+1 hr')], ['1d', L('明天此時', '+1 day')],
                ['3d', L('3 天後', '+3 days')], ['7d', L('1 週後', '+1 wk')],
                ['30d', L('1 個月後', '+1 mo')], ['90d', L('3 個月後', '+3 mo')],
                ['365d', L('1 年後', '+1 yr')]
            ];
            widgetHTML = `
                <div class="qn-future-box">
                    <div style="font-size:0.76rem;font-weight:800;color:var(--qn-warm);">${ico('clock', 13)} ${L('選擇這封信的解鎖與提醒時間', 'Choose Unlock & Alert Time')}</div>
                    <div class="qn-future-presets">
                        ${presets.map(([k, lbl]) => `<button type="button" class="qn-preset-btn ${state.futurePreset === k ? 'active' : ''}" data-fpre="${k}">${lbl}</button>`).join('')}
                    </div>
                    <div style="display:grid;grid-template-columns:1fr;gap:6px;">
                        <label style="font-size:0.72rem;color:var(--qn-sub);font-weight:700;">${L('或指定確切日期與時間：', 'Or pick an exact date & time:')}</label>
                        <input type="datetime-local" class="qn-input-sm" id="qn-future-dt" value="${escapeHTML(state.futureDatetime)}">
                        <input type="email" class="qn-input-sm" id="qn-future-email" value="${escapeHTML(state.futureEmail)}" placeholder="${L('收信 Email（選填，時間到可一鍵寄出草稿）', 'Your email (optional, for 1-tap mail draft)')}">
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <span style="font-size:0.72rem;color:var(--qn-sub);" id="qn-notif-status">${L('啟用手機／瀏覽器到期通知', 'Enable browser unlock alert')}</span>
                        <button type="button" class="qn-pill-btn ${state.futureNotify ? 'primary' : ''}" id="qn-req-notif">${ico('bell', 12)} <span>${state.futureNotify ? L('已開啟通知', 'Alerts On') : L('允許到期通知', 'Allow Alerts')}</span></button>
                    </div>
                </div>
            `;
        }

        el.innerHTML = `
            <div class="qn-dive-shell" data-route="${route.id}">
                <canvas class="qn-lake-canvas" id="qn-lake-canvas"></canvas>
                <div class="qn-depth-bar">
                    <button class="qn-pill-btn" id="qn-step-prev">${ico('arrowLeft', 12)}<span>${idx === 0 ? L('換航線', 'Routes') : L('上一層', 'Back')}</span></button>
                    <div class="qn-depth-nodes">
                        ${route.layers.map((_, i) => `<div class="qn-depth-node ${i < idx ? 'done' : i === idx ? 'current' : ''}"></div>`).join('')}
                    </div>
                    <span class="qn-depth-label">${idx + 1} / ${route.layers.length}</span>
                </div>

                <div class="qn-dive-body">
                    <div class="qn-prompt-card">
                        <div class="qn-prompt-kicker">${route.title} · ${layer.kicker}</div>
                        <div class="qn-prompt-q">${qText}</div>
                        <div class="qn-prompt-sub">${layer.sub}</div>
                    </div>
                    ${widgetHTML}
                    <div class="qn-chips">${layer.chips.map(ch => `<button class="qn-chip" type="button" data-chip="${escapeHTML(ch)}">${escapeHTML(ch)}</button>`).join('')}</div>
                    <textarea class="qn-textarea" id="qn-answer-input" placeholder="${L('寫一句或留白都可以，這座心湖不評判任何答案…', 'Write a line or leave blank—this quiet space never judges…')}">${escapeHTML(state.answers[idx] || '')}</textarea>
                </div>

                <div class="qn-dive-footer">
                    <button class="qn-pill-btn" id="qn-skip-btn">${L('先留白跳過', 'Skip')}</button>
                    <button class="qn-pill-btn primary" id="qn-next-btn">
                        <span>${idx === route.layers.length - 1 ? (route.id === 'capsule' ? L('封存未來時光信', 'Seal Future Letter') : L('點亮內在星辰', 'Light Inner Star')) : L('繼續下潛', 'Dive Deeper')}</span>
                        ${ico(idx === route.layers.length - 1 ? 'sparkles' : 'arrowRight', 13)}
                    </button>
                </div>
            </div>
        `;

        if (pendingRouteRaf) cancelAnimationFrame(pendingRouteRaf);
        pendingRouteRaf = requestAnimationFrame(() => {
            pendingRouteRaf = null;
            if (isMounted) startRouteCanvas();
        });

        const inputEl = el.querySelector('#qn-answer-input');
        inputEl.addEventListener('input', () => { state.answers[idx] = inputEl.value; });
        el.querySelectorAll('.qn-chip').forEach(btn => {
            btn.onclick = () => {
                const txt = btn.dataset.chip.replace(/…$/, '');
                inputEl.value = inputEl.value ? (inputEl.value + '\n' + txt) : txt;
                state.answers[idx] = inputEl.value;
                inputEl.focus();
                playWaterDrop(520);
            };
        });

        // Wire interactive widgets
        if (layer.widget === 'buoy_pre' || layer.widget === 'buoy_post') {
            const isPost = layer.widget === 'buoy_post';
            const slider = el.querySelector('#qn-buoy-slider');
            const lake = el.querySelector('#qn-buoy-lake');
            const applyVal = (v) => {
                const nv = Math.max(0, Math.min(10, Math.round(v)));
                if (isPost) state.buoyPost = nv; else state.buoyPre = nv;
                slider.value = nv;
                el.querySelector('#qn-buoy-num').textContent = `${nv} / 10`;
                const pct = 12 + nv * 7.8;
                el.querySelector('#qn-buoy-water').style.height = pct + '%';
                const fl = el.querySelector('#qn-buoy-floater');
                fl.style.bottom = pct + '%';
                fl.innerHTML = renderDoughMini(nv, 56);
                playWaterDrop(280 + nv * 35);
            };
            slider.oninput = (e) => applyVal(Number(e.target.value));
            let dragL = false;
            const fromY = (cy) => { const r = lake.getBoundingClientRect(); applyVal((1 - (cy - r.top) / r.height) * 10); };
            lake.addEventListener('pointerdown', (e) => { dragL = true; lake.setPointerCapture?.(e.pointerId); fromY(e.clientY); });
            lake.addEventListener('pointermove', (e) => { if (dragL) { e.preventDefault(); fromY(e.clientY); } });
            const endBuoy = (e) => { dragL = false; window.SafeUI?.safeReleasePointer(lake, e && e.pointerId); };
            lake.addEventListener('pointerup', endBuoy);
            lake.addEventListener('pointercancel', endBuoy);
        } else if (layer.widget === 'monster') {
            el.querySelector('#qn-mode-preset').onclick = () => { state.monster.mode = 'preset'; render(); };
            el.querySelector('#qn-mode-draw').onclick = () => { state.monster.mode = 'draw'; render(); };
            el.querySelector('#qn-m-name').addEventListener('input', (e) => {
                state.monster.name = e.target.value || L('困擾訪客', 'Worry Guest');
                el.querySelector('#qn-monster-cap').textContent = state.monster.name;
            });

            if (state.monster.mode === 'draw') {
                const isDarkNow = document.body.classList.contains('dark-mode');
                // Ensure dark-mode default ink has crisp contrast on dark canvas, while painting a warm paper backdrop on export
                if (isDarkNow && state.drawColor === '#5C5552') state.drawColor = '#EDE8E4';
                const cv = el.querySelector('#qn-mon-canvas');
                const dpr = Math.min(2, window.devicePixelRatio || 1);
                cv.width = 240 * dpr;
                cv.height = 156 * dpr;
                const c2d = cv.getContext('2d');
                c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
                c2d.lineCap = 'round';
                c2d.lineJoin = 'round';
                if (state.monster.customDataUrl && isSafeImageUrl(state.monster.customDataUrl)) {
                    const prev = new Image();
                    prev.onload = () => c2d.drawImage(prev, 0, 0, 240, 156);
                    prev.src = state.monster.customDataUrl;
                }
                const syncPreview = () => {
                    const thumb = document.createElement('canvas');
                    thumb.width = 240; thumb.height = 156;
                    const tc = thumb.getContext('2d');
                    // Subtle warm paper or dark ink backdrop so light strokes remain visible on light PNG cards too
                    tc.fillStyle = document.body.classList.contains('dark-mode') ? '#35312E' : '#FFFDF9';
                    tc.fillRect(0, 0, 240, 156);
                    tc.drawImage(cv, 0, 0, 240, 156);
                    const webp = thumb.toDataURL('image/webp', 0.78);
                    state.monster.customDataUrl = webp.startsWith('data:image/webp') ? webp : thumb.toDataURL('image/png');
                    const host = el.querySelector('#qn-monster-svg');
                    if (host) host.innerHTML = renderMonsterVisual(state.monster, 72);
                };
                let drawing = false, lastX = 0, lastY = 0;
                const getPt = (e) => {
                    const r = cv.getBoundingClientRect();
                    return { x: (e.clientX - r.left) * (240 / Math.max(1, r.width)), y: (e.clientY - r.top) * (156 / Math.max(1, r.height)) };
                };
                cv.addEventListener('pointerdown', (e) => {
                    e.preventDefault();
                    state.drawHistory.push(cv.toDataURL('image/png'));
                    if (state.drawHistory.length > 15) state.drawHistory.shift();
                    drawing = true;
                    cv.setPointerCapture?.(e.pointerId);
                    const p = getPt(e); lastX = p.x; lastY = p.y;
                    c2d.beginPath(); c2d.fillStyle = state.drawColor;
                    c2d.arc(p.x, p.y, state.drawSize / 2, 0, Math.PI * 2); c2d.fill();
                });
                cv.addEventListener('pointermove', (e) => {
                    if (!drawing) return;
                    e.preventDefault();
                    const p = getPt(e);
                    c2d.strokeStyle = state.drawColor;
                    c2d.lineWidth = state.drawSize;
                    c2d.beginPath(); c2d.moveTo(lastX, lastY); c2d.lineTo(p.x, p.y); c2d.stroke();
                    lastX = p.x; lastY = p.y;
                });
                const endDraw = (e) => {
                    if (!drawing) return;
                    drawing = false;
                    window.SafeUI?.safeReleasePointer(cv, e && e.pointerId);
                    syncPreview();
                };
                cv.addEventListener('pointerup', endDraw);
                cv.addEventListener('pointercancel', endDraw);

                el.querySelectorAll('[data-dc]').forEach(sw => {
                    sw.onclick = () => {
                        state.drawColor = sw.dataset.dc;
                        el.querySelectorAll('[data-dc]').forEach(x => x.classList.toggle('active', x === sw));
                    };
                });
                el.querySelector('#qn-draw-sz').onclick = (e) => {
                    state.drawSize = state.drawSize === 3 ? 6 : state.drawSize === 6 ? 11 : 3;
                    e.currentTarget.textContent = `${L('筆刷', 'Brush')}: ${state.drawSize}px`;
                };
                el.querySelector('#qn-draw-undo').onclick = () => {
                    const prevUrl = state.drawHistory.pop();
                    c2d.clearRect(0, 0, 240, 156);
                    if (prevUrl) {
                        const im = new Image();
                        im.onload = () => { c2d.drawImage(im, 0, 0, 240, 156); syncPreview(); };
                        im.src = prevUrl;
                    } else {
                        state.monster.customDataUrl = '';
                        const host = el.querySelector('#qn-monster-svg');
                        if (host) host.innerHTML = renderMonsterVisual(state.monster, 72);
                    }
                };
                el.querySelector('#qn-draw-clear').onclick = () => {
                    state.drawHistory.push(cv.toDataURL('image/png'));
                    c2d.clearRect(0, 0, 240, 156);
                    state.monster.customDataUrl = '';
                    el.querySelector('#qn-monster-svg').innerHTML = renderMonsterVisual(state.monster, 72);
                };
            } else {
                const refreshM = () => {
                    const sh = M_SHAPES[state.monster.shape % M_SHAPES.length];
                    const co = M_COLORS[state.monster.color % M_COLORS.length];
                    const fa = M_FACES[state.monster.face % M_FACES.length];
                    const pr = M_PROPS[state.monster.prop % M_PROPS.length];
                    el.querySelector('#qn-monster-svg').innerHTML = renderMonsterVisual(state.monster, 72);
                    el.querySelector('#qn-m-shape').textContent = `${L('形：', 'Shape: ')}${L(sh.name, sh.nameEn)}`;
                    el.querySelector('#qn-m-color').textContent = `${L('色：', 'Color: ')}${L(co.name, co.nameEn)}`;
                    el.querySelector('#qn-m-face').textContent = `${L('臉：', 'Face: ')}${L(fa.name, fa.nameEn)}`;
                    el.querySelector('#qn-m-prop').textContent = `${L('物：', 'Prop: ')}${L(pr.name, pr.nameEn)}`;
                    playWaterDrop(460);
                };
                el.querySelector('#qn-m-shape').onclick = () => { state.monster.shape = (state.monster.shape + 1) % M_SHAPES.length; refreshM(); };
                el.querySelector('#qn-m-color').onclick = () => { state.monster.color = (state.monster.color + 1) % M_COLORS.length; refreshM(); };
                el.querySelector('#qn-m-face').onclick = () => { state.monster.face = (state.monster.face + 1) % M_FACES.length; refreshM(); };
                el.querySelector('#qn-m-prop').onclick = () => { state.monster.prop = (state.monster.prop + 1) % M_PROPS.length; refreshM(); };
                el.querySelector('#qn-m-rand').onclick = () => {
                    state.monster.shape = Math.floor(Math.random() * M_SHAPES.length);
                    state.monster.color = Math.floor(Math.random() * M_COLORS.length);
                    state.monster.face = Math.floor(Math.random() * M_FACES.length);
                    state.monster.prop = Math.floor(Math.random() * M_PROPS.length);
                    refreshM();
                };
            }
        } else if (layer.widget === 'monster_shrink') {
            el.querySelector('#qn-shrink-slider').oninput = (e) => {
                state.monster.scale = Number(e.target.value);
                const scaleWrap = el.querySelector('#qn-shrink-mon-scale');
                const monEl = el.querySelector('#qn-shrink-mon');
                if (scaleWrap) scaleWrap.style.transform = `scale(${state.monster.scale / 100})`;
                if (monEl) monEl.classList.toggle('shiver', state.monster.scale >= 85);
                el.querySelector('#qn-shrink-pct').textContent = `${state.monster.scale}%`;
            };
        } else if (layer.widget === 'pebbles') {
            el.querySelectorAll('.qn-pebble').forEach(btn => {
                btn.onclick = () => {
                    const p = btn.dataset.peb;
                    if (state.pebbles.includes(p)) state.pebbles = state.pebbles.filter(x => x !== p);
                    else if (state.pebbles.length < 3) {
                        state.pebbles.push(p);
                        window.SafeFX?.burst(btn, { count: 10, shape: 'star', colors: ['#7A9F6E', '#D4A373', '#F4DC9A'], speed: 3.2 });
                    }
                    btn.classList.toggle('picked', state.pebbles.includes(p));
                    el.querySelector('#qn-peb-cnt').textContent = `${state.pebbles.length} / 3`;
                    playWaterDrop(540);
                };
            });
        } else if (layer.widget === 'scale') {
            scaleCurAngle = state.scaleTilt * 0.32;
            scaleVel = 0;
            const beam = el.querySelector('#qn-scale-beam');
            let scaleRunning = false;
            const stepScale = () => {
                if (!beam || !beam.isConnected || document.hidden) { scaleRunning = false; scaleRaf = null; return; }
                const target = state.scaleTilt * 0.34;
                if (window.SafeFX?.prefersReducedMotion?.()) {
                    scaleCurAngle = target; scaleVel = 0;
                    beam.setAttribute('transform', `rotate(${scaleCurAngle.toFixed(2)} 130 28)`);
                    scaleRunning = false; scaleRaf = null; return;
                }
                scaleVel += (target - scaleCurAngle) * 0.14;
                scaleVel *= 0.78;
                scaleCurAngle += scaleVel;
                beam.setAttribute('transform', `rotate(${scaleCurAngle.toFixed(2)} 130 28)`);
                if (Math.abs(target - scaleCurAngle) > 0.04 || Math.abs(scaleVel) > 0.04) {
                    scaleRaf = requestAnimationFrame(stepScale);
                } else {
                    scaleCurAngle = target; scaleVel = 0;
                    beam.setAttribute('transform', `rotate(${scaleCurAngle.toFixed(2)} 130 28)`);
                    scaleRunning = false; scaleRaf = null;
                }
            };
            const wakeScale = () => {
                if (!scaleRunning) { scaleRunning = true; scaleRaf = requestAnimationFrame(stepScale); }
            };
            wakeScale();
            el.querySelector('#qn-scale-slider').oninput = (e) => { state.scaleTilt = Number(e.target.value); wakeScale(); };
        } else if (layer.widget === 'future_schedule') {
            const dtInput = el.querySelector('#qn-future-dt');
            const emInput = el.querySelector('#qn-future-email');
            const delayMs = { '1h': 3600e3, '1d': 86400e3, '3d': 3 * 86400e3, '7d': 7 * 86400e3, '30d': 30 * 86400e3, '90d': 90 * 86400e3, '365d': 365 * 86400e3 };
            el.querySelectorAll('[data-fpre]').forEach(btn => {
                btn.onclick = () => {
                    state.futurePreset = btn.dataset.fpre;
                    const target = new Date(Date.now() + (delayMs[state.futurePreset] || 7 * 86400e3));
                    target.setSeconds(0, 0);
                    state.futureDatetime = toLocalInputString(target);
                    dtInput.value = state.futureDatetime;
                    el.querySelectorAll('[data-fpre]').forEach(b => b.classList.toggle('active', b === btn));
                    playWaterDrop(520);
                };
            });
            dtInput.addEventListener('input', () => {
                state.futureDatetime = dtInput.value;
                state.futurePreset = 'custom';
                el.querySelectorAll('[data-fpre]').forEach(b => b.classList.remove('active'));
            });
            emInput.addEventListener('input', () => { state.futureEmail = emInput.value.trim(); });
            el.querySelector('#qn-req-notif').onclick = async () => {
                const st = el.querySelector('#qn-notif-status');
                if (typeof Notification === 'undefined') {
                    if (st) st.textContent = L('此瀏覽器不支援推播，請使用行事曆提醒 (.ics)', 'Browser alerts unavailable—use the .ics phone calendar reminder');
                    return;
                }
                try {
                    const perm = await Notification.requestPermission();
                    state.futureNotify = perm === 'granted';
                    if (st) st.textContent = state.futureNotify ? L('已開啟到期通知！', 'Unlock notifications enabled!') : L('未授予通知權限，封存後仍可下載手機行事曆 (.ics)', 'Permission declined—you can still add the .ics calendar alarm');
                    el.querySelector('#qn-req-notif').classList.toggle('primary', state.futureNotify);
                } catch (e) {}
            };
        }

        const goNext = () => {
            state.answers[idx] = inputEl.value.trim();
            if (idx < route.layers.length - 1) {
                state.layerIdx++;
                playWaterDrop(400 + state.layerIdx * 45);
                render();
            } else {
                saveJourney();
                window.SafeFX?.burst(el.querySelector('#qn-next-btn'), {
                    count: 22, shape: ['star', 'petal'], colors: ['#F4DC9A', '#9BC58B', '#D4A373', '#EBA695'], speed: 4.8
                });
                state.view = 'summary';
                playWaterDrop(640);
                render();
            }
        };
        el.querySelector('#qn-next-btn').onclick = goNext;
        el.querySelector('#qn-skip-btn').onclick = goNext;
        el.querySelector('#qn-step-prev').onclick = () => {
            if (idx > 0) { state.layerIdx--; render(); }
            else { state.view = 'home'; render(); }
        };
    };

    const saveJourney = () => {
        const d = new Date();
        const route = getActiveRoute();
        if (!route) return;
        const mName = (state.monster.name || L('困擾訪客', 'Worry Guest')).trim();
        const entry = {
            id: Date.now(),
            date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`,
            routeId: route.id,
            routeTitle: route.title,
            badge: route.badge,
            color: route.color,
            buoyPre: route.id === 'miracle' ? state.buoyPre : null,
            buoyPost: route.id === 'miracle' ? state.buoyPost : null,
            monster: route.id === 'externalize' ? { ...state.monster, name: mName } : null,
            pebbles: route.id === 'exceptions' ? [...state.pebbles] : [],
            items: route.layers.map((l, i) => ({ kicker: l.kicker, a: state.answers[i] || L('（此刻選擇安靜留白）', '(Quietly left blank for now)') })),
            closing: route.closing
        };
        state.logs.unshift(entry);
        if (state.logs.length > 40) state.logs.pop();
        while (state.logs.length > 1 && !SafeStorage.setJSON(STORAGE_KEY, state.logs)) {
            state.logs.pop();
        }
        const rawRoute = (window.SafeData && window.SafeData.get('questions')?.routes || []).find(r => r.id === route.id);
        window.SafeSanctuary?.recordActivity({
            featureId: 'questions',
            labelZh: `問句引導：${(rawRoute && rawRoute.title) || route.title}`,
            labelEn: `Reflection: ${(rawRoute && rawRoute.titleEn) || route.title}`,
            pre: route.id === 'miracle' ? (10 - state.buoyPre) : null,
            post: route.id === 'miracle' ? (10 - state.buoyPost) : null,
            dewdrops: 3
        });

        // If Route 5 (capsule), also seal into shared safeSpaceFutureLettersV1 vault!
        if (route.id === 'capsule') {
            const parsedTs = Date.parse(state.futureDatetime);
            const unlockAt = Number.isFinite(parsedTs) ? parsedTs : (Date.now() + 7 * 86400e3);
            const letter = {
                id: entry.id,
                title: L(`${entry.date} 給未來的信`, `Letter from ${entry.date}`),
                body: entry.items.map(it => `${it.kicker}\n${it.a}`).join('\n\n'),
                email: state.futureEmail || '',
                unlockAt,
                createdAt: Date.now(),
                notified: false,
                opened: false
            };
            state.futureLetters = SafeStorage.getJSON(FUTURE_KEY, []);
            state.futureLetters.unshift(letter);
            SafeStorage.setJSON(FUTURE_KEY, state.futureLetters);
            state.lastScheduledLetter = letter;
            window.SafeNative?.scheduleFutureLetter(letter).catch(() => {});
        }
    };

    const renderSummary = (el) => {
        const log = state.logs[0];
        if (!log) { state.view = 'home'; render(); return; }
        const fl = state.lastScheduledLetter;
        el.innerHTML = `
            <div class="qn-header-row">
                <span class="qn-subtitle">${L('已點亮一顆新的內在星辰', 'A new inner star has been lit')}</span>
                <div style="display:flex;gap:6px;">
                    <button class="qn-pill-btn" id="qn-dl-scroll">${ico('download', 13)}<span>${L('匯出卷軸 PNG', 'Export PNG')}</span></button>
                    <button class="qn-pill-btn primary" id="qn-sum-home">${ico('compass', 13)}<span>${L('回航線', 'Routes')}</span></button>
                </div>
            </div>
            <div class="qn-route-scroll">
                ${fl ? `
                    <div class="qn-future-box" style="margin-bottom:10px;">
                        <div style="font-weight:900;font-size:0.9rem;color:var(--qn-warm);">${ico('mail', 14)} ${L('未來信已封蠟排程！', 'Future Letter Sealed & Scheduled!')}</div>
                        <div style="font-size:0.78rem;color:var(--qn-ink);line-height:1.5;">
                            ${L('開啟時間：', 'Unlocks on: ')}<strong>${escapeHTML(new Date(fl.unlockAt).toLocaleString(isEn() ? 'en-US' : 'zh-TW'))}</strong> (${formatCountdown(fl.unlockAt)})
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="qn-pill-btn primary" id="qn-fl-ics">${ico('bell', 13)} <span>${L('加入手機行事曆鬧鈴 (.ics)', 'Add Phone Calendar Alarm (.ics)')}</span></button>
                            <a class="qn-pill-btn" href="${buildMailtoHref(fl)}" style="text-decoration:none;">${ico('mail', 13)} <span>${L('寄出／排程 Email 草稿', 'Open Email Draft')}</span></a>
                        </div>
                    </div>
                ` : ''}
                <div class="qn-scroll-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                        <div>
                            <div style="font-size:0.74rem;color:var(--qn-accent);font-weight:700;">${escapeHTML(log.badge)} · ${escapeHTML(log.date)}</div>
                            <div style="font-size:1.12rem;font-weight:900;">${escapeHTML(log.routeTitle)}</div>
                        </div>
                        ${log.monster ? `<div style="display:flex;align-items:center;gap:6px;">${renderMonsterVisual(log.monster, 50)}<span style="font-size:0.74rem;font-weight:700;color:var(--qn-sub);">${escapeHTML(log.monster.name)} (${log.monster.scale}%)</span></div>` : ''}
                        ${log.buoyPre !== null ? `<span class="qn-route-badge" style="font-size:0.82rem;padding:4px 10px;">${L('水位', 'Level')} ${log.buoyPre} → ${log.buoyPost} / 10</span>` : ''}
                    </div>
                    ${log.pebbles && log.pebbles.length ? `<div class="qn-pebble-grid">${log.pebbles.map(p => `<span class="qn-pebble picked" style="cursor:default;">${escapeHTML(p)}</span>`).join('')}</div>` : ''}
                    ${log.items.map(it => `<div class="qn-scroll-item"><div class="qn-scroll-q">${escapeHTML(it.kicker)}</div><div class="qn-scroll-a">${escapeHTML(it.a)}</div></div>`).join('')}
                    <div class="qn-closing-note">${ico('sparkles', 14)} ${escapeHTML(log.closing)}</div>
                </div>
            </div>
        `;
        el.querySelector('#qn-sum-home').onclick = () => { state.view = 'home'; render(); };
        el.querySelector('#qn-dl-scroll').onclick = () => exportScrollPNG(log);
        const icsBtn = el.querySelector('#qn-fl-ics');
        if (icsBtn && fl) icsBtn.onclick = () => downloadLetterICS(fl);
    };

    const sanitizeSvgColor = (c) => (typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c.trim()) ? c.trim() : '#9BC58B');

    const renderLogs = (el) => {
        state.futureLetters = SafeStorage.getJSON(FUTURE_KEY, []);
        const starPoints = state.logs.slice(0, 14).map((lg, i) => {
            const lastItem = Array.isArray(lg.items) && lg.items.length ? lg.items[lg.items.length - 1] : null;
            const talismanLabel = (lg.routeId === 'exceptions' && lastItem && lastItem.a && !lastItem.a.includes('留白') && !lastItem.a.includes('left blank'))
                ? lastItem.a.slice(0, 22)
                : lg.routeTitle;
            return {
                idx: i, x: 34 + ((i * 67) % 330), y: 28 + ((i * 43) % 116),
                col: sanitizeSvgColor(lg.color), title: talismanLabel
            };
        });
        const linesSvg = starPoints.slice(1).map((pt, i) =>
            `<line x1="${starPoints[i].x}" y1="${starPoints[i].y}" x2="${pt.x}" y2="${pt.y}" stroke="rgba(255,248,220,0.22)" stroke-width="1.3" stroke-dasharray="3 4"/>`
        ).join('');
        const starsSvg = starPoints.map(pt => {
            const isSel = pt.idx === state.selectedStarIdx;
            return `<g class="qn-star-node" data-star="${pt.idx}" role="button" tabindex="0" aria-label="${escapeHTML(pt.title || L('內在星辰', 'Inner Star'))}" transform="translate(${pt.x} ${pt.y})"><g class="qn-star-inner"><circle r="${isSel ? 13 : 10}" fill="${pt.col}" opacity="${isSel ? 0.45 : 0.22}"/><circle r="${isSel ? 6 : 4.5}" fill="#FFFDF4" stroke="${pt.col}" stroke-width="${isSel ? 2.5 : 1.8}"/></g></g>`;
        }).join('');

        const activeLog = state.logs[state.selectedStarIdx] || state.logs[0];

        el.innerHTML = `
            <div class="qn-header-row">
                <span class="qn-subtitle">${L('內在星座圖與時光信箱', 'Inner Constellation & Time-Capsule Inbox')}</span>
                <button class="qn-pill-btn" id="qn-logs-back">${ico('arrowLeft', 12)}<span>${L('返回航線', 'Routes')}</span></button>
            </div>
            <div class="qn-route-scroll">
                ${state.futureLetters.length > 0 ? `
                    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                        <div style="font-size:0.78rem;font-weight:900;color:var(--qn-warm);">${ico('mail', 13)} ${L('寄給未來的時光信箱', 'Scheduled Future Letters')} (${state.futureLetters.length})</div>
                        ${state.futureLetters.map((fl, i) => {
                            const isDue = fl.unlockAt <= Date.now();
                            return `
                                <div class="qn-future-card ${isDue ? 'due' : ''}">
                                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                                        <strong style="font-size:0.86rem;">${escapeHTML(fl.title)}</strong>
                                        <span class="qn-route-badge">${formatCountdown(fl.unlockAt)}</span>
                                    </div>
                                    <div style="font-size:0.72rem;color:var(--qn-sub);">${L('約定時間：', 'Scheduled: ')}${escapeHTML(new Date(fl.unlockAt).toLocaleString(isEn() ? 'en-US' : 'zh-TW'))}</div>
                                    ${(isDue && fl.opened) ? `<div style="font-size:0.84rem;line-height:1.58;white-space:pre-wrap;padding-top:4px;border-top:1px dashed var(--qn-border);">${escapeHTML(fl.body)}</div>` : ''}
                                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                        ${isDue && !fl.opened ? `<button type="button" class="qn-pill-btn primary" data-fl-open="${i}">${ico('sparkles', 12)} <span>${L('拆開這封信', 'Unseal Letter')}</span></button>` : ''}
                                        <button type="button" class="qn-pill-btn" data-fl-ics="${i}">${ico('bell', 12)} <span>${L('行事曆提醒 (.ics)', 'Calendar (.ics)')}</span></button>
                                        <a class="qn-pill-btn" href="${buildMailtoHref(fl)}" style="text-decoration:none;">${ico('mail', 12)} <span>${L('Email 草稿', 'Email')}</span></a>
                                        <button type="button" class="qn-pill-btn" data-fl-del="${i}">${ico('trash', 12)}</button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                ` : ''}

                ${state.logs.length === 0
                    ? `<div style="text-align:center;padding:42px 18px;color:var(--qn-sub);">${ico('sparkles', 34)}<div style="margin-top:8px;">${L('夜空還在等你點亮第一顆深潛星辰', 'Your sky is waiting for its first reflection star')}</div></div>`
                    : `
                    <div class="qn-star-map-box">
                        <canvas class="qn-star-canvas" id="qn-sky-canvas"></canvas>
                        <svg viewBox="0 0 400 175" width="100%" height="100%" fill="none" style="position:relative;z-index:2;">
                            ${linesSvg}${starsSvg}
                            <text x="16" y="162" font-size="10" fill="rgba(255,253,245,0.72)">${L(`已點亮 ${state.logs.length} 顆自我覺察星辰 · 點星星切換`, `${state.logs.length} reflection stars lit · Tap a star`)}</text>
                        </svg>
                    </div>
                    <div class="qn-scroll-card">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                            <div>
                                <div style="font-size:0.74rem;color:var(--qn-accent);font-weight:700;">${escapeHTML(activeLog.badge)} · ${escapeHTML(activeLog.date)} (${state.selectedStarIdx + 1}/${state.logs.length})</div>
                                <div style="font-size:1.05rem;font-weight:900;">${escapeHTML(activeLog.routeTitle)}</div>
                            </div>
                            <div style="display:flex;gap:5px;align-items:center;">
                                ${state.logs.length > 1 ? `<button type="button" class="qn-pill-btn" style="padding:4px 8px;" id="qn-star-prev" aria-label="${L('上一篇', 'Previous')}">${ico('arrowLeft', 12)}</button><button type="button" class="qn-pill-btn" style="padding:4px 8px;" id="qn-star-next" aria-label="${L('下一篇', 'Next')}">${ico('arrowRight', 12)}</button>` : ''}
                                <button type="button" class="qn-pill-btn" style="padding:4px 9px;" id="qn-star-dl" aria-label="${L('存圖卡', 'Save PNG')}">${ico('download', 12)}</button>
                                <button type="button" class="qn-pill-btn" style="padding:4px 9px;" id="qn-star-del" aria-label="${L('刪除紀錄', 'Delete')}">${ico('trash', 12)}</button>
                            </div>
                        </div>
                        ${activeLog.monster ? `<div style="display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:12px;background:var(--qn-surface-soft);">${renderMonsterVisual(activeLog.monster, 48)}<div style="font-size:0.78rem;"><strong>${escapeHTML(activeLog.monster.name || '')}</strong> · ${L('縮小至', 'Shrunk to')} ${Number(activeLog.monster.scale) || 100}%</div></div>` : ''}
                        ${typeof activeLog.buoyPre === 'number' && typeof activeLog.buoyPost === 'number' ? `<div style="font-size:0.78rem;color:var(--qn-accent);font-weight:800;">${L(`心湖水位：${activeLog.buoyPre}/10 → ${activeLog.buoyPost}/10`, `Mind-Lake Level: ${activeLog.buoyPre}/10 → ${activeLog.buoyPost}/10`)}</div>` : ''}
                        ${Array.isArray(activeLog.pebbles) && activeLog.pebbles.length ? `<div style="display:flex;gap:5px;flex-wrap:wrap;">${activeLog.pebbles.map(p => `<span class="qn-route-badge">${escapeHTML(p)}</span>`).join('')}</div>` : ''}
                        ${activeLog.items.map(it => `<div class="qn-scroll-item"><div class="qn-scroll-q">${escapeHTML(it.kicker)}</div><div class="qn-scroll-a">${escapeHTML(it.a)}</div></div>`).join('')}
                    </div>`
                }
            </div>
        `;
        el.querySelector('#qn-logs-back').onclick = () => { state.view = 'home'; render(); };
        el.querySelectorAll('[data-fl-open]').forEach(b => {
            b.onclick = () => {
                const idx = parseInt(b.dataset.flOpen, 10);
                if (state.futureLetters[idx]) {
                    state.futureLetters[idx].opened = true;
                    SafeStorage.setJSON(FUTURE_KEY, state.futureLetters);
                    playWaterDrop(640);
                    render();
                }
            };
        });
        el.querySelectorAll('[data-fl-ics]').forEach(b => {
            b.onclick = () => {
                const fl = state.futureLetters[parseInt(b.dataset.flIcs, 10)];
                if (fl) downloadLetterICS(fl);
            };
        });
        el.querySelectorAll('[data-fl-del]').forEach(b => {
            b.onclick = () => {
                const removed = state.futureLetters.splice(parseInt(b.dataset.flDel, 10), 1)[0];
                if (removed && removed.id) window.SafeNative?.cancelFutureLetter(removed.id);
                SafeStorage.setJSON(FUTURE_KEY, state.futureLetters);
                window.updateDueFutureLettersBanner?.();
                render();
            };
        });

        // 60fps twinkling sky behind constellation
        const skyCv = el.querySelector('#qn-sky-canvas');
        if (skyCv) {
            const sctx = skyCv.getContext('2d');
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const sr = skyCv.getBoundingClientRect();
            const sw = Math.max(260, sr.width || 400), sh = Math.max(140, sr.height || 175);
            skyCv.width = sw * dpr; skyCv.height = sh * dpr;
            sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const bgStars = Array.from({ length: 52 }, () => ({ x: Math.random() * sw, y: Math.random() * sh, r: 0.7 + Math.random() * 1.3, ph: Math.random() * 6.28 }));
            let meteor = null;
            const drawSky = (now) => {
                if (!isMounted) return;
                if (!document.hidden) {
                    sctx.clearRect(0, 0, sw, sh);
                    bgStars.forEach(s => {
                        const a = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.0025 + s.ph));
                        sctx.fillStyle = `rgba(255, 248, 224, ${a})`;
                        sctx.beginPath(); sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); sctx.fill();
                    });
                    if (!meteor && Math.random() < 0.008) meteor = { x: sw * (0.25 + Math.random() * 0.65), y: 12, vx: -5.5, vy: 2.6, life: 1 };
                    if (meteor) {
                        sctx.strokeStyle = `rgba(244, 220, 154, ${meteor.life})`;
                        sctx.lineWidth = 1.8;
                        sctx.beginPath(); sctx.moveTo(meteor.x, meteor.y); sctx.lineTo(meteor.x - meteor.vx * 5, meteor.y - meteor.vy * 5); sctx.stroke();
                        meteor.x += meteor.vx; meteor.y += meteor.vy; meteor.life -= 0.035;
                        if (meteor.life <= 0) meteor = null;
                    }
                }
                if (!window.SafeFX?.prefersReducedMotion?.()) skyRaf = requestAnimationFrame(drawSky);
            };
            skyRaf = requestAnimationFrame(drawSky);
        }
        el.querySelectorAll('[data-star]').forEach(g => {
            g.onclick = () => { state.selectedStarIdx = parseInt(g.dataset.star, 10); playWaterDrop(520); render(); };
        });
        const prevBtn = el.querySelector('#qn-star-prev');
        if (prevBtn) prevBtn.onclick = () => { state.selectedStarIdx = (state.selectedStarIdx - 1 + state.logs.length) % state.logs.length; playWaterDrop(500); render(); };
        const nextBtn = el.querySelector('#qn-star-next');
        if (nextBtn) nextBtn.onclick = () => { state.selectedStarIdx = (state.selectedStarIdx + 1) % state.logs.length; playWaterDrop(540); render(); };
        const dlBtn = el.querySelector('#qn-star-dl');
        if (dlBtn && activeLog) dlBtn.onclick = () => exportScrollPNG(activeLog);
        const delBtn = el.querySelector('#qn-star-del');
        if (delBtn && activeLog) {
            delBtn.onclick = () => {
                state.logs.splice(state.selectedStarIdx, 1);
                state.selectedStarIdx = 0;
                SafeStorage.setJSON(STORAGE_KEY, state.logs);
                render();
            };
        }
    };

    window.currentFeatureBack = () => {
        if (state.view === 'dive' && state.layerIdx > 0) { state.layerIdx--; render(); return true; }
        if (state.view !== 'home') { state.view = 'home'; render(); return true; }
        return false;
    };
    window.currentFeatureCleanup = () => {
        isMounted = false;
        if (pendingRouteRaf) cancelAnimationFrame(pendingRouteRaf);
        if (lakeRaf) cancelAnimationFrame(lakeRaf);
        if (skyRaf) cancelAnimationFrame(skyRaf);
        if (scaleRaf) cancelAnimationFrame(scaleRaf);
    };

    render();
};
