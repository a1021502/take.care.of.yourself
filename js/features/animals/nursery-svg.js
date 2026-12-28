/*
 * Safe Space - Animals Sub-Module: 20x Habitat Rooms & 8-Form Dough Pet SVG Art
 */
window.SafeAnimalsParts = window.SafeAnimalsParts || {};
window.SafeAnimalsParts.createNurserySvg = ({ getDoughStage, pickLeadingEvo }) => {
    // 20x Illustrated Living Sanctuary Room Backdrop SVG
    const renderHabitatRoomSVG = (roomId, tod) => {
        const uid = `anr_${roomId}_${tod.id}`;
        const stars = tod.id === 'night'
            ? `<circle cx="145" cy="36" r="1.7" fill="#FFF7D4"/><circle cx="176" cy="24" r="2" fill="#F4DC9A"/><circle cx="212" cy="40" r="1.4" fill="#FFF7D4"/><path d="M226 24 A10 10 0 1 1 215 35 A7.5 7.5 0 0 0 226 24 Z" fill="#F9E5A2"/>`
            : `<circle cx="214" cy="34" r="15" fill="#FCE5A8" opacity="0.88"/><circle cx="214" cy="34" r="24" fill="#FCE5A8" opacity="0.24"/><path d="M138 46 Q152 38 166 46 Q178 40 188 47 H132 Z" fill="#FFFFFF" opacity="0.72"/>`;

        if (roomId === 'tatami') {
            return `<svg viewBox="0 0 360 250" preserveAspectRatio="xMidYMid slice" fill="none">
                <defs>
                    <linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F6EFE2"/><stop offset="100%" stop-color="#E8DAC3"/></linearGradient>
                    <linearGradient id="${uid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tod.sky1}"/><stop offset="100%" stop-color="${tod.sky2}"/></linearGradient>
                </defs>
                <rect width="360" height="250" fill="url(#${uid}w)"/>
                <!-- Shoji Round Window -->
                <circle cx="180" cy="82" r="66" fill="url(#${uid}s)" stroke="#8C6D46" stroke-width="5"/>
                ${stars}
                <path d="M132 130 Q144 92 152 62 M214 134 Q206 96 202 72" stroke="#58754F" stroke-width="2.4" opacity="0.45"/>
                <path d="M148 84 Q162 76 168 84 Q156 90 148 84 Z M202 92 Q188 86 184 94 Q196 98 202 92 Z" fill="#7A9F6E" opacity="0.55"/>
                <line x1="114" y1="82" x2="246" y2="82" stroke="#8C6D46" stroke-width="2.2" opacity="0.65"/>
                <line x1="180" y1="16" x2="180" y2="148" stroke="#8C6D46" stroke-width="2.2" opacity="0.65"/>
                <circle cx="180" cy="82" r="66" stroke="#8C6D46" stroke-width="5"/>
                <!-- Wall Scroll & Hanging Matcha Tassel -->
                <rect x="28" y="34" width="44" height="84" rx="4" fill="#FFFDF8" stroke="#9E7E54" stroke-width="2"/>
                <line x1="22" y1="34" x2="78" y2="34" stroke="#6E5238" stroke-width="4" stroke-linecap="round"/>
                <line x1="22" y1="118" x2="78" y2="118" stroke="#6E5238" stroke-width="4" stroke-linecap="round"/>
                <circle cx="50" cy="74" r="14" stroke="#7A9F6E" stroke-width="2.6" stroke-dasharray="68 18" opacity="0.75"/>
                <!-- Tatami Woven Floor + Low Tea Table -->
                <rect x="0" y="168" width="360" height="82" fill="#DCE5C8"/>
                <rect x="0" y="168" width="360" height="8" fill="#6D865E"/>
                <line x1="0" y1="204" x2="360" y2="204" stroke="#9DB08A" stroke-width="1.4"/>
                <line x1="180" y1="176" x2="180" y2="250" stroke="#6D865E" stroke-width="4" opacity="0.45"/>
                <ellipse cx="180" cy="216" rx="92" ry="20" fill="#F2E4CE" stroke="#B6966B" stroke-width="2"/>
                <!-- Cozy Steaming Matcha Cup on Right -->
                <rect x="278" y="182" width="46" height="9" rx="3" fill="#9E7548" stroke="#6E4E2D" stroke-width="1.6"/>
                <path d="M292 182 V169 H310 V182 Z" fill="#A9C99E" stroke="#58754F" stroke-width="1.6"/>
                <path d="M298 165 Q295 159 299 154 M305 165 Q308 159 304 154" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
            </svg>`;
        }
        if (roomId === 'attic') {
            return `<svg viewBox="0 0 360 250" preserveAspectRatio="xMidYMid slice" fill="none">
                <defs>
                    <linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#35313E"/><stop offset="100%" stop-color="#4A414E"/></linearGradient>
                    <linearGradient id="${uid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tod.sky1}"/><stop offset="100%" stop-color="${tod.sky2}"/></linearGradient>
                </defs>
                <rect width="360" height="250" fill="url(#${uid}w)"/>
                <!-- Sloped Wooden Attic Beams -->
                <path d="M0 70 L90 0 H112 L0 90 Z M360 70 L270 0 H248 L360 90 Z" fill="#5D4B43" opacity="0.85"/>
                <!-- Arched Moon Dormer Window -->
                <path d="M126 146 V74 A54 54 0 0 1 234 74 V146 Z" fill="url(#${uid}s)" stroke="#8E7254" stroke-width="5"/>
                ${stars}
                <line x1="126" y1="96" x2="234" y2="96" stroke="#8E7254" stroke-width="2.5"/>
                <line x1="180" y1="20" x2="180" y2="146" stroke="#8E7254" stroke-width="2.5"/>
                <!-- Hanging Brass Star Mobile -->
                <line x1="78" y1="24" x2="78" y2="74" stroke="#D4A373" stroke-width="1.3"/>
                <path d="M78 72 l3 6 6.5 1-4.8 4.2 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5-4.8-4.2 6.5-1Z" fill="#F4DC9A" stroke="#A87643" stroke-width="1.2"/>
                <!-- Warm Floorboards & Knit Rug -->
                <rect x="0" y="168" width="360" height="82" fill="#635147"/>
                <line x1="0" y1="196" x2="360" y2="196" stroke="#4F3F36" stroke-width="1.5"/>
                <line x1="0" y1="224" x2="360" y2="224" stroke="#4F3F36" stroke-width="1.5"/>
                <ellipse cx="180" cy="214" rx="108" ry="24" fill="#9E7E6C" stroke="#E8D3B9" stroke-width="2.4" stroke-dasharray="8 5"/>
                <!-- Warm Amber Bedside Lamp -->
                <circle cx="308" cy="148" r="34" fill="#F6DC93" opacity="0.2"/>
                <path d="M294 156 L300 134 H316 L322 156 Z" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.8"/>
                <line x1="308" y1="156" x2="308" y2="176" stroke="#8C6D32" stroke-width="3"/>
                <ellipse cx="308" cy="177" rx="10" ry="3.5" fill="#8C6D32"/>
            </svg>`;
        }
        // Default: Matcha Botanical Greenhouse Sunroom
        return `<svg viewBox="0 0 360 250" preserveAspectRatio="xMidYMid slice" fill="none">
            <defs>
                <linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FAF4E8"/><stop offset="100%" stop-color="#EBF2E4"/></linearGradient>
                <linearGradient id="${uid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tod.sky1}"/><stop offset="100%" stop-color="${tod.sky2}"/></linearGradient>
            </defs>
            <rect width="360" height="250" fill="url(#${uid}w)"/>
            <!-- Grand Arched Conservatory Window -->
            <path d="M108 158 V76 A72 72 0 0 1 252 76 V158 Z" fill="url(#${uid}s)" stroke="#7A9F6E" stroke-width="4.5"/>
            ${stars}
            <path d="M108 134 Q146 116 184 132 T252 128 V158 H108 Z" fill="#9BC58B" opacity="0.45"/>
            <line x1="180" y1="4" x2="180" y2="158" stroke="#7A9F6E" stroke-width="2.2" opacity="0.72"/>
            <line x1="108" y1="102" x2="252" y2="102" stroke="#7A9F6E" stroke-width="2.2" opacity="0.72"/>
            <rect x="98" y="154" width="164" height="10" rx="5" fill="#E6D5BE" stroke="#9E7E54" stroke-width="1.8"/>
            <!-- Hanging Trailing Ivy Vines -->
            <path d="M46 0 V56 M46 18 Q34 22 32 32 Q42 30 46 24 M46 36 Q58 40 60 50 Q50 48 46 42" stroke="#58754F" stroke-width="2" fill="#A9C99E"/>
            <path d="M312 0 V64 M312 22 Q300 26 298 36 Q308 34 312 28 M312 42 Q324 46 326 56 Q316 54 312 48" stroke="#58754F" stroke-width="2" fill="#A9C99E"/>
            <!-- Sunlit Warm Oak Floor & Woven Matcha Cushion -->
            <rect x="0" y="168" width="360" height="82" fill="#E9DAC3"/>
            <line x1="0" y1="195" x2="360" y2="195" stroke="#D5C0A3" stroke-width="1.4"/>
            <line x1="0" y1="224" x2="360" y2="224" stroke="#D5C0A3" stroke-width="1.4"/>
            <!-- Soft Diagonal Sunbeam -->
            <polygon points="145,20 245,20 198,250 48,250" fill="#FFF8DA" opacity="${tod.id === 'night' ? '0.04' : '0.26'}"/>
            <!-- Potted Monstera Left + Terracotta Sprout Right -->
            <path d="M26 178 L32 152 H58 L64 178 Z" fill="#D68B75" stroke="#8C4F3E" stroke-width="1.7"/>
            <path d="M45 152 Q32 132 24 136 Q34 148 45 152 Z M45 152 Q58 128 68 134 Q58 148 45 152 Z M45 152 Q44 126 48 120 Q53 136 45 152 Z" fill="#7A9F6E" stroke="#486340" stroke-width="1.4"/>
            <ellipse cx="180" cy="216" rx="98" ry="22" fill="#EBF2EA" stroke="#7A9F6E" stroke-width="2"/>
            <ellipse cx="180" cy="216" rx="80" ry="15" stroke="#A9C99E" stroke-width="1.3" stroke-dasharray="5 5"/>
        </svg>`;
    };

    const HINOKI_TUB_SVG = `<svg viewBox="0 0 200 78" fill="none">
        <ellipse cx="100" cy="22" rx="84" ry="16" fill="#EBF6FC" stroke="#8A6844" stroke-width="2.4"/>
        <circle cx="48" cy="18" r="10" fill="#FFFFFF" opacity="0.92"/><circle cx="66" cy="14" r="13" fill="#FFFFFF" opacity="0.95"/>
        <circle cx="136" cy="15" r="12" fill="#FFFFFF" opacity="0.95"/><circle cx="154" cy="20" r="9" fill="#FFFFFF" opacity="0.9"/>
        <path d="M18 22 L28 68 Q100 78 172 68 L182 22 Q100 36 18 22 Z" fill="#E0BE91" stroke="#8A6844" stroke-width="2.4"/>
        <path d="M21 38 Q100 50 179 38 M24 54 Q100 66 176 54" stroke="#B88E5A" stroke-width="3.2"/>
        <line x1="62" y1="30" x2="66" y2="71" stroke="#A87E4E" stroke-width="1.2" opacity="0.6"/>
        <line x1="100" y1="34" x2="100" y2="73" stroke="#A87E4E" stroke-width="1.2" opacity="0.6"/>
        <line x1="138" y1="30" x2="134" y2="71" stroke="#A87E4E" stroke-width="1.2" opacity="0.6"/>
    </svg>`;

    // 20x Multi-Stage & 8-Form Museum-Grade Dough-Animal SVG Renderer!
    let dpSvgSeq = 0;
    const renderDoughPetSVG = (pet, mood = 'happy') => {
        const u = `dp${++dpSvgSeq}`;
        const st = getDoughStage(pet.xp);
        const lead = pickLeadingEvo(pet);

        const reducedM = Boolean(window.SafeFX?.prefersReducedMotion?.());
        const blinkAnim0 = reducedM ? '' : '<animate attributeName="ry" values="3.2;3.2;0.4;3.2" keyTimes="0;0.92;0.96;1" dur="4s" repeatCount="indefinite"/>';
        // Stage 0: Warm Nestling Starter Puff inside Woven Linen Basket!
        if (st === 0) {
            const happyFace = mood === 'ecstatic'
                ? `<path d="M40 53 Q44 48 48 53 M64 53 Q68 48 72 53" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/><path d="M52 59 Q56 64 60 59" stroke="#5C5552" stroke-width="2" stroke-linecap="round"/>`
                : pet.napping || mood === 'nap'
                    ? `<path d="M41 53 Q44 56 47 53 M65 53 Q68 56 71 53" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>`
                    : `<ellipse cx="44" cy="53" rx="3.2" ry="3.2" fill="#5C5552">${blinkAnim0}</ellipse><circle cx="42.9" cy="51.9" r="1.1" fill="#FFFFFF"/><ellipse cx="68" cy="53" rx="3.2" ry="3.2" fill="#5C5552">${blinkAnim0}</ellipse><circle cx="66.9" cy="51.9" r="1.1" fill="#FFFFFF"/><path d="M52 60 Q56 63 60 60" stroke="#5C5552" stroke-width="1.9" stroke-linecap="round"/>`;
            return `<svg viewBox="0 0 112 104" width="136" height="126" fill="none" style="overflow:visible;">
                <defs>
                    <radialGradient id="${u}e" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="72%" stop-color="#FFF9F0"/><stop offset="100%" stop-color="#EFE4D2"/></radialGradient>
                </defs>
                <ellipse cx="56" cy="94" rx="38" ry="7" fill="rgba(92,85,82,0.16)"/>
                <!-- Warm Glow Halo -->
                <circle cx="56" cy="52" r="36" fill="#F4DC9A" opacity="0.2"/>
                <!-- Baby Dough Puff peeking out -->
                <path d="M56 26 C39 26 27 38 27 58 C27 72 38 78 56 78 C74 78 85 72 85 58 C85 38 73 26 56 26 Z" fill="url(#${u}e)" stroke="#6B5E57" stroke-width="2.4"/>
                <path d="M38 38 Q46 31 57 31" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
                <path d="M56 26 C52 16 61 13 64 21 C60 25 58 26 56 26 Z" fill="#9BC58B" stroke="#58754F" stroke-width="1.5"/>
                <ellipse cx="36" cy="59" rx="4.5" ry="2.6" fill="#FFD1DC" opacity="0.85"/>
                <ellipse cx="76" cy="59" rx="4.5" ry="2.6" fill="#FFD1DC" opacity="0.85"/>
                ${happyFace}
                <!-- Woven Cozy Linen Nest Basket -->
                <path d="M18 64 Q56 76 94 64 L85 90 Q56 98 27 90 Z" fill="#E3CCA8" stroke="#8C6D46" stroke-width="2.2" stroke-linejoin="round"/>
                <path d="M22 74 Q56 85 90 74 M26 83 Q56 92 86 83" stroke="#B89464" stroke-width="1.6"/>
                <path d="M18 64 Q56 56 94 64" stroke="#FFFDF8" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M24 22 l2 4 4.5.7-3.2 3 .8 4.4-4.1-2.2-4.1 2.2.8-4.4-3.2-3 4.5-.7Z" fill="#F4DC9A"/>
            </svg>`;
        }

        const scale = st === 1 ? 0.84 : st === 2 ? 0.94 : st === 3 ? 1.04 : 1.14;
        const fillTop = st === 4 ? lead.color : st === 3 ? '#FFFDF8' : '#FFFFFF';
        const fillBot = st === 4 ? lead.color2 : st === 3 ? '#F5EAE0' : '#F3ECE2';
        const stroke = st === 4 ? lead.stroke : '#5C5552';

        let backLayer = '';
        let topLayer = '';
        let frontLayer = '';
        if (st >= 2) {
            const id = lead.id;
            const earOp = st === 2 ? '0.62' : '1';
            if (id === 'cat') {
                topLayer = `<g opacity="${earOp}"><path d="M22 36 L16 10 L42 24 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 31 L21 17 L35 25 Z" fill="#F9C9C7"/><path d="M78 36 L84 10 L58 24 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><path d="M76 31 L79 17 L65 25 Z" fill="#F9C9C7"/>${st >= 3 ? `<path d="M43 22 V31 M50 19 V32 M57 22 V31" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>` : ''}</g>`;
                if (st >= 3) backLayer = `<path d="M84 74 C104 68 102 42 88 45 C81 47 85 57 91 56" stroke="${stroke}" stroke-width="7.5" stroke-linecap="round" fill="none"/><path d="M84 74 C104 68 102 42 88 45" stroke="${fillTop}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
                if (st === 4) frontLayer = `<path d="M10 58 L24 60 M9 65 L24 65 M90 58 L76 60 M91 65 L76 65" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round"/><path d="M24 77 Q50 86 76 77" stroke="#7A9F6E" stroke-width="3.8" stroke-linecap="round"/><circle cx="50" cy="83" r="4.5" fill="#F6DC93" stroke="#8C6D32" stroke-width="1.4"/>`;
            } else if (id === 'shiba') {
                topLayer = `<g opacity="${earOp}"><path d="M22 36 L15 12 L41 23 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><path d="M78 36 L85 12 L59 23 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>${st >= 3 ? `<ellipse cx="37" cy="43" rx="5" ry="3" fill="#FFFDF8"/><ellipse cx="63" cy="43" rx="5" ry="3" fill="#FFFDF8"/>` : ''}</g>`;
                if (st >= 3) backLayer = `<path d="M82 68 C100 58 97 34 82 43 C75 48 82 57 88 52" stroke="${stroke}" stroke-width="8.5" stroke-linecap="round" fill="none"/><path d="M82 68 C100 58 97 34 82 43" stroke="${fillTop}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
                if (st === 4) frontLayer = `<path d="M22 72 Q50 62 78 72 C74 91 26 91 22 72 Z" fill="#FFFDF8" opacity="0.94"/><path d="M20 76 Q50 87 80 76" stroke="#D67D68" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="84" r="5" fill="#F4DC9A" stroke="#8C5B2C" stroke-width="1.5"/>`;
            } else if (id === 'capybara') {
                topLayer = `<g opacity="${earOp}"><circle cx="23" cy="30" r="7.5" fill="${fillTop}" stroke="${stroke}" stroke-width="2.2"/><circle cx="77" cy="30" r="7.5" fill="${fillTop}" stroke="${stroke}" stroke-width="2.2"/>${st >= 3 ? `<circle cx="50" cy="13" r="10" fill="#F29E4C" stroke="#8C5422" stroke-width="2"/><path d="M50 3 C55 -1 60 1 61 6 C56 7 53 7 50 3 Z" fill="#7A9F6E" stroke="#4D6B44" stroke-width="1.4"/>` : ''}</g>`;
                if (st === 4) frontLayer = `<ellipse cx="50" cy="64" rx="16" ry="9.5" fill="#B89572" opacity="0.62"/><path d="M16 78 Q50 88 84 78" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.65"/>`;
            } else if (id === 'bunny') {
                topLayer = `<g opacity="${earOp}"><ellipse cx="16" cy="49" rx="9.5" ry="23" transform="rotate(18 16 49)" fill="${fillTop}" stroke="${stroke}" stroke-width="2.3"/><ellipse cx="16" cy="51" rx="4.8" ry="15" transform="rotate(18 16 51)" fill="#FADADD"/><ellipse cx="84" cy="49" rx="9.5" ry="23" transform="rotate(-18 84 49)" fill="${fillTop}" stroke="${stroke}" stroke-width="2.3"/><ellipse cx="84" cy="51" rx="4.8" ry="15" transform="rotate(-18 84 51)" fill="#FADADD"/></g>`;
                if (st === 4) frontLayer = `<path d="M46 61 L50 64 L54 61" stroke="#E5989B" stroke-width="2.3" stroke-linecap="round"/><circle cx="42" cy="20" r="4" fill="#F9CDD2" stroke="#996A72" stroke-width="1.2"/><circle cx="50" cy="17" r="4.5" fill="#F6DC93" stroke="#996A72" stroke-width="1.2"/><circle cx="58" cy="20" r="4" fill="#CFE3C8" stroke="#58754F" stroke-width="1.2"/>`;
            } else if (id === 'hamster') {
                topLayer = `<g opacity="${earOp}"><circle cx="23" cy="28" r="9" fill="${fillTop}" stroke="${stroke}" stroke-width="2.3"/><circle cx="23" cy="28" r="4.8" fill="#FADADD"/><circle cx="77" cy="28" r="9" fill="${fillTop}" stroke="${stroke}" stroke-width="2.3"/><circle cx="77" cy="28" r="4.8" fill="#FADADD"/></g>`;
                if (st === 4) frontLayer = `<ellipse cx="21" cy="68" rx="12" ry="8.5" fill="#FFFDF8" stroke="${stroke}" stroke-width="1.5" opacity="0.94"/><ellipse cx="79" cy="68" rx="12" ry="8.5" fill="#FFFDF8" stroke="${stroke}" stroke-width="1.5" opacity="0.94"/><path d="M50 74 C55 77 56 83 52 87 C48 87 45 83 47 77 Z" fill="#C4B6A4" stroke="${stroke}" stroke-width="1.5"/>`;
            } else if (id === 'owl') {
                topLayer = `<g opacity="${earOp}"><path d="M22 34 L18 16 L35 26 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.2"/><path d="M78 34 L82 16 L65 26 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.2"/></g>`;
                if (st >= 3) backLayer = `<ellipse cx="11" cy="62" rx="9.5" ry="19" transform="rotate(14 11 62)" fill="#E2D9EC" stroke="${stroke}" stroke-width="2.2"/><ellipse cx="89" cy="62" rx="9.5" ry="19" transform="rotate(-14 89 62)" fill="#E2D9EC" stroke="${stroke}" stroke-width="2.2"/>`;
                if (st === 4) frontLayer = `<polygon points="46,59 54,59 50,66" fill="#F2B866" stroke="${stroke}" stroke-width="1.5"/><path d="M34 76 Q40 82 46 76 M46 78 Q50 84 54 78 M54 76 Q60 82 66 76" stroke="#B6A4C4" stroke-width="1.9" stroke-linecap="round"/>`;
            } else if (id === 'fox') {
                topLayer = `<g opacity="${earOp}"><path d="M20 38 L11 8 L42 23 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 15 L19 25 L27 21 Z" fill="#5C4438"/><path d="M80 38 L89 8 L58 23 Z" fill="${fillTop}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><path d="M85 15 L81 25 L73 21 Z" fill="#5C4438"/></g>`;
                if (st >= 3) backLayer = `<path d="M78 76 C106 72 108 40 89 39 C78 39 76 54 82 62" fill="${fillTop}" stroke="${stroke}" stroke-width="2.4"/><path d="M90 41 C97 41 100 47 98 54 C92 53 89 48 90 41 Z" fill="#FFFDF8"/>`;
                if (st === 4) frontLayer = `<path d="M18 68 Q34 61 50 72 Q66 61 82 68 C78 89 22 89 18 68 Z" fill="#FFFDF8" opacity="0.93"/>`;
            } else if (id === 'otter') {
                topLayer = `<g opacity="${earOp}"><circle cx="19" cy="36" r="7.5" fill="${fillTop}" stroke="${stroke}" stroke-width="2.2"/><circle cx="81" cy="36" r="7.5" fill="${fillTop}" stroke="${stroke}" stroke-width="2.2"/></g>`;
                if (st === 4) frontLayer = `<ellipse cx="50" cy="60" rx="18" ry="12" fill="#FFFDF8" opacity="0.9"/><polygon points="46,56 54,56 50,61" fill="#5C4C42"/><path d="M37 78 C37 70 43 67 50 67 C57 67 63 70 63 78 C63 85 57 87 50 87 C43 87 37 85 37 78 Z" fill="#F4D7CE" stroke="#8C5B4D" stroke-width="1.8"/><path d="M50 67 V86 M44 69 L47 85 M56 69 L53 85" stroke="#B87D6D" stroke-width="1.2"/>`;
            }
        }

        let face = '';
        if (pet.napping || mood === 'nap') {
            face = `<path d="M30 55 Q36 59 42 55 M58 55 Q64 59 70 55" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/><path d="M46 66 Q50 69 54 66" stroke="${stroke}" stroke-width="2.1" stroke-linecap="round"/><text x="76" y="26" font-size="14" font-weight="900" fill="#9BC58B">Z</text><text x="86" y="16" font-size="11" font-weight="900" fill="#F4DC9A">z</text>`;
        } else if (mood === 'ecstatic') {
            face = `<path d="M29 55 Q36 46 43 55 M57 55 Q64 46 71 55" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/><path d="M41 64 Q50 75 59 64" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
        } else if (mood === 'eat') {
            face = `<path d="M30 53 Q36 48 42 53 M58 53 Q64 48 70 53" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/><circle cx="50" cy="67" r="5" fill="#D67D68" stroke="${stroke}" stroke-width="1.8"/>`;
        } else {
            const blinkAnim = reducedM ? '' : '<animate attributeName="ry" values="4.8;4.8;0.5;4.8" keyTimes="0;0.91;0.95;1" dur="3.8s" repeatCount="indefinite"/>';
            // Unified 10-o'clock upper-left catchlights
            face = `<ellipse cx="35" cy="53" rx="4.6" ry="4.8" fill="${stroke}">${blinkAnim}</ellipse><circle cx="33.4" cy="51.2" r="1.7" fill="#FFFFFF"/><ellipse cx="65" cy="53" rx="4.6" ry="4.8" fill="${stroke}">${blinkAnim}</ellipse><circle cx="63.4" cy="51.2" r="1.7" fill="#FFFFFF"/><path d="M44 64 Q50 70 56 64" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>`;
        }

        return `<svg viewBox="0 0 112 104" width="${Math.round(138 * scale)}" height="${Math.round(128 * scale)}" fill="none" style="overflow:visible;">
            <defs>
                <radialGradient id="${u}b" cx="34%" cy="28%" r="72%"><stop offset="0%" stop-color="${fillTop}"/><stop offset="100%" stop-color="${fillBot}"/></radialGradient>
            </defs>
            <ellipse cx="56" cy="96" rx="35" ry="6.5" fill="rgba(74,58,44,0.16)"/>
            <g transform="translate(6 4)">
                ${backLayer}
                ${topLayer}
                <path d="M50 18 C27 18 11 33 11 61 C11 84 25 93 50 93 C75 93 89 84 89 61 C89 33 73 18 50 18 Z" fill="url(#${u}b)" stroke="${stroke}" stroke-width="2.6"/>
                <path d="M26 35 Q36 24 52 24" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity="0.7"/>
                ${frontLayer}
                <ellipse cx="24" cy="61" rx="6.2" ry="3.8" fill="#F5BDB2" opacity="0.88"/>
                <ellipse cx="76" cy="61" rx="6.2" ry="3.8" fill="#F5BDB2" opacity="0.88"/>
                ${face}
            </g>
        </svg>`;
    };

    return { renderHabitatRoomSVG, HINOKI_TUB_SVG, renderDoughPetSVG };
};
