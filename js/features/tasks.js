/*
 * Safe Space - Feature: Tiny Achievements (5x 120-Species Botanical Codex, 40 Ornaments & Fullscreen Magnified Terrarium)
 * - 120 distinct hand-crafted parametric bilingual botanical species (6 families x 20 varieties, 3 rarities, 3 growth stages)
 * - 40 unlockable hand-drawn terrarium ornaments
 * - Fullscreen Magnified Terrarium Inspector (zoom 1x–2.4x, pan/drag, weather toggle, inspect & individually water)
 * - Full 100% Bilingual (zh-TW / en) + Dough-Illustrated Daily Proof PNG Export
 */

renderers.renderTasks = (container) => {
    const PLANTS_KEY = 'safeSpaceTerrariumPlants';
    const CUSTOM_KEY = 'safeSpaceCustomTasks';
    const META_KEY = 'safeSpaceTerrariumMeta';
    const ico = (name, size = 14) => window.SafeUI.ico(name, size);
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;

    const LEVELS = [
        { id: 5, label: L('5% 躺平', '5% Rest'), desc: L('幾乎動不了也沒關係，10 秒就夠了', 'Barely able to move is okay—10 seconds is plenty'), bars: 1 },
        { id: 20, label: L('20% 低耗', '20% Low'), desc: L('微低電量，輕輕照顧身體就好', 'Low battery—one gentle kindness for your body'), bars: 2 },
        { id: 50, label: L('50% 微溫', '50% Warm'), desc: L('有一點點餘裕，幫周圍添一點光', 'A bit of spare warmth—add tiny light nearby'), bars: 3 },
        { id: 80, label: L('80% 微風', '80% Flow'), desc: L('狀態還不錯，做一件清爽小行動', 'Feeling steady—one refreshing little step'), bars: 4 }
    ];

    const CLIMATES = [
        { id: 'mist', label: L('晨霧', 'Mist') },
        { id: 'sun', label: L('暖陽', 'Sun') },
        { id: 'rain', label: L('細雨', 'Rain') },
        { id: 'night', label: L('星夜', 'Night') }
    ];

    // Lazy-loaded static data bank (./js/data/tasks-flora-bank.json)
    const TASKS_BANK = (window.SafeData && window.SafeData.get('tasks')) || {};
    const DEFAULT_TASKS = Object.fromEntries(
        Object.entries(TASKS_BANK.defaultTasks || {}).map(([lvl, list]) => [
            lvl,
            (list || []).map(item => ({ title: L(item.title, item.titleEn), sub: L(item.sub, item.subEn) }))
        ])
    );

    // 5x EXPANDED BOTANICAL CODEX: 120 species loaded from tasks-flora-bank.json
    const FAMILIES = TASKS_BANK.families || [];
    const SPECIES_RAW = TASKS_BANK.species || [];

    // Parametric 10x Intricate Botanical SVG Renderer supporting all 120 species cleanly!
    const drawRichPlant = (spec) => {
        const [fam, , , rarity, c1, c2, stroke, shape] = spec;
        const glow = rarity === 'star'
            ? `<circle cx="0" cy="-24" r="14" fill="${c2}" opacity="0.28"/>`
            : rarity === 'rare'
                ? `<circle cx="0" cy="-24" r="11" fill="${c1}" opacity="0.2"/>`
                : '';
        let body = '';
        if (fam === 'herb') {
            if (shape === 0) body = `<path d="M0 0V-18" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/><circle cx="-6" cy="-21" r="5" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><circle cx="6" cy="-21" r="5" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><circle cx="0" cy="-27" r="5" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/><circle cx="0" cy="-16" r="4.5" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/><circle cx="-1" cy="-27" r="1.4" fill="#FFF" opacity="0.7"/>`;
            else if (shape === 1) body = `<path d="M0 0V-20" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/><path d="M0 -13C-10 -14 -13 -22 -10 -28C-2 -26 0 -19 0 -13Z" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/><path d="M0 -16C9 -17 12 -24 9 -30C2 -28 0 -21 0 -16Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><path d="M-7 -23L-2 -18M6 -25L2 -20" stroke="#FFF" stroke-width="1" opacity="0.6"/>`;
            else if (shape === 2) body = `<path d="M0 0V-27" stroke="${stroke}" stroke-width="1.9" stroke-linecap="round"/><ellipse cx="-7" cy="-12" rx="6.5" ry="3.8" transform="rotate(-24 -7 -12)" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><ellipse cx="7" cy="-17" rx="6.5" ry="3.8" transform="rotate(24 7 -17)" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><ellipse cx="-5.5" cy="-24" rx="5.5" ry="3.2" transform="rotate(-18 -5.5 -24)" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><ellipse cx="5.5" cy="-28" rx="5" ry="3" transform="rotate(18 5.5 -28)" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/>`;
            else if (shape === 3) body = `<path d="M0 0C-1 -12 1 -22 3 -33" stroke="${stroke}" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-12" r="4.5" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><circle cx="7" cy="-17" r="4.3" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><circle cx="-5" cy="-24" r="4" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><circle cx="6" cy="-29" r="3.6" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/>`;
            else if (shape === 4) body = `<path d="M0 0C-3 -14 2 -25 9 -32" stroke="${stroke}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-1 -9L-9 -12M0 -15L-8 -19M2 -22L-5 -26M1 -12L9 -14M3 -19L11 -21M5 -26L12 -27" stroke="${c1}" stroke-width="2.3" stroke-linecap="round"/><circle cx="9" cy="-32" r="2.2" fill="${c2}" stroke="${stroke}" stroke-width="1.1"/>`;
            else if (shape === 5) body = `<path d="M0 0V-31" stroke="${stroke}" stroke-width="1.9" stroke-linecap="round"/><path d="M0 -8L-8 -14M0 -8L8 -14M0 -15L-9 -21M0 -15L9 -21M0 -22L-7 -28M0 -22L7 -28" stroke="${c1}" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="-32" r="2.4" fill="${c2}"/>`;
            else if (shape === 6) body = `<path d="M0 0V-18" stroke="${stroke}" stroke-width="1.9" stroke-linecap="round"/><path d="M0 -17 L-12 -29 Q-5 -37 0 -30 Q5 -37 12 -29 Z" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><path d="M0 -18L-6 -29M0 -18L6 -29" stroke="${c2}" stroke-width="1.2" opacity="0.8"/>`;
            else body = `<circle cx="0" cy="-12" r="11" fill="${c1}" stroke="${stroke}" stroke-width="1.5"/><circle cx="-3.5" cy="-15" r="4" fill="${c2}" opacity="0.75"/><path d="M0 -23V-31M-4 -27L0 -32L4 -27" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
        } else if (fam === 'bloom') {
            if (shape === 0) body = `<path d="M0 0V-25" stroke="#58754F" stroke-width="2" stroke-linecap="round"/><path d="M0 -11L-7 -15M0 -13L7 -17" stroke="#7A9F6E" stroke-width="1.8" stroke-linecap="round"/><g fill="${c1}" stroke="${stroke}" stroke-width="1.1"><ellipse cx="0" cy="-34" rx="2.8" ry="5.5"/><ellipse cx="0" cy="-22" rx="2.8" ry="5.5"/><ellipse cx="-6" cy="-28" rx="5.5" ry="2.8"/><ellipse cx="6" cy="-28" rx="5.5" ry="2.8"/><ellipse cx="-4.2" cy="-32.2" rx="4.2" ry="2.4" transform="rotate(45 -4.2 -32.2)"/><ellipse cx="4.2" cy="-32.2" rx="4.2" ry="2.4" transform="rotate(-45 4.2 -32.2)"/></g><circle cx="0" cy="-28" r="3.8" fill="${c2}" stroke="${stroke}" stroke-width="1.1"/>`;
            else if (shape === 1) body = `<path d="M0 0C0 -15 3 -29 11 -27" stroke="#58754F" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M11 -27 L5 -17 Q11 -14 17 -17 Z" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><path d="M5 -22 L0 -14 Q5 -11 10 -14 Z" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/>`;
            else if (shape === 2) body = `<path d="M0 0V-22" stroke="#58754F" stroke-width="2" stroke-linecap="round"/><path d="M0 -8C-8 -10 -10 -16 -7 -20" stroke="#7A9F6E" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-8 -23C-8 -33 -2 -35 0 -28C2 -35 8 -33 8 -23C8 -17 -8 -17 -8 -23Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><path d="M-4 -23C-3 -29 3 -29 4 -23" fill="${c2}" opacity="0.65"/>`;
            else if (shape === 3) body = `<path d="M0 0V-24M0 -13L-7 -18M0 -16L7 -21" stroke="#58754F" stroke-width="1.8" stroke-linecap="round"/><circle cx="-7" cy="-21" r="4.5" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/><circle cx="-7" cy="-21" r="1.5" fill="${c2}"/><circle cx="7" cy="-24" r="4.5" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/><circle cx="7" cy="-24" r="1.5" fill="${c2}"/><circle cx="0" cy="-29" r="5" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/><circle cx="0" cy="-29" r="1.8" fill="${c2}"/>`;
            else if (shape === 4) body = `<path d="M0 0V-32" stroke="#58754F" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="-3.5" cy="-16" rx="3.4" ry="2.2" fill="${c1}" stroke="${stroke}" stroke-width="1"/><ellipse cx="3.5" cy="-20" rx="3.4" ry="2.2" fill="${c2}" stroke="${stroke}" stroke-width="1"/><ellipse cx="-3.5" cy="-24" rx="3.2" ry="2.1" fill="${c1}" stroke="${stroke}" stroke-width="1"/><ellipse cx="3.5" cy="-28" rx="3" ry="2" fill="${c2}" stroke="${stroke}" stroke-width="1"/><ellipse cx="0" cy="-33" rx="2.4" ry="3.4" fill="${c1}" stroke="${stroke}" stroke-width="1"/>`;
            else body = `<path d="M0 0V-26" stroke="#58754F" stroke-width="1.8" stroke-linecap="round"/><circle cx="0" cy="-31" r="9" fill="${c1}" fill-opacity="0.88" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="2 2"/><circle cx="0" cy="-31" r="3.4" fill="${c2}"/><circle cx="-4" cy="-34" r="1.1" fill="#FFF"/>`;
        } else if (fam === 'fungi') {
            if (shape === 0) body = `<path d="M-4.5 0L-3 -14H3L4.5 0Z" fill="#F7F0E4" stroke="${stroke}" stroke-width="1.4"/><path d="M-12 -12C-12 -25 12 -25 12 -12Z" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><circle cx="-4.5" cy="-17" r="1.8" fill="${c2}"/><circle cx="4.5" cy="-16" r="2.1" fill="${c2}"/><circle cx="0" cy="-21" r="1.3" fill="${c2}"/>`;
            else if (shape === 1) body = `<path d="M-3 0L-2 -20H2L3 0Z" fill="#F7F0E4" stroke="${stroke}" stroke-width="1.3"/><path d="M-13 -18Q0 -28 13 -18Q0 -15 -13 -18Z" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><ellipse cx="0" cy="-21" rx="4" ry="2" fill="${c2}" opacity="0.7"/>`;
            else if (shape === 2) body = `<path d="M-2.5 0C-2 -10 -1 -16 1 -22" stroke="#EDE5D8" stroke-width="2.4" fill="none"/><path d="M-8 -18C-8 -28 9 -28 9 -18Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><path d="M-5 -19C-4 -24 5 -24 6 -19" fill="${c2}" opacity="0.5"/>`;
            else if (shape === 3) body = `<path d="M0 0V-14M0 -8L-8 -18M0 -8L8 -18M-4 -13L-10 -24M4 -13L10 -24M0 -14V-26" stroke="${c1}" stroke-width="3.2" stroke-linecap="round"/><path d="M-10 -24L-10 -26M0 -26V-28M10 -24L10 -26" stroke="${c2}" stroke-width="2.6" stroke-linecap="round"/>`;
            else if (shape === 4) body = `<path d="M-3 0 L-5 -16 L-12 -24 Q0 -19 12 -24 L5 -16 L3 0 Z" fill="${c1}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="0" cy="-23" rx="8" ry="2.6" fill="${c2}" stroke="${stroke}" stroke-width="1.1"/>`;
            else if (shape === 5) body = `<path d="M-4 0L-3 -10H3L4 0Z" fill="#F5EDE0" stroke="${stroke}" stroke-width="1.3"/><ellipse cx="0" cy="-19" rx="7.5" ry="10.5" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><circle cx="-3" cy="-21" r="1.5" fill="${c2}"/><circle cx="3" cy="-17" r="1.5" fill="${c2}"/><circle cx="0" cy="-13" r="1.4" fill="${c2}"/>`;
            else if (shape === 6) body = `<ellipse cx="0" cy="-10" rx="10.5" ry="9.5" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><ellipse cx="-3" cy="-13" rx="3.5" ry="2.5" fill="${c2}" opacity="0.8"/>`;
            else body = `<path d="M-6 0L-5 -12H-2L-1 0Z M2 0L3 -17H6L7 0Z" fill="#F7F0E4" stroke="${stroke}" stroke-width="1.2"/><path d="M-11 -11C-11 -19 2 -19 2 -11Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><path d="M-2 -16C-2 -26 12 -26 12 -16Z" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/>`;
        } else if (fam === 'succulent') {
            if (shape === 0) body = `<path d="M-13 -3C-11 -13 -3 -15 0 -4C3 -15 11 -13 13 -3Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><path d="M-8 -2C-7 -15 7 -15 8 -2Z" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/><path d="M-4 -1C-3 -10 3 -10 4 -1Z" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/>`;
            else if (shape === 1) body = `<path d="M0 0V-12" stroke="${stroke}" stroke-width="2"/><ellipse cx="-7" cy="-14" rx="5" ry="8" transform="rotate(-24 -7 -14)" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><ellipse cx="7" cy="-14" rx="5" ry="8" transform="rotate(24 7 -14)" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><circle cx="-10" cy="-21" r="1.8" fill="${c2}"/><circle cx="10" cy="-21" r="1.8" fill="${c2}"/>`;
            else if (shape === 2) body = `<path d="M-8 -24 Q0 -14 8 -24 M0 -26 V-4" stroke="${stroke}" stroke-width="1.3" fill="none"/><circle cx="-7" cy="-20" r="3.4" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/><circle cx="-3" cy="-14" r="3.6" fill="${c2}" stroke="${stroke}" stroke-width="1.1"/><circle cx="3" cy="-18" r="3.5" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/><circle cx="7" cy="-11" r="3.3" fill="${c2}" stroke="${stroke}" stroke-width="1.1"/><circle cx="0" cy="-7" r="3.8" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/>`;
            else if (shape === 3) body = `<ellipse cx="0" cy="-10" rx="7" ry="10" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><ellipse cx="-7" cy="-23" rx="4.2" ry="7.5" transform="rotate(-18 -7 -23)" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/><ellipse cx="7" cy="-23" rx="4.2" ry="7.5" transform="rotate(18 7 -23)" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/>`;
            else if (shape === 4) body = `<circle cx="-6" cy="-7" r="5" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><circle cx="6" cy="-7" r="5" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><circle cx="-4" cy="-16" r="4.8" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><circle cx="4" cy="-16" r="4.8" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><circle cx="0" cy="-23" r="4.5" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/>`;
            else if (shape === 5) body = `<path d="M-10 -2C-10 -15 -1 -16 -1 -2Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><path d="M1 -2C1 -16 10 -15 10 -2Z" fill="${c2}" stroke="${stroke}" stroke-width="1.3"/>`;
            else if (shape === 6) body = `<circle cx="0" cy="-11" r="10.5" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><path d="M0 -21V-1M-5 -19Q-7 -11 -5 -3M5 -19Q7 -11 5 -3" stroke="${stroke}" stroke-width="1" fill="none" opacity="0.55"/><circle cx="0" cy="-23" r="3.4" fill="${c2}" stroke="${stroke}" stroke-width="1.1"/>`;
            else body = `<path d="M0 -2 C-12 -10 -14 -24 -5 -26 C-1 -26 0 -21 0 -21 C0 -21 1 -26 5 -26 C14 -24 12 -10 0 -2 Z" fill="${c1}" stroke="${stroke}" stroke-width="1.4"/><path d="M-4 -20 Q-7 -16 -4 -11" stroke="${c2}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
        } else if (fam === 'bough') {
            if (shape === 0) body = `<path d="M0 0V-25M0 -13L-8 -18M0 -18L8 -23" stroke="#6E5A4C" stroke-width="1.9" stroke-linecap="round"/><circle cx="-8" cy="-19" r="3.8" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><circle cx="8" cy="-24" r="3.8" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><circle cx="0" cy="-27" r="4" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><circle cx="-1" cy="-28" r="1.1" fill="#FFF"/>`;
            else if (shape === 1) body = `<path d="M0 0C2 -12 -3 -20 7 -29" stroke="#7A5E54" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-2" cy="-20" r="5" fill="${c1}" stroke="${stroke}" stroke-width="1.1"/><circle cx="-2" cy="-20" r="1.5" fill="#F2C879"/><circle cx="7" cy="-29" r="5.5" fill="${c2}" stroke="${stroke}" stroke-width="1.1"/><circle cx="7" cy="-29" r="1.7" fill="#F2C879"/>`;
            else if (shape === 2) body = `<path d="M0 0C-2 -12 4 -22 10 -22" stroke="#58754F" stroke-width="1.8" fill="none"/><path d="M10 -22C6 -17 6 -11 10 -10C14 -11 14 -17 10 -22Z" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><path d="M-4 -14C-10 -15 -11 -21 -6 -22C-2 -21 -2 -16 -4 -14Z" fill="#A9C99E" stroke="#58754F" stroke-width="1.1"/>`;
            else body = `<path d="M0 0C0 -14 -4 -26 6 -31" stroke="#6E5A4C" stroke-width="1.8" fill="none"/><circle cx="6" cy="-27" r="3.2" fill="${c1}" stroke="${stroke}" stroke-width="1"/><circle cx="8" cy="-21" r="3.2" fill="${c2}" stroke="${stroke}" stroke-width="1"/><circle cx="7" cy="-15" r="2.8" fill="${c1}" stroke="${stroke}" stroke-width="1"/><circle cx="6" cy="-10" r="2.2" fill="${c2}" stroke="${stroke}" stroke-width="1"/>`;
        } else {
            // Starlight Flora
            if (shape === 0) body = `<path d="M0 0C0 -14 -2 -26 6 -30" stroke="${stroke}" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M6 -30C1 -24 2 -17 7 -16C12 -17 12 -24 6 -30Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><circle cx="6.5" cy="-22" r="2.4" fill="${c2}"/>`;
            else if (shape === 1) body = `<path d="M0 0V-24" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/><path d="M0 -37L3 -30L10 -28L3 -26L0 -19L-3 -26L-10 -28L-3 -30Z" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><circle cx="0" cy="-28" r="2.8" fill="${c2}"/>`;
            else if (shape === 2) body = `<circle cx="0" cy="-14" r="11" fill="${c1}" stroke="${stroke}" stroke-width="1.5"/><circle cx="-3" cy="-17" r="3.8" fill="#FFFFFF" opacity="0.65"/><path d="M0 -25V-34M-4 -30L0 -35L4 -30" stroke="${c2}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
            else if (shape === 3) body = `<path d="M0 0C0 -15 -5 -26 5 -30" stroke="${stroke}" stroke-width="1.8" fill="none"/><ellipse cx="7" cy="-24" rx="5.5" ry="7" fill="${c1}" stroke="${stroke}" stroke-width="1.3"/><circle cx="7" cy="-24" r="2.6" fill="${c2}"/>`;
            else if (shape === 4) body = `<path d="M0 0V-22" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="-7" cy="-26" rx="6" ry="4" transform="rotate(-20 -7 -26)" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><ellipse cx="7" cy="-26" rx="6" ry="4" transform="rotate(20 7 -26)" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/><ellipse cx="0" cy="-31" rx="4.5" ry="5.5" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/><circle cx="0" cy="-26" r="2.2" fill="#FFFDF4"/>`;
            else body = `<path d="M0 0C-1 -14 1 -24 0 -32" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/><circle cx="0" cy="-30" r="8" fill="${c1}" opacity="0.72" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="2 2"/><circle cx="-7" cy="-22" r="2" fill="${c2}"/><circle cx="8" cy="-25" r="2.2" fill="${c2}"/><circle cx="0" cy="-30" r="2.6" fill="${c2}"/>`;
        }
        return `${glow}${body}`;
    };

    const PLANT_SPECIES = SPECIES_RAW.map((r, idx) => ({
        idx,
        family: r[0],
        name: r[1],
        nameEn: r[2],
        rarity: r[3],
        lore: r[8],
        loreEn: r[9],
        draw: () => drawRichPlant(r)
    }));

    // 5x EXPANDED TERRARIUM ORNAMENTS: 40 hand-drawn SVG decors loaded from tasks-flora-bank.json
    const DECORS_RAW = TASKS_BANK.decors || [];

    const DECORS = DECORS_RAW.map(d => ({ id: d[0], name: d[1], nameEn: d[2], req: d[3], x: d[4], y: d[5], svg: d[6] }));

    const SPIRIT_LINES = [
        L('慢慢來沒關係，有呼吸就很棒', 'No rush at all—simply breathing is already wonderful'),
        L('每一個微小動作都會長出微光', 'Every tiny step blooms into soft light'),
        L('按右上角澆水壺可以幫植物長大喔', 'Tap the watering can to help your sprouts bloom!'),
        L('右下角可以放大全螢幕欣賞生態瓶喔', 'Tap Inspect at bottom-right to zoom in fullscreen!'),
        L('點任何一株植物都能回憶當時的你', 'Tap any bloom inside the bottle to revisit that moment'),
        L('不用完美，願意照顧自己就很勇敢', 'No perfection needed—tending to yourself is brave')
    ];

    const savedMeta = SafeStorage.getJSON(META_KEY, {});
    const rawPlants = SafeStorage.getJSON(PLANTS_KEY, []).map(p => ({ stage: 2, ...p }));

    let state = {
        energy: 20,
        climate: savedMeta.climate || 'mist',
        activeDecors: Array.isArray(savedMeta.activeDecors) ? savedMeta.activeDecors : ['pebbles', 'teacup'],
        visibleTasks: [],
        plants: rawPlants,
        customTasks: SafeStorage.getJSON(CUSTOM_KEY, { 5: [], 20: [], 50: [], 80: [] }),
        codexFilter: 'all',
        zoomScale: 1.35,
        zoomX: 0,
        zoomY: 0,
        jarPage: 0,
        spiritX: 160,
        spiritTargetX: null,
        spiritDir: 1,
        spiritHop: 0,
        wateringBurst: 0
    };

    let holdRaf = null;
    let weatherRaf = null;
    let tipTimer = null;
    let bubbleTimer = null;
    let weatherParticles = [];
    let waterDroplets = [];
    let splashRings = [];
    let tasksDestroyed = false;
    let redrawWeatherOnce = () => {};
    let zoomPanSuppressedClick = false;

    const saveMeta = () => SafeStorage.setJSON(META_KEY, { climate: state.climate, activeDecors: state.activeDecors });
    const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

    const playHarpStep = (step) => {
        const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.25, 783.99, 1046.5];
        window.SafeAudio?.tone({ freq: scale[step % scale.length], type: 'sine', dur: 0.65, vol: 0.09, attack: 0.015 });
    };

    const playWaterShower = () => {
        window.SafeAudio?.noise({ dur: 0.85, vol: 0.08, filterType: 'bandpass', freq: 1600, endFreq: 900, q: 1.4, attack: 0.12 });
        window.SafeAudio?.chord([523.25, 659.25, 783.99], { type: 'sine', dur: 0.55, vol: 0.08, delay: 0.16, stagger: 0.095 });
    };

    const getPoolForEnergy = (lvl) => [...((state.customTasks && state.customTasks[lvl]) || []), ...(DEFAULT_TASKS[lvl] || DEFAULT_TASKS[20])];
    const pickThreeTasks = () => {
        const pool = [...getPoolForEnergy(state.energy)];
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        state.visibleTasks = pool.slice(0, 3);
    };

    const getBatterySvg = (bars) => {
        const rects = [0, 1, 2, 3].map(i => `<rect x="${4 + i * 3.5}" y="8.5" width="2.4" height="7" rx="0.8" fill="${i < bars ? 'currentColor' : 'none'}" opacity="${i < bars ? 1 : 0.2}"/>`).join('');
        return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="2" y="6.5" width="17.5" height="11" rx="2.5" stroke="currentColor" stroke-width="1.7"/><path d="M21.2 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>${rects}</svg>`;
    };
    const getWaterCanSvg = () => `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M7 10h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z" fill="#E3EFF5" stroke="currentColor" stroke-width="1.8"/><path d="M16 11.5l4.8-3.2M20 7l1.8 2.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 10V7.5a3 3 0 0 1 6 0V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;

    const drawPlantAtStage = (speciesIdx, stage) => {
        const sp = PLANT_SPECIES[speciesIdx % PLANT_SPECIES.length];
        if (stage <= 1) {
            return `<path d="M0 0V-11" stroke="#58754F" stroke-width="2" stroke-linecap="round"/><path d="M0 -9C-6 -10 -8 -15 -5 -18C-1 -16 0 -12 0 -9Z" fill="#CFE3C8" stroke="#58754F" stroke-width="1.2"/><path d="M0 -10C6 -11 8 -15 5 -18C1 -16 0 -12 0 -10Z" fill="#9BC58B" stroke="#58754F" stroke-width="1.2"/>`;
        }
        if (stage === 2) return `<g transform="scale(0.86)">${sp.draw()}</g>`;
        const halo = sp.rarity === 'star' ? `<circle cx="0" cy="-24" r="14" fill="#F5DE93" opacity="0.3"/>` : sp.rarity === 'rare' ? `<circle cx="0" cy="-24" r="11" fill="#CFE3C8" opacity="0.24"/>` : '';
        return `${halo}<g transform="scale(1.08)">${sp.draw()}</g>`;
    };

    const showSpiritBubble = (text) => {
        const el = container.querySelector('#tk-spirit-bubble');
        if (!el) return;
        el.textContent = text;
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => { if (el) el.textContent = SPIRIT_LINES[Math.floor(Math.random() * SPIRIT_LINES.length)]; }, 4200);
    };

    const buildJarInnerMarkup = (clipId) => `
        <defs><clipPath id="${clipId}"><path d="M122 30 H218 C221 50 282 72 282 136 C282 186 240 210 170 210 C100 210 58 186 58 136 C58 72 119 50 122 30 Z"/></clipPath></defs>
        <ellipse cx="170" cy="214" rx="102" ry="7" fill="rgba(92,85,82,0.13)"/>
        <rect x="126" y="8" width="88" height="22" rx="6" fill="#D4B083" stroke="var(--tk-ink)" stroke-width="2.2"/>
        <line x1="138" y1="15" x2="152" y2="15" stroke="#9B754B" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="186" y1="21" x2="202" y2="21" stroke="#9B754B" stroke-width="1.5" stroke-linecap="round"/>
        <g clip-path="url(#${clipId})">
            <rect x="50" y="26" width="240" height="190" fill="var(--tk-glass)"/>
            <g class="tk-rainbow-layer" opacity="0">
                <path d="M102 148 A68 68 0 0 1 238 148" stroke="#EBA695" stroke-width="5" opacity="0.3" fill="none"/>
                <path d="M110 148 A60 60 0 0 1 230 148" stroke="#F0C975" stroke-width="5" opacity="0.3" fill="none"/>
                <path d="M118 148 A52 52 0 0 1 222 148" stroke="#9BC58B" stroke-width="5" opacity="0.3" fill="none"/>
            </g>
            <path d="M52 155 Q122 132 182 148 Q236 160 288 144 L288 214 L52 214 Z" fill="#C6DEC0" opacity="0.42"/>
            <path d="M52 174 Q170 158 288 174 L288 216 L52 216 Z" fill="#C9B7A2" opacity="0.62"/>
            <path d="M52 162 Q122 149 175 159 Q228 168 288 156 L288 184 Q170 174 52 184 Z" fill="#9EC092" opacity="0.82"/>
            <ellipse cx="102" cy="196" rx="15" ry="7" fill="#B6A899" opacity="0.72"/>
            <ellipse cx="158" cy="200" rx="20" ry="8" fill="#A89B8D" opacity="0.62"/>
            <ellipse cx="228" cy="196" rx="16" ry="7" fill="#B6A899" opacity="0.72"/>
            <g class="tk-decors-layer"></g>
            <g class="tk-spirit-walker" transform="translate(160 148)">
                <g transform="translate(-22 -30) scale(0.44)">
                    <path d="M50 15C30 15 10 30 10 60C10 85 25 95 50 95C75 95 90 85 90 60C90 30 70 15 50 15Z" fill="var(--dough-hi, #FFFDF9)" stroke="var(--dough-stroke, #5C5552)" stroke-width="2.8"/>
                    <path d="M27 33 Q37 23 50 22" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
                    <ellipse cx="26" cy="63" rx="6" ry="3.6" fill="var(--dough-blush, #F5BDB2)" opacity="0.88"/>
                    <ellipse cx="74" cy="63" rx="6" ry="3.6" fill="var(--dough-blush, #F5BDB2)" opacity="0.88"/>
                    <path d="M31 54 Q36 58 41 54 M59 54 Q64 58 69 54" stroke="#5C5552" stroke-width="2.8" stroke-linecap="round"/>
                    <path d="M46 68 Q50 73 54 68" stroke="#5C5552" stroke-width="2.5" stroke-linecap="round"/>
                </g>
            </g>
            <g class="tk-plants-layer"></g>
        </g>
        <path d="M122 30 H218 C221 50 282 72 282 136 C282 186 240 210 170 210 C100 210 58 186 58 136 C58 72 119 50 122 30 Z" stroke="var(--tk-ink)" stroke-width="2.4" fill="none"/>
        <path d="M88 94 C77 114 76 144 86 164" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" opacity="0.52"/>
        <path d="M254 100 C262 114 264 132 260 148" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.38"/>
    `;

    const buildHTML = () => {
        container.innerHTML = `
            <div class="tk-app" id="tk-app">
                <div class="tk-top-bar">
                    <div class="tk-energy-row">
                        <div class="tk-energy-pills">
                            ${LEVELS.map(lv => `<button class="tk-bat-btn ${lv.id === state.energy ? 'active' : ''}" data-lv="${lv.id}">${getBatterySvg(lv.bars)}<span>${lv.label}</span></button>`).join('')}
                        </div>
                    </div>
                    <div class="tk-tools-strip">
                        <div class="tk-climate-pills">
                            ${CLIMATES.map(c => `<button class="tk-clim-btn ${c.id === state.climate ? 'active' : ''}" data-clim="${c.id}">${c.label}</button>`).join('')}
                        </div>
                        <div class="tk-action-icons">
                            <button class="tk-mini-btn" id="tk-open-codex">${ico('book', 12)}<span>${L('圖鑑', 'Codex')}</span></button>
                            <button class="tk-mini-btn" id="tk-open-decor">${ico('sparkles', 12)}<span>${L('擺飾', 'Decor')}</span></button>
                            <button class="tk-mini-btn" id="tk-open-proof">${ico('sun', 12)}<span>${L('證明', 'Proof')}</span></button>
                            <button class="tk-mini-btn accent" id="tk-open-add">${ico('plus', 12)}<span>${L('自訂', 'Add')}</span></button>
                        </div>
                    </div>
                </div>

                <div class="tk-terrarium-stage" id="tk-jar-stage" data-climate="${state.climate}">
                    <canvas class="tk-weather-canvas" id="tk-weather-canvas"></canvas>
                    <div class="tk-jar-stats">
                        <span class="tk-jar-badge" id="tk-jar-count">${ico('sprout', 12)} <span>0</span></span>
                        <div class="tk-jar-pager" id="tk-jar-pager" style="display:none;"></div>
                    </div>
                    <button class="tk-water-btn" id="tk-water-btn">${getWaterCanSvg()}<span>${L('澆水滋養', 'Water')}</span></button>
                    <button class="tk-zoom-btn" id="tk-open-zoom">${ico('compass', 12)}<span>${L('全螢幕觀察', 'Fullscreen')}</span></button>

                    <div class="tk-flying-can" id="tk-flying-can" aria-hidden="true">
                        <svg width="56" height="44" viewBox="0 0 60 46" fill="none">
                            <path d="M18 16h22a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4Z" fill="#CFE4EE" stroke="#5C5552" stroke-width="2.2"/>
                            <path d="M14 21L4 12M2 14l4-5" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>
                            <path d="M40 20h6a4 4 0 0 1 0 10h-6" fill="none" stroke="#5C5552" stroke-width="2.2"/>
                            <path d="M22 16v-4a7 7 0 0 1 14 0v4" fill="none" stroke="#5C5552" stroke-width="2"/>
                        </svg>
                    </div>

                    <svg class="tk-jar-svg" viewBox="0 0 340 225" fill="none" id="tk-jar-svg">${buildJarInnerMarkup('tk-jar-clip')}</svg>
                    <div class="tk-spirit-bubble" id="tk-spirit-bubble">${SPIRIT_LINES[0]}</div>
                    <div class="tk-plant-tip" id="tk-plant-tip"></div>
                </div>

                <div class="tk-seeds-section">
                    <div class="tk-seeds-head">
                        <span id="tk-energy-desc"></span>
                        <button class="tk-shuffle-btn" id="tk-shuffle">${ico('refresh', 12)}<span>${L('換輕一點的', 'Lighter')}</span></button>
                    </div>
                    <div class="tk-seed-list" id="tk-seed-list"></div>
                </div>

                <!-- Fullscreen Magnified Terrarium Inspection Overlay -->
                <div class="tk-zoom-modal" id="tk-zoom-modal">
                    <div class="tk-modal-head">
                        <span class="tk-modal-title">${ico('sprout', 16)}<span>${L('生態瓶全螢幕微距觀察', 'Fullscreen Terrarium Inspector')}</span></span>
                        <button type="button" class="tk-modal-close" id="tk-close-zoom" aria-label="${L('關閉全螢幕觀察', 'Close fullscreen inspector')}">${ico('close', 14)}</button>
                    </div>
                    <div class="tk-zoom-viewport" id="tk-zoom-viewport" data-climate="${state.climate}">
                        <div class="tk-zoom-stage" id="tk-zoom-stage">
                            <svg viewBox="0 0 340 225" fill="none" id="tk-zoom-svg">${buildJarInnerMarkup('tk-zoom-clip')}</svg>
                        </div>
                        <div class="tk-plant-tip" id="tk-zoom-tip"></div>
                    </div>
                    <div class="tk-zoom-bar">
                        <div class="tk-zoom-slider-wrap">
                            <span class="tk-zoom-lbl">${L('放大倍率', 'Zoom')}</span>
                            <input type="range" min="1" max="2.4" step="0.05" value="${state.zoomScale}" id="tk-zoom-range" class="tk-zoom-range" aria-label="${L('生態瓶放大倍率', 'Terrarium zoom level')}">
                            <span class="tk-zoom-val" id="tk-zoom-val">${state.zoomScale.toFixed(1)}x</span>
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-left:auto;">
                            <button type="button" class="tk-mini-btn" id="tk-zoom-reset">${L('置中還原', 'Reset')}</button>
                            <button type="button" class="tk-mini-btn accent" id="tk-zoom-water">${getWaterCanSvg()}<span>${L('澆水', 'Water')}</span></button>
                        </div>
                    </div>
                </div>

                <!-- Custom Task & Splitter Modal -->
                <div class="tk-modal" id="tk-add-modal">
                    <div class="tk-modal-box">
                        <div class="tk-modal-head">
                            <span class="tk-modal-title">${ico('sprout', 16)}<span>${L('新增種子 / 巨型任務拆解器', 'Custom Seed / 30s Task Splitter')}</span></span>
                            <button type="button" class="tk-modal-close" data-close="tk-add-modal" aria-label="${L('關閉視窗', 'Close modal')}">${ico('close', 14)}</button>
                        </div>
                        <div class="tk-modal-body">
                            <input type="text" class="tk-input" id="tk-custom-input" maxlength="44" aria-label="${L('輸入自訂微小任務或待拆解任務', 'Enter a custom tiny task or big task to split')}" placeholder="${L('輸入小事，或輸入讓你害怕的大任務（例：整理房間）', 'Enter a tiny task—or a scary big task to split into 30s steps')}">
                            <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;">
                                <button class="tk-shuffle-btn" id="tk-split-btn" style="padding:7px 12px;border-color:var(--tk-accent);color:var(--tk-accent);">${ico('sparkles', 13)}<span>${L('拆成 30 秒第一步', 'Split into 30s Steps')}</span></button>
                                <button class="tk-primary-btn" id="tk-save-add">${L(`加入 ${state.energy}% 清單`, `Add to ${state.energy}%`)}</button>
                            </div>
                            <div class="tk-splitter-box" id="tk-splitter-box" style="display:none;">
                                <div style="font-size:0.74rem;font-weight:800;color:var(--tk-accent);">${L('已為你切碎成無痛 30 秒步驟（點選放入）：', 'Gentle 30-second first steps (tap to add):')}</div>
                                <div class="tk-split-list" id="tk-split-list"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 120-Species Botanical Codex Modal -->
                <div class="tk-modal" id="tk-codex-modal">
                    <div class="tk-modal-box">
                        <div class="tk-modal-head">
                            <span class="tk-modal-title">${ico('book', 16)}<span>${L('微光植物圖鑑', 'Botanical Codex')} (<span id="tk-codex-prog">0</span>/120)</span></span>
                            <button type="button" class="tk-modal-close" data-close="tk-codex-modal" aria-label="${L('關閉植物圖鑑', 'Close Botanical Codex')}">${ico('close', 14)}</button>
                        </div>
                        <div class="tk-codex-filters" id="tk-codex-filters">
                            <button class="tk-mini-btn accent" data-cf="all">${L('全部 120', 'All 120')}</button>
                            <button class="tk-mini-btn" data-cf="unlocked">${L('已收錄', 'Found')}</button>
                            ${FAMILIES.map(f => `<button class="tk-mini-btn" data-cf="${f.id}">${L(f.name, f.nameEn)}</button>`).join('')}
                        </div>
                        <div class="tk-modal-body"><div class="tk-codex-grid" id="tk-codex-grid"></div></div>
                    </div>
                </div>

                <!-- 40-Decor Terrarium Workshop Modal -->
                <div class="tk-modal" id="tk-decor-modal">
                    <div class="tk-modal-box">
                        <div class="tk-modal-head">
                            <span class="tk-modal-title">${ico('sparkles', 16)}<span>${L('瓶中擺飾工坊 (40 款)', 'Terrarium Ornaments (40)')}</span></span>
                            <button type="button" class="tk-modal-close" data-close="tk-decor-modal" aria-label="${L('關閉擺飾工坊', 'Close Ornament Workshop')}">${ico('close', 14)}</button>
                        </div>
                        <div style="font-size:0.74rem;color:var(--tk-sub);">${L('隨著瓶中植物累積會陸續解鎖 40 款手繪擺飾，點擊即可放進或收起。', '40 hand-drawn ornaments unlock as your garden grows. Tap to place or remove.')}</div>
                        <div class="tk-modal-body"><div class="tk-decor-grid" id="tk-decor-grid"></div></div>
                    </div>
                </div>

                <!-- Daily Gentle Proof Modal -->
                <div class="tk-modal" id="tk-proof-modal">
                    <div class="tk-modal-box">
                        <div class="tk-modal-head">
                            <span class="tk-modal-title">${ico('sun', 16)}<span>${L('今日微光證明', 'Today\'s Gentle Proof')}</span></span>
                            <button type="button" class="tk-modal-close" data-close="tk-proof-modal" aria-label="${L('關閉今日微光證明', 'Close Gentle Proof')}">${ico('close', 14)}</button>
                        </div>
                        <div class="tk-modal-body" id="tk-proof-body"></div>
                    </div>
                </div>
            </div>
        `;
    };

    const getDiscoveredSet = () => new Set(state.plants.map(p => p.speciesIdx % PLANT_SPECIES.length));

    const bindPlantInspect = (rootSvg, tipSelector) => {
        rootSvg.querySelectorAll('.tk-plant-g').forEach(g => {
            g.onclick = (ev) => {
                if (tipSelector === '#tk-zoom-tip' && zoomPanSuppressedClick) { zoomPanSuppressedClick = false; return; }
                ev.stopPropagation();
                const pid = Number(g.dataset.pid);
                const plant = state.plants.find(p => p.id === pid);
                if (!plant) return;
                const sp = PLANT_SPECIES[plant.speciesIdx % PLANT_SPECIES.length];
                const stageNames = ['', L('幼芽期', 'Sprout'), L('含苞期', 'Budding'), L('盛放期', 'Full Bloom')];
                const rarityLabel = sp.rarity === 'star' ? L('星夜奇花', 'Starlight') : sp.rarity === 'rare' ? L('山林秘植', 'Rare') : L('常見草本', 'Common');
                const tip = container.querySelector(tipSelector);
                if (!tip) return;
                tip.innerHTML = `
                    <div class="tk-tip-row">
                        <strong>${escapeHTML(L(sp.name, sp.nameEn))}</strong>
                        <span class="tk-rarity-tag ${sp.rarity}">${rarityLabel}</span>
                        <span style="color:var(--tk-sub);font-size:0.68rem;">${stageNames[plant.stage || 2]} · ${escapeHTML(plant.date)}</span>
                    </div>
                    <div>${escapeHTML(plant.task)}</div>
                    <div style="font-size:0.68rem;color:var(--tk-sub);">${escapeHTML(L(sp.lore, sp.loreEn))}</div>
                    ${(plant.stage || 2) < 3 ? `<button class="tk-tip-water-btn" data-grow-pid="${plant.id}">${L('給這株單獨澆水升級', 'Water This Bloom')}</button>` : ''}
                `;
                tip.classList.add('show');
                playHarpStep(5);
                const growBtn = tip.querySelector('[data-grow-pid]');
                if (growBtn) {
                    growBtn.onclick = (e2) => {
                        e2.stopPropagation();
                        plant.stage = Math.min(3, (plant.stage || 1) + 1);
                        SafeStorage.setJSON(PLANTS_KEY, state.plants);
                        triggerWaterShower();
                        renderTerrarium(plant.id);
                        tip.classList.remove('show');
                        showSpiritBubble(L(`${sp.name}長大到${stageNames[plant.stage]}了！`, `${sp.nameEn} grew to ${stageNames[plant.stage]}!`));
                    };
                }
                clearTimeout(tipTimer);
                tipTimer = setTimeout(() => tip.classList.remove('show'), 4800);
            };
        });
    };

    const renderTerrarium = (newestId = null) => {
        const stage = container.querySelector('#tk-jar-stage');
        const zoomVp = container.querySelector('#tk-zoom-viewport');
        const badge = container.querySelector('#tk-jar-count');
        if (stage) stage.dataset.climate = state.climate;
        if (zoomVp) zoomVp.dataset.climate = state.climate;

        const discovered = getDiscoveredSet();
        if (badge) {
            badge.innerHTML = `${ico('sprout', 12)} <span>${L(`${state.plants.length} 株 · 圖鑑 ${discovered.size}/120`, `${state.plants.length} Blooms · ${discovered.size}/120`)}</span>`;
        }

        const PAGE_SIZE = 30;
        const totalPages = Math.max(1, Math.ceil(state.plants.length / PAGE_SIZE));
        state.jarPage = Math.max(0, Math.min(totalPages - 1, state.jarPage));
        const pager = container.querySelector('#tk-jar-pager');
        if (pager) {
            if (totalPages > 1) {
                pager.style.display = 'inline-flex';
                const jarNum = totalPages - state.jarPage;
                pager.innerHTML = `<button type="button" id="tk-jar-prev" aria-label="${L('上一瓶生態瓶', 'Previous terrarium jar')}" ${state.jarPage >= totalPages - 1 ? 'disabled' : ''}>&lsaquo;</button><span class="tk-jar-badge" style="padding:2px 6px;">${L(`第 ${jarNum}/${totalPages} 瓶`, `Jar ${jarNum}/${totalPages}`)}</span><button type="button" id="tk-jar-next" aria-label="${L('下一瓶生態瓶', 'Next terrarium jar')}" ${state.jarPage <= 0 ? 'disabled' : ''}>&rsaquo;</button>`;
                const pBtn = pager.querySelector('#tk-jar-prev');
                const nBtn = pager.querySelector('#tk-jar-next');
                if (pBtn) pBtn.onclick = () => { state.jarPage = Math.min(totalPages - 1, state.jarPage + 1); renderTerrarium(); };
                if (nBtn) nBtn.onclick = () => { state.jarPage = Math.max(0, state.jarPage - 1); renderTerrarium(); };
            } else {
                pager.style.display = 'none';
                pager.innerHTML = '';
            }
        }

        const decorHtml = DECORS.filter(d => state.plants.length >= d.req && state.activeDecors.includes(d.id))
            .map(d => `<g transform="translate(${d.x} ${d.y})">${d.svg}</g>`).join('');
        const endIdx = state.plants.length - state.jarPage * PAGE_SIZE;
        const startIdx = Math.max(0, endIdx - PAGE_SIZE);
        const visible = state.plants.slice(startIdx, endIdx);
        const plantsHtml = visible.map((p, idx) => {
            const isNew = p.id === newestId;
            return `<g class="tk-plant-g ${isNew ? 'blooming' : ''}" data-pid="${p.id}" transform="translate(${p.x} ${p.y}) scale(${p.scale})"><g class="tk-plant-sway" style="animation-delay:${(idx * 0.25).toFixed(2)}s;">${drawPlantAtStage(p.speciesIdx, p.stage || 2)}</g></g>`;
        }).join('');

        [
            { svg: container.querySelector('#tk-jar-svg'), tip: '#tk-plant-tip' },
            { svg: container.querySelector('#tk-zoom-svg'), tip: '#tk-zoom-tip' }
        ].forEach(({ svg, tip }) => {
            if (!svg) return;
            const rb = svg.querySelector('.tk-rainbow-layer');
            if (rb) rb.setAttribute('opacity', state.plants.length >= 4 && state.climate !== 'night' ? '1' : '0');
            const dl = svg.querySelector('.tk-decors-layer');
            if (dl) dl.innerHTML = decorHtml;
            const pl = svg.querySelector('.tk-plants-layer');
            if (pl) pl.innerHTML = plantsHtml;
            bindPlantInspect(svg, tip);
        });
    };

    const pickWeightedSpecies = () => {
        const roll = Math.random();
        const tier = roll < 0.16 ? 'star' : roll < 0.46 ? 'rare' : 'common';
        const poolIdx = PLANT_SPECIES.map((s, i) => s.rarity === tier ? i : -1).filter(i => i >= 0);
        const discovered = getDiscoveredSet();
        const fresh = poolIdx.filter(i => !discovered.has(i));
        const pickFrom = fresh.length && Math.random() < 0.78 ? fresh : poolIdx;
        return pickFrom[Math.floor(Math.random() * pickFrom.length)];
    };

    const triggerWaterShower = () => {
        const btn = container.querySelector('#tk-water-btn');
        const flyCan = container.querySelector('#tk-flying-can');
        if (btn) { btn.classList.add('pouring'); setTimeout(() => btn.classList.remove('pouring'), 1050); }
        if (flyCan) { flyCan.classList.add('pouring'); setTimeout(() => flyCan.classList.remove('pouring'), 1050); }
        playWaterShower();
        window.triggerHaptic?.([12, 24, 15]);
        window.SafeFX?.burst(container.querySelector('#tk-jar-svg'), { count: 14, shape: ['leaf', 'star'], colors: ['#7A9F6E', '#80B8D4', '#F4DC9A', '#CFE3C8'], speed: 3.4 });
        state.spiritHop = 1;
        state.wateringBurst = 1;
        const canvas = container.querySelector('#tk-weather-canvas');
        const w = canvas ? canvas.clientWidth : 340;
        for (let i = 0; i < 36; i++) {
            waterDroplets.push({ x: w * 0.34 + Math.random() * w * 0.32, y: 26 + Math.random() * 28, vx: (Math.random() - 0.5) * 1.1, vy: 2.5 + Math.random() * 2.4, life: 1 });
        }
    };

    const bloomPlantFromCard = (taskObj, cardEl) => {
        const slots = [82, 98, 116, 134, 206, 224, 242, 258, 90, 125, 215, 250, 108, 232, 152, 188];
        const baseX = slots[state.plants.length % slots.length] + (Math.random() - 0.5) * 10;
        const baseY = 162 + (Math.random() - 0.5) * 10;
        const d = new Date();
        const speciesIdx = pickWeightedSpecies();
        const sp = PLANT_SPECIES[speciesIdx];
        const wasNew = !getDiscoveredSet().has(speciesIdx);

        const plant = {
            id: Date.now(), speciesIdx, stage: state.energy >= 50 ? 2 : 1,
            x: Math.round(baseX), y: Math.round(baseY),
            scale: Number((0.86 + Math.random() * 0.24).toFixed(2)),
            task: taskObj.title, energy: state.energy,
            date: `${d.getMonth() + 1}/${d.getDate()}`, dayKey: todayKey()
        };

        const appRect = container.querySelector('#tk-app').getBoundingClientRect();
        const cardRect = cardEl.getBoundingClientRect();
        const jarRect = container.querySelector('#tk-jar-stage').getBoundingClientRect();
        const drop = document.createElement('div');
        drop.className = 'tk-dewdrop';
        const sx = cardRect.right - appRect.left - 40, sy = cardRect.top - appRect.top + cardRect.height / 2;
        drop.style.left = sx + 'px'; drop.style.top = sy + 'px';
        container.querySelector('#tk-app').appendChild(drop);
        requestAnimationFrame(() => {
            drop.style.transform = `translate(${jarRect.left - appRect.left + jarRect.width / 2 - sx}px, ${jarRect.top - appRect.top + jarRect.height * 0.65 - sy}px) scale(0.45)`;
            drop.style.opacity = '0.2';
        });
        setTimeout(() => drop.remove(), 650);

        [4, 5, 6, 7, 8].forEach((n, i) => setTimeout(() => playHarpStep(n), i * 70));
        window.triggerHaptic?.([18, 35, 25]);
        window.SafeFX?.burst(container.querySelector('#tk-jar-svg'), { count: 20, shape: ['leaf', 'star', 'petal'], colors: ['#7A9F6E', '#9BC58B', '#F4DC9A', '#EBA695'], speed: 4.4 });
        state.spiritHop = 1;

        const prevLen = state.plants.length;
        state.plants.push(plant);
        state.jarPage = 0;
        const newlyUnlockedDecor = DECORS.find(dc => dc.req > prevLen && dc.req <= state.plants.length);
        if (newlyUnlockedDecor && !state.activeDecors.includes(newlyUnlockedDecor.id)) {
            state.activeDecors.push(newlyUnlockedDecor.id);
            saveMeta();
        }
        SafeStorage.setJSON(PLANTS_KEY, state.plants);
        renderTerrarium(plant.id);

        if (newlyUnlockedDecor) showSpiritBubble(L(`新擺飾「${newlyUnlockedDecor.name}」已解鎖並放進瓶中！`, `New ornament "${newlyUnlockedDecor.nameEn}" unlocked!`));
        else if (wasNew) showSpiritBubble(L(`圖鑑新收錄「${sp.name}」！按下澆水壺能讓它盛放喔`, `New discovery: "${sp.nameEn}"! Tap Water to help it bloom!`));
        else showSpiritBubble(L(`種下了「${sp.name}」，謝謝你溫柔照顧自己`, `Planted "${sp.nameEn}"—thank you for caring for yourself!`));

        const pool = getPoolForEnergy(state.energy).filter(t => !state.visibleTasks.some(v => v.title === t.title));
        const replacement = pool.length ? pool[Math.floor(Math.random() * pool.length)] : getPoolForEnergy(state.energy)[0];
        const idx = state.visibleTasks.indexOf(taskObj);
        if (idx >= 0) state.visibleTasks[idx] = replacement;
        window.SafeSanctuary?.recordActivity({ featureId: 'tasks', labelZh: '微小成就綻放', labelEn: 'Tiny Bloom Completed', dewdrops: 3 });
        setTimeout(() => renderSeedCards(), 420);
    };

    const renderSeedCards = () => {
        const listEl = container.querySelector('#tk-seed-list');
        const descEl = container.querySelector('#tk-energy-desc');
        if (!listEl) return;
        const lvMeta = LEVELS.find(l => l.id === state.energy) || LEVELS[1];
        if (descEl) descEl.textContent = `${lvMeta.desc} · ${L('長按圓環種下', 'Hold ring to plant')}`;

        const customList = (state.customTasks && state.customTasks[state.energy]) || [];
        const C = 2 * Math.PI * 22;
        listEl.innerHTML = state.visibleTasks.map((t, i) => {
            const isCustom = customList.some(ct => ct.title === t.title && ct.sub === t.sub);
            return `
            <div class="tk-seed-card" data-seed-idx="${i}">
                <div class="tk-seed-text-col">
                    <div class="tk-seed-title">${escapeHTML(t.title)}</div>
                    <div class="tk-seed-sub">${escapeHTML(t.sub || L('專屬微小行動', 'Gentle tiny step'))}</div>
                </div>
                ${isCustom ? `<button type="button" class="tk-seed-del" data-del-seed="${i}" aria-label="${L('刪除自訂種子', 'Delete custom seed')}" title="${L('刪除自訂種子', 'Delete custom seed')}">${ico('trash', 13)}</button>` : ''}
                <div class="tk-hold-ring" data-hold="${i}" role="button" tabindex="0" aria-label="${L(`長按綻放：${escapeHTML(t.title)}`, `Hold to bloom: ${escapeHTML(t.title)}`)}">
                    <svg class="tk-hold-svg" viewBox="0 0 54 54">
                        <circle cx="27" cy="27" r="22" stroke="rgba(122,159,110,0.22)" stroke-width="4" fill="none"/>
                        <circle class="tk-ring-prog" cx="27" cy="27" r="22" stroke="var(--tk-accent)" stroke-width="4" stroke-linecap="round" fill="none" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>
                    </svg>
                    <span class="tk-hold-label">${L('長按<br>綻放', 'Hold<br>Bloom')}</span>
                </div>
            </div>`;
        }).join('');

        listEl.querySelectorAll('[data-del-seed]').forEach(delBtn => {
            delBtn.onclick = (ev) => {
                ev.stopPropagation();
                const i = parseInt(delBtn.dataset.delSeed, 10);
                const target = state.visibleTasks[i];
                if (!target) return;
                const list = (state.customTasks && state.customTasks[state.energy]) || [];
                const cIdx = list.findIndex(ct => ct.title === target.title && ct.sub === target.sub);
                if (cIdx >= 0) {
                    list.splice(cIdx, 1);
                    SafeStorage.setJSON(CUSTOM_KEY, state.customTasks);
                }
                pickThreeTasks();
                renderSeedCards();
            };
        });

        listEl.querySelectorAll('.tk-hold-ring').forEach(ring => {
            const idx = parseInt(ring.dataset.hold, 10);
            const card = ring.closest('.tk-seed-card');
            const progCircle = ring.querySelector('.tk-ring-prog');
            let holding = false, startTime = 0, lastSoundStep = -1, cardRaf = null, holdPid = null;
            const HOLD_MS = 850;
            const cancelHold = (e) => {
                if (!holding) return;
                holding = false; card.classList.remove('holding');
                if (cardRaf) { cancelAnimationFrame(cardRaf); cardRaf = null; }
                const pid = (e && e.pointerId !== undefined) ? e.pointerId : holdPid;
                if (pid !== null && pid !== undefined) window.SafeUI?.safeReleasePointer(ring, pid);
                holdPid = null;
                progCircle.style.strokeDashoffset = C;
            };
            const startHold = (e) => {
                e.preventDefault(); window.resumeAudioContext?.();
                holding = true; startTime = performance.now(); lastSoundStep = -1; holdPid = e.pointerId;
                card.classList.add('holding'); ring.setPointerCapture?.(e.pointerId);
                const step = (now) => {
                    if (!holding || tasksDestroyed) return;
                    const ratio = Math.min(1, (now - startTime) / HOLD_MS);
                    progCircle.style.strokeDashoffset = C * (1 - ratio);
                    const sStep = Math.floor(ratio * 4);
                    if (sStep > lastSoundStep && sStep < 4) { lastSoundStep = sStep; playHarpStep(sStep); window.triggerHaptic?.(6); }
                    if (ratio >= 1) {
                        holding = false; card.classList.remove('holding');
                        if (holdPid !== null) window.SafeUI?.safeReleasePointer(ring, holdPid);
                        holdPid = null;
                        bloomPlantFromCard(state.visibleTasks[idx], card);
                    } else {
                        cardRaf = requestAnimationFrame(step);
                        holdRaf = cardRaf;
                    }
                };
                cardRaf = requestAnimationFrame(step);
                holdRaf = cardRaf;
            };
            ring.addEventListener('pointerdown', startHold);
            ring.addEventListener('pointerup', cancelHold);
            ring.addEventListener('pointercancel', cancelHold);
            ring.addEventListener('pointerleave', cancelHold);
            ring.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (holding) return;
                    window.resumeAudioContext?.();
                    holding = true; startTime = performance.now(); lastSoundStep = -1;
                    card.classList.add('holding');
                    const step = (now) => {
                        if (!holding || tasksDestroyed) return;
                        const ratio = Math.min(1, (now - startTime) / HOLD_MS);
                        progCircle.style.strokeDashoffset = C * (1 - ratio);
                        const sStep = Math.floor(ratio * 4);
                        if (sStep > lastSoundStep && sStep < 4) { lastSoundStep = sStep; playHarpStep(sStep); }
                        if (ratio >= 1) { holding = false; card.classList.remove('holding'); bloomPlantFromCard(state.visibleTasks[idx], card); }
                        else { cardRaf = requestAnimationFrame(step); holdRaf = cardRaf; }
                    };
                    cardRaf = requestAnimationFrame(step);
                    holdRaf = cardRaf;
                }
            });
        });
    };

    const renderCodexModal = () => {
        const discovered = getDiscoveredSet();
        const prog = container.querySelector('#tk-codex-prog');
        const grid = container.querySelector('#tk-codex-grid');
        if (prog) prog.textContent = String(discovered.size);
        if (!grid) return;

        const filtered = PLANT_SPECIES.filter(sp => {
            if (state.codexFilter === 'all') return true;
            if (state.codexFilter === 'unlocked') return discovered.has(sp.idx);
            return sp.family === state.codexFilter;
        });

        grid.innerHTML = filtered.map(sp => {
            const ok = discovered.has(sp.idx);
            const count = state.plants.filter(p => (p.speciesIdx % PLANT_SPECIES.length) === sp.idx).length;
            const rarityText = sp.rarity === 'star' ? L('星夜', 'Star') : sp.rarity === 'rare' ? L('珍稀', 'Rare') : L('草本', 'Common');
            return `
                <div class="tk-codex-card ${ok ? 'unlocked' : 'locked'}">
                    <svg width="46" height="46" viewBox="-20 -40 40 44" fill="none">${sp.draw()}</svg>
                    <div class="tk-codex-name">${ok ? escapeHTML(L(sp.name, sp.nameEn)) : L('未解鎖植物', 'Undiscovered')}</div>
                    <span class="tk-rarity-tag ${sp.rarity}">${rarityText}${ok ? ` · ×${count}` : ''}</span>
                    <div class="tk-codex-lore">${ok ? escapeHTML(L(sp.lore, sp.loreEn)) : L('完成微小行動時有機會遇見它', 'Complete tiny steps to discover')}</div>
                </div>
            `;
        }).join('');
    };

    const renderDecorModal = () => {
        const grid = container.querySelector('#tk-decor-grid');
        if (!grid) return;
        grid.innerHTML = DECORS.map(d => {
            const unlocked = state.plants.length >= d.req;
            const active = state.activeDecors.includes(d.id);
            return `
                <button class="tk-decor-card ${unlocked ? (active ? 'active' : '') : 'locked'}" data-decor="${d.id}" ${unlocked ? '' : 'disabled'}>
                    <svg width="40" height="36" viewBox="-24 -26 48 36" fill="none">${d.svg}</svg>
                    <div>
                        <div style="font-size:0.78rem;font-weight:800;">${escapeHTML(L(d.name, d.nameEn))}</div>
                        <div style="font-size:0.66rem;color:var(--tk-sub);">${unlocked ? (active ? L('已擺放於瓶中', 'Placed inside') : L('點擊放進生態瓶', 'Tap to place')) : L(`累積 ${d.req} 株解鎖`, `Unlock at ${d.req} blooms`)}</div>
                    </div>
                </button>
            `;
        }).join('');
        grid.querySelectorAll('.tk-decor-card:not(.locked)').forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.decor;
                if (state.activeDecors.includes(id)) state.activeDecors = state.activeDecors.filter(x => x !== id);
                else state.activeDecors.push(id);
                saveMeta(); playHarpStep(4); renderDecorModal(); renderTerrarium();
            };
        });
    };

    const renderProofModal = () => {
        const body = container.querySelector('#tk-proof-body');
        if (!body) return;
        const tk = todayKey();
        const todayItems = state.plants.filter(p => p.dayKey === tk);
        const fullBlooms = state.plants.filter(p => (p.stage || 2) >= 3).length;
        body.innerHTML = `
            <div class="tk-proof-card">
                <div style="font-size:0.82rem;color:var(--tk-sub);line-height:1.5;">
                    ${L('這裡沒有會讓人焦慮的「連續天數歸零」。你為自己做過的每一件小事，都會永遠留在這座玻璃瓶裡發亮。', 'Zero stressful streaks here—every tiny kindness you offered yourself stays blooming inside your bottle forever.')}
                </div>
                <div class="tk-proof-stats">
                    <div class="tk-proof-stat"><div class="tk-proof-num">${todayItems.length}</div><div class="tk-proof-lbl">${L('今日微光', 'Today')}</div></div>
                    <div class="tk-proof-stat"><div class="tk-proof-num">${state.plants.length}</div><div class="tk-proof-lbl">${L('累積總株數', 'Total')}</div></div>
                    <div class="tk-proof-stat"><div class="tk-proof-num">${fullBlooms}</div><div class="tk-proof-lbl">${L('盛放花朵', 'Full Blooms')}</div></div>
                </div>
                <div style="font-size:0.78rem;font-weight:800;margin-top:2px;">${L('今日完成的溫柔小事', 'Today\'s Gentle Steps')}</div>
                <div class="tk-proof-list">
                    ${todayItems.length ? todayItems.slice(-8).reverse().map(p => {
                        const sp = PLANT_SPECIES[p.speciesIdx % PLANT_SPECIES.length];
                        return `<div class="tk-proof-entry"><span>${escapeHTML(p.task)}</span><span class="tk-rarity-tag">${escapeHTML(L(sp.name, sp.nameEn))}</span></div>`;
                    }).join('') : `<div style="font-size:0.78rem;color:var(--tk-sub);padding:10px;text-align:center;">${L('今天還沒種下新種子，喝口水或眨眨眼就能種下第一株喔。', 'No seeds planted yet today—even one sip of water counts!')}</div>`}
                </div>
                <button class="tk-primary-btn" id="tk-export-proof">${ico('download', 14)}<span>${L('下載微光證明卡 PNG', 'Export Proof Card PNG')}</span></button>
            </div>
        `;
        body.querySelector('#tk-export-proof').onclick = () => exportProofPNG(todayItems);
    };

    const exportProofPNG = (todayItems) => {
        const c = document.createElement('canvas');
        c.width = 760; c.height = 560;
        const ctx = c.getContext('2d');
        window.SafeCanvasExport.drawFramedCard(ctx, c.width, c.height, {
            bg: '#FCFAF7', borderColor: '#4E6E44', borderWidth: 4, inset: 20,
            doughTheme: 'garden'
        });
        ctx.fillStyle = '#524B48'; ctx.font = 'bold 26px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('平安空間 · 微光生態瓶證明卡', 'SAFE SPACE · TINY BLOOMS PROOF'), 50, 74, 540);
        ctx.fillStyle = '#66605C'; ctx.font = '16px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L(`紀錄日期：${todayKey()}   累積綻放：${state.plants.length} 株   已收錄圖鑑：${getDiscoveredSet().size}/120`, `Date: ${todayKey()}   Blooms: ${state.plants.length}   Codex: ${getDiscoveredSet().size}/120`), 50, 110, 560);
        ctx.fillStyle = '#4E6E44'; ctx.font = 'bold 19px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('近期溫柔足跡：', 'Recent Gentle Footprints:'), 50, 158);
        const list = (todayItems.length ? todayItems : state.plants).slice(-6).reverse();
        ctx.fillStyle = '#524B48'; ctx.font = '17px "Zen Maru Gothic", sans-serif';
        if (!list.length) ctx.fillText(L('今天我來到平安空間，靜靜照顧了自己的心。', 'Today I visited Safe Space to gently care for myself.'), 60, 202);
        else {
            let cy = 202;
            list.forEach((p) => {
                if (cy > 445) return;
                const sp = PLANT_SPECIES[p.speciesIdx % PLANT_SPECIES.length];
                const wrapped = window.SafeCanvasExport.wrapLines(ctx, `• [${L(sp.name, sp.nameEn)}] ${p.task}`, 640);
                wrapped.slice(0, 2).forEach((ln) => {
                    if (cy <= 450) { ctx.fillText(ln, 60, cy); cy += 28; }
                });
                cy += 8;
            });
        }
        // Safe Print Zone: start x=108 cleanly right of the bottom-left Dough badge!
        ctx.fillStyle = '#66605C'; ctx.font = '15px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('「慢慢來沒關係，每一次呼吸與微小的行動，都算數。」', '"Take it slow—every breath and tiny action genuinely counts."'), 108, 514, 600);
        window.SafeCanvasExport.savePNG(c, `safe-space-terrarium-${todayKey()}.png`, { title: L('微光生態瓶證明卡', 'Tiny Blooms Proof Card') });
    };

    const initWeatherParticles = (w, h) => {
        weatherParticles = Array.from({ length: 34 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 2.8, vx: (Math.random() - 0.5) * 0.4, vy: 0.3 + Math.random() * 0.8, phase: Math.random() * Math.PI * 2 }));
    };

    const startLivingLoop = () => {
        const canvas = container.querySelector('#tk-weather-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let lastT = performance.now();
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.max(1, Math.floor(rect.width * dpr));
            canvas.height = Math.max(1, Math.floor(rect.height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!weatherParticles.length) initWeatherParticles(rect.width || 360, rect.height || 200);
        };
        resize();

        const frame = (now) => {
            if (tasksDestroyed || document.hidden) { weatherRaf = null; return; }
            const dt = Math.min(0.05, (now - lastT) / 1000);
            lastT = now;
            const w = canvas.clientWidth || 360, h = canvas.clientHeight || 200;
            if (Math.abs(canvas.width - Math.floor(w * Math.min(window.devicePixelRatio || 1, 2))) > 4) resize();
            ctx.clearRect(0, 0, w, h);

            if (state.climate === 'sun') {
                const grad = ctx.createLinearGradient(w * 0.15, 0, w * 0.65, h);
                grad.addColorStop(0, 'rgba(255, 232, 168, 0.34)'); grad.addColorStop(1, 'rgba(255, 232, 168, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath(); ctx.moveTo(w * 0.1, 0); ctx.lineTo(w * 0.44, 0); ctx.lineTo(w * 0.72, h); ctx.lineTo(w * 0.26, h); ctx.closePath(); ctx.fill();
            } else if (state.climate === 'night') {
                ctx.fillStyle = 'rgba(248, 230, 168, 0.82)'; ctx.beginPath(); ctx.arc(w * 0.22, 34, 11, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#2A2D3D'; ctx.beginPath(); ctx.arc(w * 0.22 + 5, 31, 9.5, 0, Math.PI * 2); ctx.fill();
            }

            const dtScale = Math.min(2, Math.max(0.4, dt * 60));
            weatherParticles.forEach(p => {
                p.phase += dt * 1.8;
                if (state.climate === 'rain') {
                    p.y += (3.8 + p.vy * 3.5) * dtScale; p.x -= 0.55 * dtScale;
                    if (p.y > h) { p.y = -8; p.x = Math.random() * (w + 40); }
                    ctx.strokeStyle = 'rgba(130, 172, 198, 0.48)'; ctx.lineWidth = 1.3;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2.5, p.y + 10); ctx.stroke();
                } else if (state.climate === 'night') {
                    p.x += Math.sin(p.phase) * 0.35 * dtScale; p.y += Math.cos(p.phase * 0.8) * 0.25 * dtScale;
                    const glow = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(p.phase * 1.6));
                    ctx.fillStyle = `rgba(248, 226, 152, ${glow * 0.85})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill();
                } else if (state.climate === 'sun') {
                    p.x += Math.sin(p.phase) * 0.25 * dtScale; p.y -= 0.22 * dtScale; if (p.y < 0) p.y = h;
                    ctx.fillStyle = `rgba(244, 206, 128, ${0.35 + 0.35 * Math.sin(p.phase)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2); ctx.fill();
                } else {
                    p.x += (0.28 + Math.sin(p.phase) * 0.18) * dtScale; if (p.x > w + 10) p.x = -10;
                    ctx.fillStyle = `rgba(255, 255, 255, ${0.26 + 0.24 * Math.sin(p.phase)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.4, 0, Math.PI * 2); ctx.fill();
                }
            });

            for (let i = waterDroplets.length - 1; i >= 0; i--) {
                const d = waterDroplets[i]; d.x += d.vx * dtScale; d.y += d.vy * dtScale; d.vy += 0.12 * dtScale; d.life -= dt * 1.1;
                if (d.life <= 0 || d.y > h * 0.78) {
                    if (d.y > h * 0.76 && splashRings.length < 24) splashRings.push({ x: d.x, y: h * 0.78, r: 2, life: 1 });
                    waterDroplets.splice(i, 1); continue;
                }
                ctx.fillStyle = `rgba(128, 184, 212, ${Math.min(1, d.life * 1.3)})`; ctx.beginPath(); ctx.ellipse(d.x, d.y, 2.2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
            }
            for (let i = splashRings.length - 1; i >= 0; i--) {
                const sr = splashRings[i]; sr.r += 0.85 * dtScale; sr.life -= 0.045 * dtScale;
                if (sr.life <= 0) { splashRings.splice(i, 1); continue; }
                ctx.strokeStyle = `rgba(155, 210, 232, ${sr.life * 0.75})`; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.ellipse(sr.x, sr.y, sr.r * 1.4, sr.r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
            }

            if (state.spiritTargetX !== null) {
                const diff = state.spiritTargetX - state.spiritX;
                if (Math.abs(diff) < 3) state.spiritTargetX = null;
                else state.spiritX += Math.sign(diff) * 38 * dt;
            } else {
                state.spiritX += state.spiritDir * 11 * dt;
                if (state.spiritX > 208) state.spiritDir = -1;
                if (state.spiritX < 132) state.spiritDir = 1;
            }
            if (state.spiritHop > 0) state.spiritHop = Math.max(0, state.spiritHop - dt * 2.2);
            const bob = Math.sin(now * 0.005) * 2.2 - Math.sin(state.spiritHop * Math.PI) * 15;
            container.querySelectorAll('.tk-spirit-walker').forEach(sw => {
                sw.setAttribute('transform', `translate(${state.spiritX.toFixed(1)} ${(154 + bob).toFixed(1)})`);
            });
            if (!window.SafeFX?.prefersReducedMotion?.()) weatherRaf = requestAnimationFrame(frame);
            else weatherRaf = null;
        };
        redrawWeatherOnce = () => {
            if (tasksDestroyed || document.hidden) return;
            if (!weatherRaf) weatherRaf = requestAnimationFrame(frame);
        };
        if (!document.hidden) weatherRaf = requestAnimationFrame(frame);
    };

    const applyZoomTransform = () => {
        const zStage = container.querySelector('#tk-zoom-stage');
        const zVal = container.querySelector('#tk-zoom-val');
        const zRng = container.querySelector('#tk-zoom-range');
        if (zStage) zStage.style.transform = `translate(${state.zoomX}px, ${state.zoomY}px) scale(${state.zoomScale})`;
        if (zVal) zVal.textContent = `${state.zoomScale.toFixed(1)}x`;
        if (zRng) zRng.value = state.zoomScale;
    };

    const doWaterAll = (fromZoom = false) => {
        window.resumeAudioContext?.();
        triggerWaterShower();
        const growable = state.plants.filter(p => (p.stage || 1) < 3);
        let msg = '';
        if (growable.length) {
            const targets = growable.slice(-3);
            targets.forEach(p => { p.stage = Math.min(3, (p.stage || 1) + 1); });
            SafeStorage.setJSON(PLANTS_KEY, state.plants);
            renderTerrarium();
            msg = L(`滋養了 ${targets.length} 株小植物，它們又長高了一點！`, `Watered ${targets.length} sprouts—they grew taller!`);
        } else if (state.plants.length) {
            msg = L('瓶裡的每株植物都閃閃發亮、喝飽水囉', 'Every bloom inside your jar is glowing and hydrated!');
        } else {
            msg = L('先把下方任何一件小事種進瓶裡吧', 'Hold any tiny step below to plant your first sprout!');
        }
        showSpiritBubble(msg);
        if (fromZoom) {
            const zSvg = container.querySelector('#tk-zoom-svg');
            const zTip = container.querySelector('#tk-zoom-tip');
            if (zSvg) window.SafeFX?.burst(zSvg, { count: 16, shape: ['leaf', 'star'], colors: ['#7A9F6E', '#80B8D4', '#F4DC9A'], speed: 3.6 });
            if (zTip) {
                zTip.innerHTML = `<div class="tk-tip-row"><strong>${ico('droplet', 12)} ${escapeHTML(msg)}</strong></div>`;
                zTip.classList.add('show');
                clearTimeout(tipTimer);
                tipTimer = setTimeout(() => zTip.classList.remove('show'), 2800);
            }
        }
    };

    const bindEvents = () => {
        container.querySelectorAll('.tk-bat-btn').forEach(btn => {
            btn.onclick = () => {
                state.energy = parseInt(btn.dataset.lv, 10);
                container.querySelectorAll('.tk-bat-btn').forEach(b => b.classList.toggle('active', b === btn));
                playHarpStep(2); pickThreeTasks(); renderSeedCards();
                const saveBtn = container.querySelector('#tk-save-add');
                if (saveBtn) saveBtn.textContent = L(`加入 ${state.energy}% 清單`, `Add to ${state.energy}%`);
            };
        });

        container.querySelectorAll('.tk-clim-btn').forEach(btn => {
            btn.onclick = () => {
                state.climate = btn.dataset.clim;
                saveMeta();
                container.querySelectorAll('.tk-clim-btn').forEach(b => b.classList.toggle('active', b === btn));
                playHarpStep(4); renderTerrarium(); redrawWeatherOnce();
                const cMap = { mist: L('清晨薄霧好輕柔', 'Soft morning mist rolling in'), sun: L('午後暖陽照進瓶子裡了', 'Warm sunbeams filling the jar'), rain: L('聽聽玻璃上的細雨聲吧', 'Gentle raindrops tapping the glass'), night: L('星夜螢火會陪著你', 'Starlight fireflies keeping you company') };
                showSpiritBubble(cMap[state.climate] || '');
            };
        });

        container.querySelector('#tk-jar-svg').addEventListener('click', (e) => {
            if (e.target.closest('.tk-plant-g')) return;
            const r = e.currentTarget.getBoundingClientRect();
            state.spiritTargetX = Math.max(106, Math.min(234, ((e.clientX - r.left) / r.width) * 340));
            state.spiritHop = 1; playHarpStep(4);
            window.SafeFX?.burst({ x: e.clientX, y: e.clientY }, { count: 8, shape: ['star', 'leaf'], colors: ['#9BC58B', '#F4DC9A'], speed: 2.8 });
            showSpiritBubble(SPIRIT_LINES[Math.floor(Math.random() * SPIRIT_LINES.length)]);
        });

        container.querySelector('#tk-water-btn').onclick = () => doWaterAll(false);
        container.querySelector('#tk-zoom-water').onclick = () => doWaterAll(true);
        container.querySelector('#tk-shuffle').onclick = () => { playHarpStep(3); pickThreeTasks(); renderSeedCards(); };

        // Fullscreen Magnified Terrarium Inspector
        const zoomModal = container.querySelector('#tk-zoom-modal');
        const zoomVp = container.querySelector('#tk-zoom-viewport');
        container.querySelector('#tk-open-zoom').onclick = () => {
            state.zoomScale = 1.35; state.zoomX = 0; state.zoomY = 0;
            renderTerrarium(); applyZoomTransform();
            zoomModal.classList.add('open');
            playHarpStep(5);
        };
        container.querySelector('#tk-close-zoom').onclick = () => zoomModal.classList.remove('open');
        container.querySelector('#tk-zoom-range').oninput = (e) => { state.zoomScale = parseFloat(e.target.value); applyZoomTransform(); };
        container.querySelector('#tk-zoom-reset').onclick = () => { state.zoomScale = 1.15; state.zoomX = 0; state.zoomY = 0; applyZoomTransform(); };

        let panning = false, px = 0, py = 0, downX = 0, downY = 0, panMoved = false;
        zoomVp.addEventListener('pointerdown', (e) => {
            if (e.target.closest('.tk-plant-tip')) return;
            panning = true; panMoved = false; downX = e.clientX; downY = e.clientY;
            px = e.clientX - state.zoomX; py = e.clientY - state.zoomY;
            if (!e.target.closest('.tk-plant-g')) zoomVp.setPointerCapture?.(e.pointerId);
        });
        zoomVp.addEventListener('pointermove', (e) => {
            if (!panning) return;
            if (!panMoved && Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
                panMoved = true;
                zoomVp.setPointerCapture?.(e.pointerId);
            }
            if (!panMoved) return;
            state.zoomX = Math.max(-180, Math.min(180, e.clientX - px));
            state.zoomY = Math.max(-140, Math.min(140, e.clientY - py));
            applyZoomTransform();
        });
        const endPan = (e) => {
            if (panMoved) zoomPanSuppressedClick = true;
            panning = false; panMoved = false;
            window.SafeUI?.safeReleasePointer(zoomVp, e && e.pointerId);
        };
        zoomVp.addEventListener('pointerup', endPan); zoomVp.addEventListener('pointercancel', endPan);

        const openModal = (id) => container.querySelector(`#${id}`)?.classList.add('open');
        const closeAllModals = () => container.querySelectorAll('.tk-modal.open').forEach(m => m.classList.remove('open'));
        container.querySelectorAll('[data-close]').forEach(btn => { btn.onclick = () => container.querySelector(`#${btn.dataset.close}`)?.classList.remove('open'); });
        container.querySelectorAll('.tk-modal').forEach(m => { m.addEventListener('click', (ev) => { if (ev.target === m) m.classList.remove('open'); }); });

        const input = container.querySelector('#tk-custom-input');
        const splitBox = container.querySelector('#tk-splitter-box');
        const splitList = container.querySelector('#tk-split-list');

        container.querySelector('#tk-open-add').onclick = () => { openModal('tk-add-modal'); input.value = ''; splitBox.style.display = 'none'; input.focus(); };
        container.querySelector('#tk-split-btn').onclick = () => {
            const raw = input.value.trim();
            if (!raw) { input.focus(); return; }
            const microSteps = [
                L(`只靠近「${raw}」相關的東西看它 10 秒鐘`, `Simply look at what is needed for "${raw}" for 10 seconds`),
                L(`為「${raw}」做完最小的一小動作（30 秒就停）`, `Do the tiniest 30-second first move for "${raw}", then stop`),
                L('做完第一步後立刻喝一口水，肯定自己已經開始', 'Sip water right after step 1 and celebrate starting')
            ];
            splitBox.style.display = 'flex';
            splitList.innerHTML = microSteps.map((s, i) => `<div class="tk-split-item"><span>${i + 1}. ${escapeHTML(s)}</span><button class="tk-mini-btn accent" data-add-step="${i}">${L('加入', 'Add')}</button></div>`).join('');
            splitList.querySelectorAll('[data-add-step]').forEach(b => {
                b.onclick = () => {
                    addCustomSeed(microSteps[Number(b.dataset.addStep)], L(`從「${raw}」拆解的 30 秒第一步`, `30s micro-step from "${raw}"`));
                    b.textContent = L('已加入', 'Added'); b.disabled = true;
                };
            });
            playHarpStep(5);
        };

        const addCustomSeed = (title, sub) => {
            if (!state.customTasks[state.energy]) state.customTasks[state.energy] = [];
            const item = { title, sub };
            state.customTasks[state.energy].unshift(item);
            SafeStorage.setJSON(CUSTOM_KEY, state.customTasks);
            state.visibleTasks[0] = item;
            renderSeedCards();
        };

        const commitCustomInput = () => {
            const val = input.value.trim();
            if (!val) return;
            addCustomSeed(val, L('我自己種下的溫柔小目標', 'My own gentle tiny goal'));
            closeAllModals(); playHarpStep(6);
        };
        container.querySelector('#tk-save-add').onclick = commitCustomInput;
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commitCustomInput(); } });

        const onTasksVis = () => { if (!document.hidden) redrawWeatherOnce(); };
        document.addEventListener('visibilitychange', onTasksVis);

        container.querySelectorAll('[data-cf]').forEach(btn => {
            btn.onclick = () => {
                state.codexFilter = btn.dataset.cf;
                container.querySelectorAll('[data-cf]').forEach(b => b.classList.toggle('accent', b === btn));
                renderCodexModal();
            };
        });

        container.querySelector('#tk-open-codex').onclick = () => { renderCodexModal(); openModal('tk-codex-modal'); playHarpStep(4); };
        container.querySelector('#tk-open-decor').onclick = () => { renderDecorModal(); openModal('tk-decor-modal'); playHarpStep(5); };
        container.querySelector('#tk-open-proof').onclick = () => { renderProofModal(); openModal('tk-proof-modal'); playHarpStep(6); };

        window.currentFeatureBack = () => {
            if (zoomModal.classList.contains('open')) { zoomModal.classList.remove('open'); return true; }
            const anyOpen = container.querySelector('.tk-modal.open');
            if (anyOpen) { anyOpen.classList.remove('open'); return true; }
            return false;
        };
        window.currentFeatureCleanup = () => {
            tasksDestroyed = true;
            document.removeEventListener('visibilitychange', onTasksVis);
            if (holdRaf) cancelAnimationFrame(holdRaf);
            if (weatherRaf) cancelAnimationFrame(weatherRaf);
            clearTimeout(tipTimer); clearTimeout(bubbleTimer);
        };
    };

    pickThreeTasks();
    buildHTML();
    renderTerrarium();
    renderSeedCards();
    startLivingLoop();
    bindEvents();
};
