/*
 * Safe Space - Jokes Sub-Module: 24 Hand-Drawn Comedy Buddy SVG Portraits, Scenic Backdrops, Stickers & Snacks
 */
window.SafeJokesArt = (() => {
    const buildScenicBackdrop = (scene = 'garden', accent = '#7A9F6E') => {
        if (scene === 'arctic') {
            return `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" fill="none">
                <path d="M0 150 L72 82 L144 134 L228 66 L312 128 L360 98 L360 220 L0 220 Z" fill="rgba(255,255,255,0.42)"/>
                <path d="M72 82 L94 106 L74 100 L56 108 Z M228 66 L252 94 L229 88 L206 96 Z" fill="#FFFFFF" opacity="0.88"/>
                <path d="M24 44 Q110 18 196 42 T346 34" stroke="rgba(255,255,255,0.6)" stroke-width="14" stroke-linecap="round" opacity="0.45"/>
                <circle cx="52" cy="54" r="2.6" fill="#FFFFFF"/><circle cx="305" cy="48" r="3" fill="#FFFFFF"/><circle cx="272" cy="74" r="2" fill="#FFFFFF"/>
                <path d="M38 112 v10 M33 117 h10 M322 104 v10 M317 109 h10" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
            </svg>`;
        }
        if (scene === 'study') {
            return `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" fill="none">
                <rect x="20" y="34" width="76" height="140" rx="8" fill="rgba(139,106,68,0.12)"/>
                <rect x="264" y="34" width="76" height="140" rx="8" fill="rgba(139,106,68,0.12)"/>
                <line x1="20" y1="78" x2="96" y2="78" stroke="rgba(139,106,68,0.22)" stroke-width="2.5"/>
                <line x1="20" y1="120" x2="96" y2="120" stroke="rgba(139,106,68,0.22)" stroke-width="2.5"/>
                <line x1="264" y1="78" x2="340" y2="78" stroke="rgba(139,106,68,0.22)" stroke-width="2.5"/>
                <line x1="264" y1="120" x2="340" y2="120" stroke="rgba(139,106,68,0.22)" stroke-width="2.5"/>
                <circle cx="180" cy="78" r="64" fill="rgba(255,250,235,0.52)"/>
                <circle cx="180" cy="78" r="46" stroke="rgba(201,162,75,0.32)" stroke-width="1.5" stroke-dasharray="4 5"/>
            </svg>`;
        }
        if (scene === 'stage') {
            return `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" fill="none">
                <polygon points="75,0 120,0 205,220 40,220" fill="rgba(255,252,235,0.38)"/>
                <polygon points="240,0 285,0 320,220 155,220" fill="rgba(244,220,154,0.28)"/>
                <path d="M0 0 Q42 28 32 95 Q16 140 0 165 Z" fill="rgba(214,125,104,0.2)"/>
                <path d="M360 0 Q318 28 328 95 Q344 140 360 165 Z" fill="rgba(214,125,104,0.2)"/>
                <path d="M52 54 l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1Z" fill="rgba(212,163,115,0.55)"/>
                <path d="M308 58 l2.5 5 5 .8-3.8 3.2.8 5-4.5-2.5-4.5 2.5.8-5-3.8-3.2 5-.8Z" fill="rgba(122,159,110,0.55)"/>
            </svg>`;
        }
        if (scene === 'night') {
            return `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" fill="none">
                <circle cx="294" cy="54" r="24" fill="#F6DC93" opacity="0.22"/>
                <path d="M299 42 A14 14 0 1 1 285 57 A10.5 10.5 0 0 0 299 42 Z" fill="#F9E5A2"/>
                <circle cx="54" cy="48" r="2.2" fill="#FFF7D6"/><circle cx="96" cy="72" r="1.6" fill="#FFF7D6"/>
                <circle cx="144" cy="36" r="2" fill="#F4DC9A"/><circle cx="236" cy="44" r="1.8" fill="#FFF7D6"/>
                <circle cx="322" cy="96" r="2" fill="#F4DC9A"/><circle cx="42" cy="112" r="1.8" fill="#FFF7D6"/>
                <path d="M0 168 Q90 144 180 164 T360 156 L360 220 L0 220 Z" fill="rgba(255,255,255,0.1)"/>
                <circle cx="88" cy="126" r="5" fill="#F6E199" opacity="0.45"/><circle cx="274" cy="132" r="6" fill="#F6E199" opacity="0.38"/>
            </svg>`;
        }
        if (scene === 'onsen') {
            return `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" fill="none">
                <rect x="34" y="20" width="8" height="190" rx="4" fill="rgba(122,159,110,0.22)"/>
                <rect x="318" y="16" width="9" height="195" rx="4" fill="rgba(122,159,110,0.22)"/>
                <path d="M42 64 Q64 52 72 62 Q58 72 42 64 Z M318 76 Q296 64 288 74 Q302 84 318 76 Z" fill="rgba(122,159,110,0.34)"/>
                <path d="M76 118 Q68 92 84 74 M282 114 Q292 88 274 70 M180 56 Q172 34 186 18" stroke="rgba(255,255,255,0.72)" stroke-width="5" stroke-linecap="round"/>
                <ellipse cx="180" cy="186" rx="165" ry="38" fill="rgba(166,204,218,0.28)"/>
            </svg>`;
        }
        // cafe / bedroom / garden soft sunlit studio
        return `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" fill="none">
            <circle cx="180" cy="86" r="78" fill="rgba(255,255,255,0.42)"/>
            <circle cx="58" cy="58" r="24" fill="rgba(255,255,255,0.35)"/>
            <circle cx="304" cy="64" r="30" fill="rgba(255,255,255,0.3)"/>
            <path d="M0 174 Q90 148 180 168 T360 160 L360 220 L0 220 Z" fill="${accent}" opacity="0.14"/>
            <path d="M40 128 Q54 114 62 128 Q50 136 40 128 Z M306 116 Q320 102 328 116 Q316 124 306 116 Z" fill="${accent}" opacity="0.28"/>
        </svg>`;
    };

    // 10x Intricate Layered Hand-Drawn Buddy SVGs (unique SVG gradient IDs via counter)
    let svgSeq = 0;
    const getBuddyAvatar = (id, size = 46, lvl = 1) => {
        const u = `jk${++svgSeq}`;
        const crown = lvl >= 3
            ? `<g><path d="M35 17 L40 6 L50 13 L60 6 L65 17 Z" fill="#F6DC93" stroke="#8C6D32" stroke-width="1.8" stroke-linejoin="round"/><circle cx="40" cy="6" r="2" fill="#FFFDF9"/><circle cx="50" cy="11" r="2.2" fill="#D67D68"/><circle cx="60" cy="6" r="2" fill="#FFFDF9"/></g>`
            : '';
        const starPin = lvl >= 2
            ? `<path d="M81 26 l2.2 4.4 4.8.8-3.4 3.4.8 4.8-4.4-2.2-4.4 2.2.8-4.8-3.4-3.4 4.8-.8Z" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.3"/>`
            : '';

        const map = {
            ice: `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
                <defs>
                    <radialGradient id="${u}b" cx="38%" cy="32%" r="65%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="62%" stop-color="#E7F4FC"/><stop offset="100%" stop-color="#C3E1F2"/></radialGradient>
                    <linearGradient id="${u}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EAF7FF"/><stop offset="100%" stop-color="#9BCBE4"/></linearGradient>
                </defs>
                ${crown}
                <ellipse cx="50" cy="94" rx="34" ry="4.5" fill="rgba(84,122,140,0.16)"/>
                <!-- Translucent Faceted Ice Cube Crown -->
                <g transform="translate(38 7) rotate(-10)">
                    <polygon points="4,14 14,4 28,8 22,22 8,24" fill="url(#${u}c)" stroke="#547A8C" stroke-width="1.8" stroke-linejoin="round"/>
                    <path d="M14 4 L12 16 L22 22 M12 16 L4 14" stroke="#FFFFFF" stroke-width="1.4" opacity="0.8"/>
                </g>
                <!-- Soft Dough Body with Frosted Sheen -->
                <path d="M50 20 C29 20 12 35 12 63 C12 85 26 93 50 93 C74 93 88 85 88 63 C88 35 71 20 50 20 Z" fill="url(#${u}b)" stroke="#547A8C" stroke-width="2.5"/>
                <path d="M26 36 Q34 26 48 25" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>
                <!-- Vintage Round Ice Spectacles with Glint -->
                <circle cx="36" cy="54" r="9.5" fill="rgba(255,255,255,0.78)" stroke="#476B7C" stroke-width="2.2"/>
                <circle cx="64" cy="54" r="9.5" fill="rgba(255,255,255,0.78)" stroke="#476B7C" stroke-width="2.2"/>
                <path d="M45.5 54 Q50 51.5 54.5 54" stroke="#476B7C" stroke-width="2"/>
                <line x1="18" y1="51" x2="26.5" y2="53" stroke="#476B7C" stroke-width="1.8"/>
                <line x1="73.5" y1="53" x2="82" y2="51" stroke="#476B7C" stroke-width="1.8"/>
                <circle cx="36" cy="54" r="3" fill="#3D5A68"/><circle cx="34.8" cy="52.6" r="1.1" fill="#FFFFFF"/>
                <circle cx="64" cy="54" r="3" fill="#3D5A68"/><circle cx="62.8" cy="52.6" r="1.1" fill="#FFFFFF"/>
                <path d="M31 48 L35 51 M59 48 L63 51" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
                <!-- Rosy Frost Cheeks & Calm Smirk -->
                <ellipse cx="23" cy="64" rx="5.2" ry="3.2" fill="#B8DFF2" opacity="0.85"/>
                <ellipse cx="77" cy="64" rx="5.2" ry="3.2" fill="#B8DFF2" opacity="0.85"/>
                <path d="M44 67 Q50 72 56 67" stroke="#476B7C" stroke-width="2.2" stroke-linecap="round"/>
                <!-- Cozy Knit Striped Scarf -->
                <path d="M18 76 Q50 87 82 76 C84 82 78 88 50 90 C22 88 16 82 18 76 Z" fill="#7CA8BF" stroke="#476B7C" stroke-width="1.9"/>
                <path d="M34 80 L32 88 M50 82 L50 90 M66 80 L68 88" stroke="#E7F4FC" stroke-width="2.2" stroke-linecap="round"/>
                <rect x="62" y="79" width="11" height="15" rx="4" fill="#95BFD4" stroke="#476B7C" stroke-width="1.8" transform="rotate(8 67 86)"/>
                <!-- Floating Snowflake Sparkles -->
                <path d="M12 28 V36 M8 32 H16" stroke="#85B8D2" stroke-width="1.6" stroke-linecap="round"/>
                <circle cx="88" cy="36" r="2.2" fill="#A6D4EA"/>
                ${starPin}
            </svg>`,

            detective: `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
                <defs>
                    <radialGradient id="${u}b" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="70%" stop-color="#FDF7EB"/><stop offset="100%" stop-color="#EFE2CA"/></radialGradient>
                    <linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#DFC191"/><stop offset="100%" stop-color="#B8905E"/></linearGradient>
                </defs>
                ${crown}
                <ellipse cx="50" cy="94" rx="34" ry="4.5" fill="rgba(122,95,61,0.16)"/>
                <!-- Warm Dough Body -->
                <path d="M50 24 C30 24 13 38 13 64 C13 85 26 93 50 93 C74 93 87 85 87 64 C87 38 70 24 50 24 Z" fill="url(#${u}b)" stroke="#7A5F3D" stroke-width="2.5"/>
                <!-- Houndstooth / Plaid Deerstalker Hat -->
                <path d="M18 35 C22 14 78 14 82 35 Z" fill="url(#${u}h)" stroke="#6B4E2D" stroke-width="2.2"/>
                <path d="M35 18 V33 M50 15 V33 M65 18 V33 M23 26 H77" stroke="#8C673D" stroke-width="1.1" opacity="0.55"/>
                <path d="M11 36 Q50 27 89 36 Q50 39 11 36 Z" fill="#C49E6C" stroke="#6B4E2D" stroke-width="2" stroke-linejoin="round"/>
                <circle cx="50" cy="14" r="3.5" fill="#7A5F3D"/>
                <!-- Checkered Capelet Collar & Brass Clasp -->
                <path d="M20 77 Q50 86 80 77 L84 87 Q50 95 16 87 Z" fill="#D9B98A" stroke="#6B4E2D" stroke-width="1.9"/>
                <path d="M40 81 L50 86 L60 81" stroke="#6B4E2D" stroke-width="1.6" fill="#FFFDF8"/>
                <circle cx="50" cy="85" r="3" fill="#F2D184" stroke="#6B4E2D" stroke-width="1.4"/>
                <!-- Clever Detective Expression -->
                <path d="M29 48 Q36 44 42 48" stroke="#6B4E2D" stroke-width="2.1" stroke-linecap="round"/>
                <path d="M58 46 Q64 49 71 45" stroke="#6B4E2D" stroke-width="2.1" stroke-linecap="round"/>
                <circle cx="36" cy="56" r="3.8" fill="#5C5552"/><circle cx="34.6" cy="54.5" r="1.3" fill="#FFF"/>
                <circle cx="64" cy="56" r="3.8" fill="#5C5552"/><circle cx="62.6" cy="54.5" r="1.3" fill="#FFF"/>
                <ellipse cx="26" cy="64" rx="4.5" ry="2.8" fill="#F5CBB8" opacity="0.8"/>
                <ellipse cx="74" cy="64" rx="4.5" ry="2.8" fill="#F5CBB8" opacity="0.8"/>
                <path d="M43 68 Q51 74 58 66" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
                <!-- Ornate Brass Magnifying Glass with Crystal Sheen -->
                <g transform="translate(76 68)">
                    <circle cx="0" cy="0" r="12" fill="#E6F3F8" stroke="#8C6332" stroke-width="2.8"/>
                    <circle cx="0" cy="0" r="9.5" stroke="#F4DC9A" stroke-width="1.1"/>
                    <path d="M-5 -5 Q-1 -8 4 -4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
                    <line x1="8.5" y1="8.5" x2="18" y2="18" stroke="#6B4E2D" stroke-width="4.2" stroke-linecap="round"/>
                    <line x1="8.5" y1="8.5" x2="18" y2="18" stroke="#D4A373" stroke-width="1.6" stroke-linecap="round"/>
                </g>
                ${starPin}
            </svg>`,

            toast: `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
                <defs>
                    <linearGradient id="${u}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF9EE"/><stop offset="72%" stop-color="#FCECD5"/><stop offset="100%" stop-color="#EDD1AB"/></linearGradient>
                    <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D98A54"/><stop offset="100%" stop-color="#B8623A"/></linearGradient>
                </defs>
                ${crown}
                <ellipse cx="50" cy="94" rx="35" ry="4.5" fill="rgba(166,101,78,0.16)"/>
                <!-- Warm Steam Wisps -->
                <path d="M26 14 Q23 8 27 4 M74 16 Q77 10 73 5" stroke="#D9B296" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
                <!-- Golden-Crusted Toast-Dough Body -->
                <path d="M50 18 C28 18 12 32 13 62 C13 84 26 93 50 93 C74 93 87 84 87 62 C88 32 72 18 50 18 Z" fill="url(#${u}t)" stroke="#A6654E" stroke-width="2.8"/>
                <!-- Dripping Caramel Glaze Crown -->
                <path d="M21 36 C26 20 74 20 79 36 C73 39 70 33 65 38 C59 44 55 34 49 40 C43 45 38 34 32 39 C27 42 24 38 21 36 Z" fill="url(#${u}g)" opacity="0.88"/>
                <!-- Melting Butter Pat -->
                <g transform="translate(50 22) rotate(-8)">
                    <rect x="-13" y="-8" width="26" height="14" rx="4" fill="#FCE292" stroke="#A6654E" stroke-width="1.9"/>
                    <path d="M-8 -4 H6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
                </g>
                <!-- Sleepy Cozy Half-Lidded Eyes -->
                <path d="M27 52 H44 M56 52 H73" stroke="#5C5552" stroke-width="2.4" stroke-linecap="round"/>
                <path d="M31 53 A4.5 4.5 0 0 0 40 53 Z" fill="#5C5552"/>
                <path d="M60 53 A4.5 4.5 0 0 0 69 53 Z" fill="#5C5552"/>
                <ellipse cx="24" cy="62" rx="5.5" ry="3.2" fill="#F5BEA8" opacity="0.88"/>
                <ellipse cx="76" cy="62" rx="5.5" ry="3.2" fill="#F5BEA8" opacity="0.88"/>
                <path d="M44 68 Q50 65 56 68" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>
                <!-- Cozy Knitted Sofa Blanket Draped Across Lower Body -->
                <path d="M14 74 Q50 67 86 74 C85 87 72 93 50 93 C28 93 15 87 14 74 Z" fill="#F3E5D4" stroke="#B68A6E" stroke-width="1.8"/>
                <path d="M26 78 Q50 74 74 78 M24 85 Q50 82 76 85" stroke="#D9B496" stroke-width="1.5" stroke-dasharray="4 4"/>
                ${starPin}
            </svg>`,

            manzai: `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
                <defs>
                    <radialGradient id="${u}m" cx="35%" cy="32%" r="68%"><stop offset="0%" stop-color="#F7FCF5"/><stop offset="100%" stop-color="#C8E0BF"/></radialGradient>
                    <radialGradient id="${u}r" cx="35%" cy="32%" r="68%"><stop offset="0%" stop-color="#FFF5F2"/><stop offset="100%" stop-color="#F0C0B5"/></radialGradient>
                </defs>
                ${crown}
                <ellipse cx="50" cy="94" rx="40" ry="4.5" fill="rgba(92,85,82,0.14)"/>
                <!-- Left: Matcha (Boke) with Cute Bow Tie -->
                <path d="M32 26 C18 26 7 38 7 62 C7 82 17 90 32 90 C47 90 57 82 57 62 C57 38 46 26 32 26 Z" fill="url(#${u}m)" stroke="#58754F" stroke-width="2.3"/>
                <path d="M32 26 C29 18 37 16 39 23 C36 26 33 26 32 26 Z" fill="#7A9F6E" stroke="#58754F" stroke-width="1.5"/>
                <circle cx="24" cy="54" r="3.4" fill="#3F5738"/><circle cx="23" cy="52.8" r="1.1" fill="#FFF"/>
                <circle cx="40" cy="54" r="3.4" fill="#3F5738"/><circle cx="39" cy="52.8" r="1.1" fill="#FFF"/>
                <circle cx="17" cy="61" r="3.4" fill="#FFD1DC" opacity="0.85"/>
                <path d="M27 65 Q32 72 37 65" stroke="#3F5738" stroke-width="2.2" stroke-linecap="round"/>
                <polygon points="24,78 32,82 24,86" fill="#7A9F6E" stroke="#46603E" stroke-width="1.3"/>
                <polygon points="40,78 32,82 40,86" fill="#7A9F6E" stroke="#46603E" stroke-width="1.3"/>
                <circle cx="32" cy="82" r="2.2" fill="#F4DC9A"/>
                <!-- Right: RedBean (Tsukkomi) with Paper Harisen Fan -->
                <path d="M68 28 C54 28 43 40 43 64 C43 82 53 90 68 90 C83 90 93 82 93 64 C93 40 82 28 68 28 Z" fill="url(#${u}r)" stroke="#A65A49" stroke-width="2.3"/>
                <path d="M56 50 L64 54 M80 50 L72 54" stroke="#A65A49" stroke-width="2.2" stroke-linecap="round"/>
                <circle cx="60" cy="59" r="3" fill="#7D3E30"/><circle cx="76" cy="59" r="3" fill="#7D3E30"/>
                <ellipse cx="68" cy="69" rx="4.5" ry="3.8" fill="#C66B57" stroke="#7D3E30" stroke-width="1.4"/>
                <polygon points="78,70 96,52 96,74" fill="#F5E6C8" stroke="#A65A49" stroke-width="1.6" stroke-linejoin="round"/>
                <line x1="83" y1="68" x2="94" y2="59" stroke="#C9A24B" stroke-width="1"/>
                <line x1="84" y1="71" x2="95" y2="66" stroke="#C9A24B" stroke-width="1"/>
                <!-- Center Retro Golden Manzai Stand Mic -->
                <line x1="50" y1="63" x2="50" y2="93" stroke="#8C6D32" stroke-width="2.6"/>
                <rect x="45.5" y="49" width="9" height="14" rx="4.5" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.8"/>
                <line x1="46" y1="54" x2="54" y2="54" stroke="#8C6D32" stroke-width="1.1"/>
                <line x1="46" y1="58" x2="54" y2="58" stroke="#8C6D32" stroke-width="1.1"/>
                ${starPin}
            </svg>`,

            matcha_sub: `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none"><path d="M50 18C30 18 12 33 12 62C12 85 26 94 50 94C74 94 88 85 88 62C88 33 70 18 50 18Z" fill="#E4F0DF" stroke="#58754F" stroke-width="2.6"/><path d="M50 18 C46 8 56 6 60 15" fill="#7A9F6E" stroke="#58754F" stroke-width="1.8"/><circle cx="36" cy="54" r="4" fill="#3F5738"/><circle cx="34.6" cy="52.6" r="1.3" fill="#FFF"/><circle cx="64" cy="54" r="4" fill="#3F5738"/><circle cx="62.6" cy="52.6" r="1.3" fill="#FFF"/><circle cx="26" cy="63" r="4.5" fill="#FFD1DC" opacity="0.85"/><circle cx="74" cy="63" r="4.5" fill="#FFD1DC" opacity="0.85"/><path d="M43 68 Q50 75 57 68" stroke="#3F5738" stroke-width="2.4" stroke-linecap="round"/></svg>`,
            redbean_sub: `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none"><path d="M50 18C30 18 12 33 12 62C12 85 26 94 50 94C74 94 88 85 88 62C88 33 70 18 50 18Z" fill="#FBEAE6" stroke="#A65A49" stroke-width="2.6"/><path d="M29 47 L42 52 M71 47 L58 52" stroke="#A65A49" stroke-width="2.6" stroke-linecap="round"/><circle cx="36" cy="58" r="3.6" fill="#7D3E30"/><circle cx="64" cy="58" r="3.6" fill="#7D3E30"/><ellipse cx="50" cy="71" rx="5.5" ry="4.5" fill="#C66B57" stroke="#7D3E30" stroke-width="1.6"/></svg>`,

            owl: `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
                <defs>
                    <radialGradient id="${u}o" cx="40%" cy="32%" r="66%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="68%" stop-color="#F6EFFA"/><stop offset="100%" stop-color="#DFCBEB"/></radialGradient>
                </defs>
                ${crown}
                <ellipse cx="50" cy="94" rx="34" ry="4.5" fill="rgba(123,92,135,0.16)"/>
                <path d="M18 50 C18 14 82 14 82 50" stroke="#6E4E7B" stroke-width="4.8" stroke-linecap="round"/>
                <path d="M24 44 C24 20 76 20 76 44" stroke="#D7BFE0" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M26 30 L34 22 L42 26 C46 24 54 24 58 26 L66 22 L74 30 C82 40 84 52 84 64 C84 85 71 93 50 93 C29 93 16 85 16 64 C16 52 18 40 26 30 Z" fill="url(#${u}o)" stroke="#7B5C87" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M36 78 Q40 83 44 78 M46 79 Q50 84 54 79 M56 78 Q60 83 64 78" stroke="#C5A8D4" stroke-width="1.8" stroke-linecap="round"/>
                <rect x="9" y="42" width="13" height="26" rx="6" fill="#C9A8D8" stroke="#6E4E7B" stroke-width="2.1"/>
                <circle cx="15.5" cy="55" r="3.4" fill="#F4DC9A" stroke="#6E4E7B" stroke-width="1.2"/>
                <rect x="78" y="42" width="13" height="26" rx="6" fill="#C9A8D8" stroke="#6E4E7B" stroke-width="2.1"/>
                <circle cx="84.5" cy="55" r="3.4" fill="#F4DC9A" stroke="#6E4E7B" stroke-width="1.2"/>
                <path d="M30 53 Q36 46 42 53 M58 53 Q64 46 70 53" stroke="#6E4E7B" stroke-width="2.6" stroke-linecap="round"/>
                <polygon points="47,57 53,57 50,62" fill="#E8B968" stroke="#7B5C87" stroke-width="1.3" stroke-linejoin="round"/>
                <ellipse cx="28" cy="62" rx="4.5" ry="2.8" fill="#EBD2F2" opacity="0.9"/>
                <ellipse cx="72" cy="62" rx="4.5" ry="2.8" fill="#EBD2F2" opacity="0.9"/>
                <path d="M52 70 A4.5 4.5 0 1 1 47.5 74.5 A3.5 3.5 0 0 0 52 70 Z" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1"/>
                <path d="M12 22 l1.4 3 3 .5-2.2 2 .5 3-2.7-1.4-2.7 1.4.5-3-2.2-2 3-.5Z" fill="#F4DC9A"/>
                ${starPin}
            </svg>`
        };
        if (map[id]) return map[id];

        // 20x Bespoke Studio Portrait Builder for all 19 additional unique Comedy Buddies!
        const B_SPECS = {
            penguin: { fill1: '#FFFFFF', fill2: '#D8ECF7', stroke: '#42667A', hood: '#5A8096', cheek: '#F6BAC0', mouth: 'beak', prop: `<path d="M18 68 C8 62 7 48 16 48 M82 68 C92 62 93 48 84 48" stroke="#42667A" stroke-width="6" stroke-linecap="round"/><path d="M34 22 Q50 10 66 22 Z" fill="#F7E4C3" stroke="#8C6D32" stroke-width="1.8"/><circle cx="50" cy="12" r="3" fill="#D67D68"/><path d="M34 78 Q50 86 66 78" stroke="#D67D68" stroke-width="3.4" stroke-linecap="round"/>` },
            yeti: { fill1: '#FFFFFF', fill2: '#E4EEF2', stroke: '#5C7280', cheek: '#F2BEB4', mouth: 'grin', prop: `<path d="M24 27 L17 12 L34 21 Z M76 27 L83 12 L66 21 Z" fill="#E8D8C2" stroke="#6D5A47" stroke-width="2" stroke-linejoin="round"/><path d="M16 74 Q50 88 84 74 L82 88 Q50 95 18 88 Z" fill="#C9735B" stroke="#7A4234" stroke-width="1.9"/><path d="M30 79 V89 M44 82 V91 M58 82 V91 M72 79 V89" stroke="#F6E5CC" stroke-width="2"/>` },
            boba_ice: { fill1: '#FFFBF4', fill2: '#EFDCC1', stroke: '#8A5D3B', cheek: '#F4B6A8', mouth: 'happy', prop: `<rect x="44" y="4" width="10" height="22" rx="3" fill="#7A9F6E" stroke="#486340" stroke-width="1.8" transform="rotate(14 49 15)"/><path d="M18 32 Q50 22 82 32" stroke="#8A5D3B" stroke-width="2.2"/><circle cx="30" cy="83" r="4.8" fill="#4A3528"/><circle cx="42" cy="85" r="5" fill="#4A3528"/><circle cx="56" cy="85" r="4.8" fill="#4A3528"/><circle cx="69" cy="82" r="4.6" fill="#4A3528"/><circle cx="28.6" cy="81.2" r="1.4" fill="#FFF" opacity="0.5"/><circle cx="54.6" cy="83.2" r="1.4" fill="#FFF" opacity="0.5"/>` },
            mint_cat: { fill1: '#F7FDF9', fill2: '#CCE8DB', stroke: '#497562', cheek: '#F7C2C7', mouth: 'cat', prop: `<path d="M22 36 L17 12 L40 24 Z M78 36 L83 12 L60 24 Z" fill="#DCF2E7" stroke="#497562" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 30 L21 18 L34 25 Z M76 30 L79 18 L66 25 Z" fill="#F9CDD2"/><path d="M48 22 C44 12 56 8 60 18 C55 22 50 23 48 22 Z" fill="#7A9F6E" stroke="#497562" stroke-width="1.5"/><path d="M8 58 L21 60 M8 65 L21 65 M92 58 L79 60 M92 65 L79 65" stroke="#497562" stroke-width="1.5" stroke-linecap="round"/>` },
            fridge_ghost: { fill1: '#FFFFFF', fill2: '#DDF0FA', stroke: '#557A90', cheek: '#F6C7C4', mouth: 'happy', prop: `<rect x="28" y="10" width="44" height="14" rx="5" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.7"/><circle cx="40" cy="17" r="2.2" fill="#D67D68"/><circle cx="50" cy="17" r="2.2" fill="#7A9F6E"/><circle cx="60" cy="17" r="2.2" fill="#6E8F9F"/><path d="M80 44 L89 35 M89 44 L80 35" stroke="#9ACCE6" stroke-width="2" stroke-linecap="round"/>` },
            snowman_chef: { fill1: '#FFFFFF', fill2: '#E4EFF5', stroke: '#5C7685', cheek: '#F5C1B5', mouth: 'carrot', prop: `<path d="M26 30 C20 14 34 6 44 12 C48 4 58 6 60 12 C70 8 80 16 74 30 Z" fill="#FFFFFF" stroke="#5C7685" stroke-width="2.1"/><rect x="26" y="27" width="48" height="7" rx="3" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.6"/><path d="M24 79 Q50 86 76 79" stroke="#D67D68" stroke-width="3.6" stroke-linecap="round"/>` },
            polar_librarian: { fill1: '#FFFFFF', fill2: '#E1EEF3', stroke: '#4A6E7D', cheek: '#EFC2C0', mouth: 'smile', prop: `<circle cx="36" cy="54" r="9" fill="rgba(255,255,255,0.6)" stroke="#C99E48" stroke-width="2"/><circle cx="64" cy="54" r="9" fill="rgba(255,255,255,0.6)" stroke="#C99E48" stroke-width="2"/><line x1="45" y1="54" x2="55" y2="54" stroke="#C99E48" stroke-width="2"/><rect x="66" y="68" width="22" height="24" rx="4" fill="#7A9F6E" stroke="#486340" stroke-width="1.8" transform="rotate(-8 77 80)"/><line x1="71" y1="73" x2="71" y2="88" stroke="#F4DC9A" stroke-width="2"/>` },
            clock_fox: { fill1: '#FFF5E8', fill2: '#F3C59B', stroke: '#9E5C31', cheek: '#F3B4A4', mouth: 'cat', prop: `<path d="M21 38 L13 10 L42 24 Z M79 38 L87 10 L58 24 Z" fill="#EFA873" stroke="#9E5C31" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 16 L21 26 L29 22 Z M82 16 L79 26 L71 22 Z" fill="#5C4030"/><circle cx="78" cy="78" r="11" fill="#F7E4A6" stroke="#8C632C" stroke-width="2.2"/><path d="M78 72 V78 L83 80" stroke="#5C4030" stroke-width="1.8" stroke-linecap="round"/>` },
            origami_crane: { fill1: '#FFFDF7', fill2: '#F2E7CE', stroke: '#8C6A3B', cheek: '#F1C1B8', mouth: 'smile', prop: `<polygon points="50,6 70,22 50,30 30,22" fill="#F4DC9A" stroke="#8C6A3B" stroke-width="1.8" stroke-linejoin="round"/><polygon points="22,22 36,16 32,32" fill="#CFE3C8" stroke="#58754F" stroke-width="1.6"/><polygon points="78,22 64,16 68,32" fill="#F4C4B8" stroke="#A65A49" stroke-width="1.6"/>` },
            chess_knight: { fill1: '#FDF9F2', fill2: '#E4D4C0', stroke: '#6E5643', cheek: '#F3BFA8', mouth: 'grin', prop: `<path d="M26 30 C32 10 68 10 74 30 Z" fill="#C4AD94" stroke="#6E5643" stroke-width="2.1"/><path d="M50 8 C62 8 68 15 64 23 L50 20 Z" fill="#D67D68" stroke="#8C4A3A" stroke-width="1.6"/><rect x="30" y="79" width="40" height="10" rx="4" fill="#8C6E54" stroke="#5C4736" stroke-width="1.6"/>` },
            capy_spa: { fill1: '#F7EBD9', fill2: '#DBBE9B', stroke: '#7A5D42', cheek: '#F3B6A6', mouth: 'zen', prop: `<circle cx="24" cy="30" r="6.5" fill="#DBBE9B" stroke="#7A5D42" stroke-width="2"/><circle cx="76" cy="30" r="6.5" fill="#DBBE9B" stroke="#7A5D42" stroke-width="2"/><circle cx="50" cy="14" r="9.5" fill="#F29E4C" stroke="#8C5422" stroke-width="1.9"/><path d="M50 5 C55 1 60 3 61 7 C56 8 53 7 50 5 Z" fill="#7A9F6E" stroke="#486340" stroke-width="1.3"/>` },
            pillow_cloud: { fill1: '#FFFFFF', fill2: '#E6EFFA', stroke: '#6782A1', cheek: '#F7C4CE', mouth: 'sleepy', prop: `<circle cx="24" cy="30" r="11" fill="#FFFFFF" stroke="#6782A1" stroke-width="1.8"/><circle cx="76" cy="30" r="11" fill="#FFFFFF" stroke="#6782A1" stroke-width="1.8"/><path d="M50 10 l2.5 5 5 .8-3.6 3.2.8 5-4.7-2.4-4.7 2.4.8-5-3.6-3.2 5-.8Z" fill="#F4DC9A" stroke="#A87643" stroke-width="1.2"/>` },
            pajama_bear: { fill1: '#FAF0E6', fill2: '#DFC3AC', stroke: '#7D5741', cheek: '#EEB2A6', mouth: 'bear', prop: `<circle cx="24" cy="27" r="8.5" fill="#DFC3AC" stroke="#7D5741" stroke-width="2.1"/><circle cx="76" cy="27" r="8.5" fill="#DFC3AC" stroke="#7D5741" stroke-width="2.1"/><path d="M36 22 C44 6 68 8 78 24 Z" fill="#9BB5D1" stroke="#4D6682" stroke-width="1.9"/><circle cx="79" cy="24" r="4" fill="#FFFDF8" stroke="#4D6682" stroke-width="1.4"/><path d="M18 76 Q50 86 82 76 L80 89 Q50 95 20 89 Z" fill="#B5CCE2" stroke="#4D6682" stroke-width="1.7"/>` },
            firefly_jar: { fill1: '#FFFDF5', fill2: '#EAF2DA', stroke: '#5D7544', cheek: '#F6E199', mouth: 'happy', prop: `<path d="M38 22 Q32 10 24 12 M62 22 Q68 10 76 12" stroke="#5D7544" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="12" r="3.2" fill="#F6E199"/><circle cx="76" cy="12" r="3.2" fill="#F6E199"/><rect x="72" y="64" width="16" height="22" rx="6" fill="rgba(246,225,153,0.45)" stroke="#8C6D32" stroke-width="1.8"/><circle cx="80" cy="76" r="4" fill="#FFF7C2"/>` },
            star_otter: { fill1: '#FBF5EC', fill2: '#D9C6B4', stroke: '#5C4D42', cheek: '#F3C0B8', mouth: 'bear', prop: `<circle cx="20" cy="36" r="6.5" fill="#D9C6B4" stroke="#5C4D42" stroke-width="2"/><circle cx="80" cy="36" r="6.5" fill="#D9C6B4" stroke="#5C4D42" stroke-width="2"/><ellipse cx="50" cy="80" rx="11" ry="8" fill="#F4D7CE" stroke="#8C5B4D" stroke-width="1.8"/><path d="M50 72 V88 M44 74 L47 87 M56 74 L53 87" stroke="#B87D6D" stroke-width="1.2"/><path d="M18 20 l1.8 4 4 .6-2.8 2.6.6 4-3.6-2-3.6 2 .6-4-2.8-2.6 4-.6Z" fill="#F4DC9A"/>` },
            tea_whale: { fill1: '#F4F8FB', fill2: '#C5D8E6', stroke: '#4A6378', cheek: '#F3C7C0', mouth: 'smile', prop: `<path d="M50 20 C46 10 38 9 36 14 M50 20 C54 10 62 9 64 14" stroke="#9EC8E0" stroke-width="2.4" stroke-linecap="round"/><path d="M84 62 Q96 52 94 42 Q86 48 83 54 Z" fill="#A6C1D6" stroke="#4A6378" stroke-width="1.8"/><rect x="35" y="76" width="30" height="14" rx="5" fill="#F5E6C8" stroke="#8C6D32" stroke-width="1.6"/>` }
        };

        // Handle extra Duo Buddies (sesame_peanut, coffee_milk, taro_yam)
        const DUO_SPECS = {
            sesame_peanut: { l1: '#F3F2EF', l2: '#BDB8B0', ls: '#4F4A46', r1: '#FFF5E1', r2: '#EBC896', rs: '#8C6239' },
            coffee_milk: { l1: '#E5CEBA', l2: '#A87D5A', ls: '#5C3D26', r1: '#FFFFFF', r2: '#F5EFE6', rs: '#7D6E61' },
            taro_yam: { l1: '#F8F0FA', l2: '#D5B8E0', ls: '#704E7D', r1: '#FFF7DF', r2: '#F4CE82', rs: '#A3702B' }
        };
        if (DUO_SPECS[id]) {
            const d = DUO_SPECS[id];
            return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
                <defs>
                    <radialGradient id="${u}dl" cx="35%" cy="30%" r="68%"><stop offset="0%" stop-color="${d.l1}"/><stop offset="100%" stop-color="${d.l2}"/></radialGradient>
                    <radialGradient id="${u}dr" cx="35%" cy="30%" r="68%"><stop offset="0%" stop-color="${d.r1}"/><stop offset="100%" stop-color="${d.r2}"/></radialGradient>
                </defs>
                ${crown}
                <ellipse cx="50" cy="94" rx="40" ry="4.5" fill="rgba(92,85,82,0.14)"/>
                <path d="M32 25 C17 25 7 37 7 62 C7 82 17 90 32 90 C47 90 57 82 57 62 C57 37 47 25 32 25 Z" fill="url(#${u}dl)" stroke="${d.ls}" stroke-width="2.3"/>
                <circle cx="24" cy="54" r="3.4" fill="${d.ls}"/><circle cx="40" cy="54" r="3.4" fill="${d.ls}"/>
                <path d="M27 65 Q32 71 37 65" stroke="${d.ls}" stroke-width="2.2" stroke-linecap="round"/>
                <circle cx="17" cy="61" r="3.4" fill="#FFD1DC" opacity="0.85"/>
                <path d="M68 27 C53 27 43 39 43 64 C43 82 53 90 68 90 C83 90 93 82 93 64 C93 39 83 27 68 27 Z" fill="url(#${u}dr)" stroke="${d.rs}" stroke-width="2.3"/>
                <path d="M58 51 Q62 47 66 51 M72 51 Q76 47 80 51" stroke="${d.rs}" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M62 65 Q68 72 74 65" stroke="${d.rs}" stroke-width="2.2" stroke-linecap="round"/>
                <circle cx="83" cy="61" r="3.4" fill="#FFD1DC" opacity="0.85"/>
                <line x1="50" y1="62" x2="50" y2="93" stroke="#8C6D32" stroke-width="2.5"/>
                <rect x="45.5" y="48" width="9" height="14" rx="4.5" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.8"/>
                ${starPin}
            </svg>`;
        }

        const sp = B_SPECS[id] || B_SPECS.penguin;
        const eyesSvg = sp.mouth === 'zen'
            ? `<path d="M30 54 H42 M58 54 H70" stroke="${sp.stroke}" stroke-width="2.6" stroke-linecap="round"/>`
            : sp.mouth === 'sleepy'
                ? `<path d="M30 55 Q36 59 42 55 M58 55 Q64 59 70 55" stroke="${sp.stroke}" stroke-width="2.5" stroke-linecap="round"/>`
                : `<circle cx="36" cy="54" r="3.8" fill="${sp.stroke}"/><circle cx="34.6" cy="52.6" r="1.3" fill="#FFF"/><circle cx="64" cy="54" r="3.8" fill="${sp.stroke}"/><circle cx="62.6" cy="52.6" r="1.3" fill="#FFF"/>`;
        const mouthSvg = sp.mouth === 'beak'
            ? `<polygon points="45,60 55,60 50,67" fill="#F2AE52" stroke="${sp.stroke}" stroke-width="1.4" stroke-linejoin="round"/>`
            : sp.mouth === 'carrot'
                ? `<polygon points="48,57 66,61 48,65" fill="#E88B4D" stroke="#8C4F24" stroke-width="1.5" stroke-linejoin="round"/>`
                : sp.mouth === 'cat'
                    ? `<path d="M43 65 Q46.5 69 50 65 Q53.5 69 57 65" stroke="${sp.stroke}" stroke-width="2.2" stroke-linecap="round"/>`
                    : sp.mouth === 'bear'
                        ? `<ellipse cx="50" cy="64" rx="10" ry="7" fill="#FFFDF9" opacity="0.88"/><polygon points="47,60 53,60 50,64" fill="${sp.stroke}"/><path d="M46 67 Q50 70 54 67" stroke="${sp.stroke}" stroke-width="1.8" stroke-linecap="round"/>`
                        : `<path d="M43 66 Q50 73 57 66" stroke="${sp.stroke}" stroke-width="2.3" stroke-linecap="round"/>`;

        return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none">
            <defs><radialGradient id="${u}p" cx="38%" cy="32%" r="68%"><stop offset="0%" stop-color="${sp.fill1}"/><stop offset="100%" stop-color="${sp.fill2}"/></radialGradient></defs>
            ${crown}
            <ellipse cx="50" cy="94" rx="34" ry="4.5" fill="rgba(92,85,82,0.14)"/>
            <path d="M50 20 C29 20 12 35 12 63 C12 85 26 93 50 93 C74 93 88 85 88 63 C88 35 71 20 50 20 Z" fill="url(#${u}p)" stroke="${sp.stroke}" stroke-width="2.5"/>
            <path d="M26 36 Q35 26 49 25" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
            ${sp.prop || ''}
            <ellipse cx="24" cy="63" rx="5.2" ry="3.2" fill="${sp.cheek}" opacity="0.85"/>
            <ellipse cx="76" cy="63" rx="5.2" ry="3.2" fill="${sp.cheek}" opacity="0.85"/>
            ${eyesSvg}
            ${mouthSvg}
            ${starPin}
        </svg>`;
    };

    const STICKERS = [
        { id: 'laugh', label: '笑翻打滾', labelEn: 'ROFL', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><path d="M40 16C24 16 10 28 10 48C10 66 22 73 40 73C58 73 70 66 70 48C70 28 56 16 40 16Z" fill="#FFFDF8" stroke="#5C5552" stroke-width="2.4"/><path d="M24 41 L32 45 L24 49 M56 41 L48 45 L56 49" stroke="#5C5552" stroke-width="2.4" stroke-linecap="round"/><path d="M31 53 Q40 65 49 53 Z" fill="#D67D68" stroke="#5C5552" stroke-width="2"/></svg>` },
        { id: 'freeze', label: '冷到結冰', labelEn: 'Frozen', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><path d="M40 16C24 16 10 28 10 48C10 66 22 73 40 73C58 73 70 66 70 48C70 28 56 16 40 16Z" fill="#EBF6FC" stroke="#547A8C" stroke-width="2.4"/><circle cx="29" cy="45" r="3" fill="#547A8C"/><circle cx="51" cy="45" r="3" fill="#547A8C"/><path d="M32 56 L36 53 L40 56 L44 53 L48 56" stroke="#547A8C" stroke-width="2.1"/></svg>` },
        { id: 'eyeroll', label: '無語白眼', labelEn: 'Eye-Roll', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><path d="M40 16C24 16 10 28 10 48C10 66 22 73 40 73C58 73 70 66 70 48C70 28 56 16 40 16Z" fill="#FFF" stroke="#5C5552" stroke-width="2.4"/><circle cx="29" cy="44" r="5" fill="#fff" stroke="#5C5552" stroke-width="2"/><circle cx="51" cy="44" r="5" fill="#fff" stroke="#5C5552" stroke-width="2"/><circle cx="29" cy="40.5" r="2" fill="#5C5552"/><circle cx="51" cy="40.5" r="2" fill="#5C5552"/><line x1="34" y1="57" x2="46" y2="57" stroke="#5C5552" stroke-width="2.2"/></svg>` },
        { id: 'clap', label: '拍手叫好', labelEn: 'Bravo', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><path d="M40 16C24 16 10 28 10 48C10 66 22 73 40 73C58 73 70 66 70 48C70 28 56 16 40 16Z" fill="#F4F8F2" stroke="#58754F" stroke-width="2.4"/><path d="M25 45 Q29 40 33 45 M47 45 Q51 40 55 45" stroke="#58754F" stroke-width="2.3"/><path d="M35 55 Q40 60 45 55" stroke="#58754F" stroke-width="2.2"/></svg>` },
        { id: 'shock', label: '下巴掉了', labelEn: 'Whoa', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><path d="M40 16C24 16 10 28 10 48C10 66 22 73 40 73C58 73 70 66 70 48C70 28 56 16 40 16Z" fill="#FFFBF2" stroke="#A87643" stroke-width="2.4"/><circle cx="29" cy="42" r="4.5" stroke="#5C5552" stroke-width="2"/><circle cx="51" cy="42" r="4.5" stroke="#5C5552" stroke-width="2"/><ellipse cx="40" cy="58" rx="6" ry="8" fill="#5C5552"/></svg>` },
        { id: 'tea', label: '遞茶壓驚', labelEn: 'Sip Tea', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><path d="M18 36 H54 V54 C54 64 46 68 36 68 C26 68 18 64 18 54 Z" fill="#EBF2EA" stroke="#58754F" stroke-width="2.4"/><path d="M54 42 H62 C66 42 66 54 60 54 H54" stroke="#58754F" stroke-width="2.4"/><path d="M28 28 Q30 22 28 17 M40 28 Q42 22 40 17" stroke="#7A9F6E" stroke-width="2" stroke-linecap="round"/></svg>` },
        { id: 'perfect', label: '舉牌滿分', labelEn: '100/100', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><rect x="16" y="14" width="48" height="34" rx="8" fill="#F5E6C8" stroke="#A87643" stroke-width="2.4"/><text x="40" y="37" text-anchor="middle" font-size="16" font-weight="900" fill="#8C5E2A">100</text><line x1="40" y1="48" x2="40" y2="70" stroke="#A87643" stroke-width="3.2" stroke-linecap="round"/></svg>` },
        { id: 'hug', label: '暖心愛心', labelEn: 'Warm Hug', svg: `<svg viewBox="0 0 80 80" width="40" height="40" fill="none"><path d="M40 16C24 16 10 28 10 48C10 66 22 73 40 73C58 73 70 66 70 48C70 28 56 16 40 16Z" fill="#FFF7F5" stroke="#B8624D" stroke-width="2.4"/><circle cx="29" cy="44" r="3" fill="#5C5552"/><circle cx="51" cy="44" r="3" fill="#5C5552"/><path d="M40 63 s-8-5-9-9.5 c-1-3.5 1.8-6 4.5-6 2 0 3.5 1.2 4.5 2.7 1-1.5 2.5-2.7 4.5-2.7 2.7 0 5.5 2.5 4.5 6 C48 58 40 63 40 63Z" fill="#D67D68"/></svg>` }
    ];

    const TEA_SNACKS = [
        { id: 'soda', name: '冰鎮氣泡水', nameEn: 'Iced Soda', cost: 2, svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="7" y="4" width="10" height="16" rx="2.5" fill="#D6ECF7" stroke="#547A8C" stroke-width="1.8"/><circle cx="11" cy="11" r="1.4" fill="#FFF"/><circle cx="14" cy="14" r="1.1" fill="#FFF"/></svg>` },
        { id: 'matcha_jelly', name: '宇治抹茶凍', nameEn: 'Matcha Jelly', cost: 2, svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 17L7 8H17L19 17Z" fill="#A9C99E" stroke="#58754F" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="7" r="2.2" fill="#FFFDF9" stroke="#58754F" stroke-width="1.4"/></svg>` },
        { id: 'pudding', name: '焦糖布丁', nameEn: 'Caramel Flan', cost: 2, svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 18L7.5 8H16.5L19 18Z" fill="#F8DC88" stroke="#A6654E" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 8H16.5L17.2 11H6.8Z" fill="#B8624D"/></svg>` },
        { id: 'daifuku', name: '草莓大福', nameEn: 'Berry Mochi', cost: 3, svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="14" rx="8" ry="6" fill="#FFFDF9" stroke="#B8624D" stroke-width="1.8"/><circle cx="12" cy="10" r="3" fill="#E88B80"/></svg>` },
        { id: 'hot_tea', name: '熱呼呼焙茶', nameEn: 'Roasted Tea', cost: 2, svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 10H16V16A5 5 0 0 1 6 16Z" fill="#DFC39D" stroke="#7A5F3D" stroke-width="1.8"/><path d="M16 11H19A2 2 0 0 1 19 15H16" stroke="#7A5F3D" stroke-width="1.8"/></svg>` },
        { id: 'pancake', name: '蜂蜜鬆餅', nameEn: 'Honey Cakes', cost: 3, svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="15" rx="8" ry="3.5" fill="#E8C284" stroke="#8C5E2A" stroke-width="1.7"/><ellipse cx="12" cy="11.5" rx="8" ry="3.5" fill="#F2D49B" stroke="#8C5E2A" stroke-width="1.7"/><rect x="10" y="8" width="4" height="3" rx="1" fill="#FFF5C2"/></svg>` }
    ];

    return Object.freeze({ buildScenicBackdrop, getBuddyAvatar, STICKERS, TEA_SNACKS });
})();
