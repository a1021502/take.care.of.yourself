/*
 * Safe Space - Shared 20x Hand-Drawn SVG Icon & Miniature Diorama System
 * - Unified UI vector icons (zero color emoji across the entire app, including droplet/clock/message/bell)
 * - 20x painterly multi-layer Mood Weather Dough SVGs (unique gradient IDs, glossy highlights, ambient weather props)
 * - 20x painterly multi-layer Home Feature Diorama SVGs (strictly preserving Matcha/Ivory/Honey/Terracotta warmth)
 */

let _safeSvgUid = 0;
const _nextSvgId = (prefix = 'si') => `${prefix}${++_safeSvgUid}`;

const SafeIcons = (() => {
    const paths = {
        pencil: `<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.5 5.5l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        moon: `<path d="M19.5 14.2A7.5 7.5 0 0 1 9.8 4.5a7.6 7.6 0 1 0 9.7 9.7Z" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.8" cy="6.5" r="1.1" fill="#D4A373"/>`,
        music: `<path d="M9 17.5V6.8l10-2.3v10.7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.5" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9"/><circle cx="16.5" cy="15.2" r="2.5" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9"/>`,
        volume: `<path d="M11 5.5L6.5 9.2H3.5v5.6h3L11 18.5Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M14.8 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.2 7.2 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
        globe: `<circle cx="12" cy="12" r="8.5" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 9.5h16M4 14.5h16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
        trash: `<path d="M4.5 7h15M9.5 4h5M7 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5L17 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 10.5v6M14 10.5v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
        search: `<circle cx="10.8" cy="10.8" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.8 15.8L20.5 20.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
        heart: `<path d="M12 20.2s-7.2-4.6-8.7-8.7C2.1 8.1 4.4 5 7.5 5c1.8 0 3.4 1 4.5 2.6C13.1 6 14.7 5 16.5 5c3.1 0 5.4 3.1 4.2 6.5-1.5 4.1-8.7 8.7-8.7 8.7Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        heartFilled: `<path d="M12 20.2s-7.2-4.6-8.7-8.7C2.1 8.1 4.4 5 7.5 5c1.8 0 3.4 1 4.5 2.6C13.1 6 14.7 5 16.5 5c3.1 0 5.4 3.1 4.2 6.5-1.5 4.1-8.7 8.7-8.7 8.7Z" fill="#D67D68" stroke="#D67D68" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
        leaf: `<path d="M19.5 4.5C12.5 4.8 6.5 8.5 5.2 16.5c6.5 1.2 12.2-1.8 14.3-12Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M5.2 16.5c2.8-3.2 6.8-6.4 11.2-9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
        sparkles: `<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" fill="#D4A373" stroke="none"/>`,
        book: `<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16.5H7a2.5 2.5 0 0 0-2.5 2.5V5.5Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4.5 18.5A2.5 2.5 0 0 1 7 16h12.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 7.8h6.5M9 11.2h4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        arrowLeft: `<path d="M18 12H6M11.5 6.5L6 12l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        arrowRight: `<path d="M6 12h12M12.5 6.5L18 12l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        close: `<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
        star: `<path d="M12 3.4l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.4 6.9 19.1l1-5.7-4.1-4 5.7-.8Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`,
        starFilled: `<path d="M12 3.4l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.4 6.9 19.1l1-5.7-4.1-4 5.7-.8Z" fill="#D4A373" stroke="#D4A373" stroke-width="1.6" stroke-linejoin="round"/>`,
        check: `<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`,
        copy: `<rect x="8.5" y="8.5" width="11" height="11" rx="2.2" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.8"/><path d="M6 15.5H5.2A1.7 1.7 0 0 1 3.5 13.8V5.2A1.7 1.7 0 0 1 5.2 3.5h8.6a1.7 1.7 0 0 1 1.7 1.7V6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        download: `<path d="M12 4.5v10.5M7.8 11.2L12 15.4l4.2-4.2M4.5 19h15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        refresh: `<path d="M19.5 11.5A7.5 7.5 0 1 0 17.8 17M19.5 5.5v6h-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        plus: `<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
        phone: `<path d="M6.8 3.8h3.1l1.4 3.8-2 1.6a11.5 11.5 0 0 0 5.5 5.5l1.6-2 3.8 1.4v3.1a1.8 1.8 0 0 1-1.9 1.8C10.1 18.6 5.4 13.9 5 5.7a1.8 1.8 0 0 1 1.8-1.9Z" fill="var(--ico-tint-blush)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
        lock: `<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 10.5V7.8a3.5 3.5 0 1 1 7 0v2.7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="15.2" r="1.2" fill="currentColor"/>`,
        unlock: `<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.7-1.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
        flame: `<path d="M12.2 3.2c.8 3.2-2.2 4.8-2.2 7.4 0 1.4 1 2.4 2.2 2.4 1.6 0 2.6-1.5 2.5-3.4 2.3 1.4 3.6 3.7 3.6 6a6.3 6.3 0 1 1-12.6 0c0-3.5 2.4-6.3 6.5-12.4Z" fill="var(--ico-tint-blush)" stroke="#D67D68" stroke-width="1.8" stroke-linejoin="round"/>`,
        hash: `<path d="M9.5 4.5L7.5 19.5M16.5 4.5l-2 15M4.5 9.5h15M3.8 14.5h15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
        lotus: `<path d="M12 5.5c2.2 3 3 6 0 10.2-3-4.2-2.2-7.2 0-10.2Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 15.7C7.5 14.8 5.2 12 4.5 8.8c3 .3 5.5 1.8 7.5 4.4M12 15.7c4.5-.9 6.8-3.7 7.5-6.9-3 .3-5.5 1.8-7.5 4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 18.5h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        brain: `<path d="M9.5 5.2a3.3 3.3 0 0 0-5 2.8c0 .9.4 1.7 1 2.3a3.2 3.2 0 0 0 .2 5.3 3.2 3.2 0 0 0 5.8 1.2V5.8a2.5 2.5 0 0 0-2-.6Zm5 0a3.3 3.3 0 0 1 5 2.8c0 .9-.4 1.7-1 2.3a3.2 3.2 0 0 1-.2 5.3 3.2 3.2 0 0 1-5.8 1.2V5.8a2.5 2.5 0 0 1 2-.6Z" fill="var(--ico-tint-lavender)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
        crown: `<path d="M4 17.5L5.8 8l4.2 3.8L12 6.5l2 5.3L18.2 8 20 17.5Z" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
        sun: `<circle cx="12" cy="12" r="4.3" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.9"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
        briefcase: `<rect x="3.8" y="7.5" width="16.4" height="12" rx="2.5" fill="var(--ico-tint-paper)" stroke="currentColor" stroke-width="1.8"/><path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3.8 12.2h16.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        scale: `<path d="M12 4.5v15M7.5 19.5h9M5.2 8.2h13.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M5.2 8.2l-2.2 5a2.6 2.6 0 0 0 4.4 0l-2.2-5Zm13.6 0l-2.2 5a2.6 2.6 0 0 0 4.4 0l-2.2-5Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
        sprout: `<path d="M12 19.5v-8.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 12.5c0-4-2.8-6.5-6.8-6.5.2 4.2 2.5 6.8 6.8 6.5Zm0-1.5c0-3.5 2.6-5.8 6.3-5.8-.2 3.8-2.3 6.1-6.3 5.8Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
        lightbulb: `<path d="M9 17.5h6M9.8 20h4.4M12 3.5a5.8 5.8 0 0 0-3.3 10.5c.6.5 1 1.2 1.1 2h4.4c.1-.8.5-1.5 1.1-2A5.8 5.8 0 0 0 12 3.5Z" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
        compass: `<circle cx="12" cy="12" r="8.5" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9"/><polygon points="15.2,8.8 13.4,13.4 8.8,15.2 10.6,10.6" fill="#D67D68" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
        send: `<path d="M20 4.5L3.8 10.8l6.3 2.7 2.7 6.3L20 4.5Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10.1 13.5L15 9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
        camera: `<rect x="3.5" y="7" width="17" height="12.5" rx="2.8" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.8"/><path d="M8.2 7l1.3-2.3h5L15.8 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.2" fill="var(--ico-tint-surface)" stroke="currentColor" stroke-width="1.8"/>`,
        undo: `<path d="M7.5 8.5L4 12l3.5 3.5M4.5 12h9.2a4.8 4.8 0 1 1 0 9.5H11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
        redo: `<path d="M16.5 8.5L20 12l-3.5 3.5M19.5 12h-9.2a4.8 4.8 0 1 0 0 9.5H13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
        wave: `<path d="M3 10.5c2.2-2.2 4.2-2.2 6.4 0s4.2 2.2 6.4 0 3.2-1.8 5.2 0M3 15.5c2.2-2.2 4.2-2.2 6.4 0s4.2 2.2 6.4 0 3.2-1.8 5.2 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
        rain: `<path d="M7 13.5h10.2a3.3 3.3 0 0 0 .4-6.5A5 5 0 0 0 8 5.8a3.8 3.8 0 0 0-1 7.7Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 16.5l-1 2.8M12.5 16.5l-1 2.8M16.5 16.5l-1 2.8" stroke="#6E8F9F" stroke-width="1.9" stroke-linecap="round"/>`,
        bowl: `<path d="M4.5 11.5h15a7.5 7.5 0 0 1-15 0Z" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M8.5 19.5h7M15.5 6.5l4-2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
        shield: `<path d="M12 3.5l7 3v5.5c0 4.3-2.9 7.6-7 8.8-4.1-1.2-7-4.5-7-8.8V6.5l7-3Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`,
        mail: `<rect x="3.5" y="5.5" width="17" height="13" rx="2.4" fill="var(--ico-tint-paper)" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 7l7.5 5.6L19.5 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
        paw: `<ellipse cx="12" cy="15.2" rx="4.2" ry="3.3" fill="var(--ico-tint-blush)" stroke="currentColor" stroke-width="1.7"/><circle cx="7.2" cy="10.2" r="1.7" fill="var(--ico-tint-blush)" stroke="currentColor" stroke-width="1.6"/><circle cx="10.5" cy="8.2" r="1.7" fill="var(--ico-tint-blush)" stroke="currentColor" stroke-width="1.6"/><circle cx="13.8" cy="8.2" r="1.7" fill="var(--ico-tint-blush)" stroke="currentColor" stroke-width="1.6"/><circle cx="16.8" cy="10.4" r="1.7" fill="var(--ico-tint-blush)" stroke="currentColor" stroke-width="1.6"/>`,
        droplet: `<path d="M12 3.4C12 3.4 6.2 10.2 6.2 14.3a5.8 5.8 0 0 0 11.6 0C17.8 10.2 12 3.4 12 3.4Z" fill="var(--ico-tint-sky)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.6 14.8a2.6 2.6 0 0 0 2.4 2.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>`,
        clock: `<circle cx="12" cy="12" r="8.5" fill="var(--ico-tint-paper)" stroke="currentColor" stroke-width="1.9"/><path d="M12 7.2V12l3.4 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        message: `<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-5.8L7 19.5V16H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" fill="var(--ico-tint-sage)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 9.2h7M8.5 12.2h4.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        bell: `<path d="M18 15.8H6c1.2-1.2 1.8-2.8 1.8-5.3a4.2 4.2 0 1 1 8.4 0c0 2.5.6 4.1 1.8 5.3Z" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10.2 18.2a2 2 0 0 0 3.6 0M12 3.6v2.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        calendar: `<rect x="3.8" y="5.5" width="16.4" height="14.5" rx="2.5" fill="var(--ico-tint-paper)" stroke="currentColor" stroke-width="1.8"/><path d="M3.8 10h16.4M8.5 3.6v3.4M15.5 3.6v3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9.2" cy="14" r="1.2" fill="#7A9F6E"/><circle cx="14.8" cy="14" r="1.2" fill="#D4A373"/>`,
        gift: `<rect x="4.5" y="10" width="15" height="9.5" rx="2" fill="var(--ico-tint-blush)" stroke="currentColor" stroke-width="1.8"/><rect x="3.5" y="7" width="17" height="3.2" rx="1" fill="var(--ico-tint-warm)" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v12.5M12 7c-1.8-2.6-5-2.4-4.6-.4.3 1.3 2.5 1 4.6.4Zm0 0c1.8-2.6 5-2.4 4.6-.4-.3 1.3-2.5 1-4.6.4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
    };

    function svg(name, size = 18, cls = '') {
        const body = paths[name] || paths.sparkles;
        const extraClass = cls ? ` ${cls}` : '';
        return `<svg class="safe-ico${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:middle;flex-shrink:0;">${body}</svg>`;
    }

    return Object.freeze({ svg, paths });
})();

window.SafeIcons = SafeIcons;

// Shared Canon Dough Spirit body helper (10-o'clock sunlit sheen + moonlit dark-mode harmony)
function _makeDoughLayer(uid, tintTop = 'var(--dough-hi, #FFFDF9)', tintMid = 'var(--dough-mid, #F9F2E7)', tintBot = 'var(--dough-shade, #E8DDD0)', stroke = 'var(--dough-stroke, #5C5552)', dash = '') {
    return `
        <defs>
            <radialGradient id="${uid}dg" cx="34%" cy="28%" r="72%">
                <stop offset="0%" style="stop-color:${tintTop}"/>
                <stop offset="66%" style="stop-color:${tintMid}"/>
                <stop offset="100%" style="stop-color:${tintBot}"/>
            </radialGradient>
        </defs>
        <ellipse cx="50" cy="95" rx="33" ry="4.5" fill="var(--dough-shadow, rgba(74,58,44,0.13))"/>
        <path d="M50 16C29 16 11 31 11 61C11 85 26 94 50 94C74 94 89 85 89 61C89 31 71 16 50 16Z" fill="url(#${uid}dg)" stroke="${stroke}" stroke-width="2.5" ${dash}/>
        <path d="M26 35 Q36 24 51 23" stroke="#FFFFFF" stroke-width="3.0" stroke-linecap="round" opacity="0.72"/>
    `;
}
const _CHEEKS = `<ellipse cx="26" cy="63" rx="5.4" ry="3.2" fill="var(--dough-blush, #F5BDB2)" opacity="0.82"/><ellipse cx="74" cy="63" rx="5.4" ry="3.2" fill="var(--dough-blush, #F5BDB2)" opacity="0.82"/>`;

// 20x Painterly Mood Weather Dough Icons (unified 10-o'clock catchlights & moonlit dark harmony)
function getMoodIcon(moodId) {
    const u = _nextSvgId('md');
    let content = '';
    switch (moodId) {
        case 'anxious':
            content = `
                <circle cx="50" cy="54" r="44" fill="#DCECF5" style="opacity:var(--ico-halo-opacity, 0.55)"/>
                <path d="M12 36 Q24 24 38 30 M68 24 Q82 18 90 30" stroke="#9BBCD1" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
                ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDF9)', 'var(--dough-mid, #F7FBFE)', 'var(--dough-shade, #DFEBF3)', '#5A6D78')}
                ${_CHEEKS}
                <g style="animation: sway 0.35s ease-in-out infinite; transform-box: fill-box; transform-origin: center;">
                    <circle cx="36" cy="55" r="4.2" fill="#5C5552"/><circle cx="34.6" cy="53.5" r="1.4" fill="#FFF"/>
                    <circle cx="64" cy="55" r="4.2" fill="#5C5552"/><circle cx="62.6" cy="53.5" r="1.4" fill="#FFF"/>
                    <path d="M43 68 Q46.5 65 50 68 Q53.5 71 57 68" stroke="#5C5552" stroke-width="2.1" stroke-linecap="round"/>
                </g>
                <path d="M22 25 C22 25 16 34 16 38 A6 6 0 0 0 28 38 C28 34 22 25 22 25 Z" fill="#A5CEE8" stroke="#5A7E96" stroke-width="1.5" style="animation: tearDrop 1.4s ease-in-out infinite"/>
                <path d="M80 18 C80 18 76 24 76 27 A4 4 0 0 0 84 27 C84 24 80 18 80 18 Z" fill="#C2E0F2" stroke="#5A7E96" stroke-width="1.2" style="animation: tearDrop 1.7s ease-in-out 0.4s infinite"/>
            `;
            break;
        case 'low':
            content = `
                <circle cx="50" cy="58" r="42" fill="#E3EAF0" style="opacity:var(--ico-halo-opacity, 0.55)"/>
                <!-- Gentle Rain Cloud Above -->
                <path d="M28 24 H70 A8 8 0 0 0 70 10 A12 12 0 0 0 47 7 A9 9 0 0 0 28 24 Z" fill="#D4DEE8" stroke="#7A8A96" stroke-width="1.6"/>
                <path d="M36 28 L34 34 M50 28 L48 34 M64 28 L62 34" stroke="#8CA6BA" stroke-width="1.8" stroke-linecap="round" style="animation: tearDrop 1.6s infinite"/>
                <ellipse cx="50" cy="94" rx="38" ry="5" fill="#C9D8E4" opacity="0.45"/>
                <defs><radialGradient id="${u}low" cx="35%" cy="32%" r="70%"><stop offset="0%" style="stop-color:var(--dough-hi, #FFFDF9)"/><stop offset="68%" style="stop-color:var(--dough-mid, #F5F2EE)"/><stop offset="100%" style="stop-color:var(--dough-shade, #E3DED8)"/></radialGradient></defs>
                <path d="M50 38C28 38 11 49 11 72C11 90 26 95 50 95C74 95 89 90 89 72C89 49 72 38 50 38Z" fill="url(#${u}low)" stroke="#6B6866" stroke-width="2.5"/>
                <path d="M27 50 Q38 43 52 43" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>
                <ellipse cx="26" cy="72" rx="5.2" ry="3.1" fill="#E5C7D4" opacity="0.76"/>
                <ellipse cx="74" cy="72" rx="5.2" ry="3.1" fill="#E5C7D4" opacity="0.76"/>
                <path d="M31 64 Q36 68 41 64 M59 64 Q64 68 69 64" stroke="#5C5552" stroke-width="2.3" stroke-linecap="round"/>
                <path d="M45 77 Q50 73 55 77" stroke="#5C5552" stroke-width="2" stroke-linecap="round"/>
                <!-- Tiny Drooping Cozy Sprout -->
                <path d="M50 38 Q52 31 58 32" stroke="#7A9F6E" stroke-width="2" stroke-linecap="round"/>
                <ellipse cx="60" cy="33" rx="4.5" ry="2.4" transform="rotate(24 60 33)" fill="#A9C99E" stroke="#58754F" stroke-width="1.2"/>
            `;
            break;
        case 'angry':
            content = `
                <circle cx="50" cy="55" r="44" fill="#FBE5DC" style="opacity:var(--ico-halo-opacity, 0.6)"/>
                ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDFB)', 'var(--dough-mid, #FFF0EB)', 'var(--dough-shade, #F0D2C6)', '#8F4D3F')}
                <ellipse cx="26" cy="64" rx="6" ry="3.5" fill="#EB9785" opacity="0.88"/>
                <ellipse cx="74" cy="64" rx="6" ry="3.5" fill="#EB9785" opacity="0.88"/>
                <path d="M29 48 L42 54 M71 48 L58 54" stroke="#7A3E32" stroke-width="2.7" stroke-linecap="round"/>
                <circle cx="36" cy="59" r="3.8" fill="#5C3B34"/><circle cx="34.8" cy="57.8" r="1.2" fill="#FFF"/>
                <circle cx="64" cy="59" r="3.8" fill="#5C3B34"/><circle cx="62.8" cy="57.8" r="1.2" fill="#FFF"/>
                <path d="M43 74 Q50 68 57 74" stroke="#7A3E32" stroke-width="2.4" stroke-linecap="round"/>
                <!-- Warm Teakettle Steam Puffs -->
                <g style="animation: floatItem 0.9s ease-in-out infinite">
                    <path d="M35 17 Q32 10 38 7 Q43 10 40 16 Z" fill="#F29E8B" stroke="#B55643" stroke-width="1.4"/>
                    <path d="M62 15 Q60 7 67 6 Q72 10 68 16 Z" fill="#F6C0A8" stroke="#B55643" stroke-width="1.4"/>
                    <path d="M81 26 L86 22 M82 32 L89 31 M78 21 L81 15" stroke="#D67D68" stroke-width="2" stroke-linecap="round"/>
                </g>
            `;
            break;
        case 'numb':
            content = `
                <circle cx="50" cy="54" r="44" fill="#ECEAE6" style="opacity:var(--ico-halo-opacity, 0.62)"/>
                <circle cx="50" cy="55" r="40" stroke="#B8B1A9" stroke-width="1.4" stroke-dasharray="4 5" opacity="0.7"/>
                ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDF9)', 'var(--dough-mid, #F5F2EE)', 'var(--dough-shade, #E2DDD7)', '#7D7670', 'stroke-dasharray="5 3.5"')}
                <ellipse cx="27" cy="63" rx="4.8" ry="2.9" fill="#E5C7D4" opacity="0.65"/>
                <ellipse cx="73" cy="63" rx="4.8" ry="2.9" fill="#E5C7D4" opacity="0.65"/>
                <circle cx="36" cy="55" r="4.5" stroke="#6E6762" stroke-width="2.1" fill="var(--dough-hi, #FFFDF9)"/>
                <circle cx="64" cy="55" r="4.5" stroke="#6E6762" stroke-width="2.1" fill="var(--dough-hi, #FFFDF9)"/>
                <circle cx="36" cy="55" r="1.4" fill="#6E6762"/><circle cx="64" cy="55" r="1.4" fill="#6E6762"/>
                <line x1="44" y1="69" x2="56" y2="69" stroke="#6E6762" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M66 20 Q74 14 82 20 Q88 20 88 26 Q88 31 82 31 H66 Q61 31 61 26 Q61 21 66 20 Z" fill="var(--dough-hi, #FFFDF9)" stroke="#A69F98" stroke-width="1.5" style="animation: floatItem 2.8s ease-in-out infinite"/>
            `;
            break;
        case 'confused':
            content = `
                <circle cx="50" cy="54" r="44" fill="#F2EAF6" style="opacity:var(--ico-halo-opacity, 0.58)"/>
                ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDF9)', 'var(--dough-mid, #FAF5FC)', 'var(--dough-shade, #EAE0F0)', '#6E5B78')}
                ${_CHEEKS}
                <g style="animation: spinEye 3.6s linear infinite; transform-box: fill-box; transform-origin: center;">
                    <path d="M36 55 m-4.5 0 a 4.5 4.5 0 1 0 9 0 a 3 3 0 1 0 -6 0" stroke="#6E5B78" stroke-width="1.8" stroke-linecap="round" fill="none"/>
                </g>
                <g style="animation: spinEye 3.6s linear infinite reverse; transform-box: fill-box; transform-origin: center;">
                    <path d="M64 55 m-4.5 0 a 4.5 4.5 0 1 0 9 0 a 3 3 0 1 0 -6 0" stroke="#6E5B78" stroke-width="1.8" stroke-linecap="round" fill="none"/>
                </g>
                <path d="M46 69 Q50 66 54 69" stroke="#6E5B78" stroke-width="2.1" stroke-linecap="round"/>
                <path d="M19 25 a4.5 4.5 0 1 1 5.5 4.3c-1 .4-1.5 1-1.5 2v.6" stroke="#9B6E9F" stroke-width="2.3" stroke-linecap="round" style="animation: floatItem 2.2s infinite"/>
                <circle cx="23" cy="36" r="1.4" fill="#9B6E9F"/>
                <path d="M78 16 l2 4 4.2.6-3 2.8.8 4.2-4-2-4 2 .8-4.2-3-2.8 4.2-.6Z" fill="#F4DC9A" stroke="#A87643" stroke-width="1.1"/>
            `;
            break;
        case 'panic':
            content = `
                <circle cx="50" cy="54" r="44" fill="#FCEAE6" style="opacity:var(--ico-halo-opacity, 0.62)"/>
                <circle cx="50" cy="54" r="39" stroke="#D67D68" stroke-width="1.5" stroke-dasharray="3 5" opacity="0.55"/>
                <g style="animation: panicWave 0.55s ease-in-out infinite; transform-box: fill-box; transform-origin: center;">
                    ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDF9)', 'var(--dough-mid, #FAF2EE)', 'var(--dough-shade, #EEDFD9)', '#7A4F47')}
                    ${_CHEEKS}
                    <circle cx="36" cy="53" r="5" fill="#5C5552"/><circle cx="34.4" cy="51.2" r="1.8" fill="#FFF"/>
                    <circle cx="64" cy="53" r="5" fill="#5C5552"/><circle cx="62.4" cy="51.2" r="1.8" fill="#FFF"/>
                    <ellipse cx="50" cy="70" rx="5.5" ry="7.2" fill="#D67D68" stroke="#5C5552" stroke-width="1.8"/>
                    <path d="M12 60 Q4 52 8 43 M88 60 Q96 52 92 43" stroke="#7A4F47" stroke-width="2.8" stroke-linecap="round"/>
                </g>
                <path d="M50 6 L53 13 L47 13 Z" fill="#D67D68"/>
            `;
            break;
        default:
            content = `${_makeDoughLayer(u)} ${_CHEEKS}`;
            break;
    }
    return `<svg viewBox="0 0 100 100" fill="none" class="mood-icon-svg">${content}</svg>`;
}

// 20x Painterly Home Feature Card Diorama SVGs (all 14 features, unified 10-o'clock catchlights & moonlit dark harmony)
function getFeatureIcon(id) {
    const u = _nextSvgId('ft');
    const eyes = `<circle cx="36" cy="54" r="4" fill="#5C5552"/><circle cx="34.6" cy="52.6" r="1.4" fill="#FFF"/><circle cx="64" cy="54" r="4" fill="#5C5552"/><circle cx="62.6" cy="52.6" r="1.4" fill="#FFF"/>`;
    const smile = `<path d="M44 66 Q50 72 56 66" stroke="#5C5552" stroke-width="2.2" stroke-linecap="round"/>`;
    let content = '';

    switch (id) {
        case 'dbt_cards':
            content = `
                <circle cx="50" cy="54" r="44" fill="#F2EAF6" opacity="0.68"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FDF9FF', '#ECE2F2', '#6E5478')}
                ${_CHEEKS} ${eyes}
                <path d="M44 65 Q50 73 56 65" stroke="#6E5478" stroke-width="2.3" stroke-linecap="round"/>
                <!-- Fan of 2 Holographic DBT Foil Cards -->
                <g style="animation: floatItem 2.6s ease-in-out infinite">
                    <rect x="62" y="28" width="23" height="33" rx="4.5" fill="#E9D9F0" stroke="#7B5C87" stroke-width="1.8" transform="rotate(6 73 44)"/>
                    <rect x="66" y="34" width="24" height="34" rx="4.5" fill="#FFFDF9" stroke="#7B5C87" stroke-width="2" transform="rotate(18 78 51)"/>
                    <circle cx="76" cy="48" r="5" fill="#F4DC9A" opacity="0.85" transform="rotate(18 78 51)"/>
                    <circle cx="81" cy="48" r="5" fill="#A9C99E" opacity="0.75" transform="rotate(18 78 51)"/>
                </g>
                <path d="M18 22 l2 4.5 4.5.7-3.2 3 .8 4.4-4.1-2.2-4.1 2.2.8-4.4-3.2-3 4.5-.7Z" fill="#F4DC9A" stroke="#A87643" stroke-width="1"/>
            `;
            break;
        case 'quotes':
            content = `
                <circle cx="50" cy="54" r="44" fill="#EBF2EA" opacity="0.72"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FCFBF7', '#EAE3D6', '#58754F')}
                ${_CHEEKS}
                <path d="M31 54 Q36 48 41 54 M59 54 Q64 48 69 54" stroke="#58754F" stroke-width="2.4" stroke-linecap="round"/>
                <path d="M45 66 Q50 71 55 66" stroke="#58754F" stroke-width="2.1" stroke-linecap="round"/>
                <!-- Miniature Brass Music Box + Floating Golden Note -->
                <rect x="62" y="62" width="28" height="22" rx="5" fill="#F5E6C8" stroke="#8C6D32" stroke-width="1.9"/>
                <rect x="67" y="67" width="14" height="10" rx="2" fill="#FFFDF9" stroke="#8C6D32" stroke-width="1.2"/>
                <line x1="90" y1="73" x2="96" y2="69" stroke="#8C6D32" stroke-width="2.2" stroke-linecap="round"/>
                <circle cx="96" cy="69" r="2.8" fill="#7A9F6E" stroke="#58754F" stroke-width="1.2"/>
                <g style="animation: floatItem 2.4s ease-in-out infinite">
                    <path d="M74 34 V19 L86 16 V30" stroke="#C9A24B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="71.5" cy="34" r="3" fill="#D4A373"/>
                    <circle cx="83.5" cy="30" r="3" fill="#7A9F6E"/>
                </g>
            `;
            break;
        case 'tarot':
            content = `
                <circle cx="50" cy="54" r="44" fill="#F7EFE0" opacity="0.72"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FFFDF6', '#EFE5D1', '#7A5F3D')}
                ${_CHEEKS}
                <path d="M30 53 Q36 57 42 53 M58 53 Q64 57 70 53" stroke="#7A5F3D" stroke-width="2.3" stroke-linecap="round"/>
                <!-- Golden Crescent Crown -->
                <path d="M54 11 A7.5 7.5 0 1 1 46 19 A5.8 5.8 0 0 0 54 11 Z" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.4"/>
                <!-- Glowing Crystal Orb on Brass Stand -->
                <circle cx="50" cy="79" r="14.5" fill="#DFEFF7" stroke="#6E8F9F" stroke-width="2"/>
                <circle cx="50" cy="79" r="10" fill="#BBDCEB" opacity="0.45"/>
                <path d="M43 73 Q47 69 52 71" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
                <path d="M40 93 H60 L56 89 H44 Z" fill="#D4A373" stroke="#7A5F3D" stroke-width="1.4" stroke-linejoin="round"/>
                <path d="M18 28 l1.8 3.6 3.8.6-2.7 2.6.6 3.8-3.5-1.8-3.5 1.8.6-3.8-2.7-2.6 3.8-.6Z" fill="#D4A373"/>
            `;
            break;
        case 'answer_book':
            content = `
                <circle cx="50" cy="54" r="44" fill="#F6EFE2" opacity="0.7"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FFFCF5', '#EDE4D5', '#5C5552')}
                ${_CHEEKS} ${eyes} ${smile}
                <!-- Scholar Gold Round Spectacles -->
                <circle cx="36" cy="54" r="8.2" stroke="#A87643" stroke-width="1.9" fill="rgba(255,253,245,0.35)"/>
                <circle cx="64" cy="54" r="8.2" stroke="#A87643" stroke-width="1.9" fill="rgba(255,253,245,0.35)"/>
                <line x1="44.2" y1="54" x2="55.8" y2="54" stroke="#A87643" stroke-width="1.8"/>
                <!-- Midnight Navy Gold-Embossed Hardcover Book -->
                <g transform="translate(65 56) rotate(10)">
                    <rect x="0" y="0" width="24" height="32" rx="4" fill="#2E364A" stroke="#C9A24B" stroke-width="2"/>
                    <rect x="3.5" y="4" width="17" height="24" rx="2" stroke="#F4DC9A" stroke-width="1.1"/>
                    <path d="M12 10 l1.8 4 4 .6-2.8 2.6.7 4-3.7-2-3.7 2 .7-4-2.8-2.6 4-.6Z" fill="#F4DC9A"/>
                </g>
            `;
            break;
        case 'questions':
            content = `
                <circle cx="50" cy="54" r="44" fill="#E6F0F4" opacity="0.72"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#F8FCFD', '#E2ECEF', '#547A8C')}
                ${_CHEEKS} ${eyes} ${smile}
                <!-- Glowing Lantern Compass -->
                <g style="animation: floatItem 2.8s ease-in-out infinite">
                    <circle cx="77" cy="30" r="12" fill="#FFF6DC" stroke="#C9A24B" stroke-width="2"/>
                    <polygon points="81,26 78.5,32.5 72,35 74.5,28.5" fill="#D67D68" stroke="#5C5552" stroke-width="1.1" stroke-linejoin="round"/>
                </g>
                <g style="animation: floatItem 2.2s ease-in-out 0.4s infinite">
                    <circle cx="21" cy="27" r="9.5" fill="#EBF2EA" stroke="#7A9F6E" stroke-width="1.7"/>
                    <path d="M19 24.5a2.3 2.3 0 1 1 3.3 2c-.7.4-1.3.9-1.3 1.7" stroke="#58754F" stroke-width="1.8" stroke-linecap="round"/>
                    <circle cx="21" cy="31" r="1.1" fill="#58754F"/>
                </g>
            `;
            break;
        case 'jokes':
            content = `
                <circle cx="50" cy="54" r="44" fill="#FCEEE8" opacity="0.72"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FFF9F5', '#F4E3D8', '#8F5344')}
                ${_CHEEKS}
                <path d="M30 50 L37 55 L30 60 M70 50 L63 55 L70 60" stroke="#5C5552" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M40 65 Q50 78 60 65 Z" fill="#D67D68" stroke="#5C5552" stroke-width="2" stroke-linejoin="round"/>
                <!-- Comedy Matcha Bowtie + Heart Sparkles -->
                <polygon points="41,80 50,84 41,88" fill="#7A9F6E" stroke="#486340" stroke-width="1.5" stroke-linejoin="round"/>
                <polygon points="59,80 50,84 59,88" fill="#7A9F6E" stroke="#486340" stroke-width="1.5" stroke-linejoin="round"/>
                <circle cx="50" cy="84" r="2.6" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.1"/>
                <path d="M77 28 s-6-3.8-7-7.2c-.8-2.6 1.2-4.6 3.4-4.6 1.5 0 2.7.9 3.6 2.1.9-1.2 2.1-2.1 3.6-2.1 2.2 0 4.2 2 3.4 4.6-1 3.4-7 7.2-7 7.2Z" fill="#D67D68" style="animation: floatItem 2s ease-in-out infinite"/>
                <path d="M18 28 l1.8 3.6 3.8.6-2.7 2.6.6 3.8-3.5-1.8-3.5 1.8.6-3.8-2.7-2.6 3.8-.6Z" fill="#F4DC9A"/>
            `;
            break;
        case 'animals':
            content = `
                <circle cx="50" cy="54" r="44" fill="#FBF1E4" opacity="0.72"/>
                <!-- Kitten Ears + Swishing Fluffy Tail -->
                <path d="M84 78 C98 74 99 52 88 53 C82 54 85 63 90 62" stroke="#8E5B3A" stroke-width="6.5" stroke-linecap="round" fill="none" style="animation: sway 2.4s ease-in-out infinite; transform-origin: 84px 78px;"/>
                <path d="M84 78 C98 74 99 52 88 53" stroke="#F6D5B0" stroke-width="3.2" stroke-linecap="round" fill="none" style="animation: sway 2.4s ease-in-out infinite; transform-origin: 84px 78px;"/>
                <path d="M23 36 L19 11 L43 24 Z M77 36 L81 11 L57 24 Z" fill="#FFF8EF" stroke="#8E5B3A" stroke-width="2.3" stroke-linejoin="round"/>
                <path d="M25 30 L23 18 L36 25 Z M75 30 L77 18 L64 25 Z" fill="#F8C8C4"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FFF9F2', '#F3E3CE', '#8E5B3A')}
                ${_CHEEKS} ${eyes}
                <path d="M44 65 Q47 69 50 65 Q53 69 56 65" stroke="#5C5552" stroke-width="2.1" stroke-linecap="round"/>
                <path d="M10 59 L22 61 M10 66 L22 66 M90 59 L78 61 M90 66 L78 66" stroke="#8E5B3A" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M22 77 Q50 86 78 77" stroke="#D67D68" stroke-width="3.4" stroke-linecap="round"/>
                <circle cx="50" cy="83" r="4.2" fill="#F4DC9A" stroke="#8C6D32" stroke-width="1.3"/>
            `;
            break;
        case 'tasks':
            content = `
                <circle cx="50" cy="54" r="44" fill="#EBF2EA" opacity="0.74"/>
                <!-- Glass Terrarium Cloche Dome -->
                <path d="M16 86 V44 A34 34 0 0 1 84 44 V86 Z" fill="rgba(235,245,232,0.42)" stroke="#7A9F6E" stroke-width="1.8"/>
                <path d="M25 34 Q32 22 44 19" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>
                <g transform="translate(50 64) scale(0.86) translate(-50 -64) translate(0 7)">
                    ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDF9)', 'var(--dough-mid, #F7FBF5)', 'var(--dough-shade, #E0ECE0)', '#58754F')}
                    ${_CHEEKS} ${eyes} ${smile}
                </g>
                <!-- Blooming Botanical Sprout & Tiny Blossom on Head -->
                <path d="M50 26 V13" stroke="#58754F" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M50 22 C41 21 37 14 39 10 C45 10 49 15 50 22 Z" fill="#9BC58B" stroke="#58754F" stroke-width="1.5"/>
                <path d="M50 20 C59 19 63 12 61 8 C55 8 51 13 50 20 Z" fill="#7A9F6E" stroke="#486340" stroke-width="1.5"/>
                <circle cx="50" cy="11" r="3.6" fill="#F6DC93" stroke="#A87643" stroke-width="1.2"/>
                <rect x="13" y="84" width="74" height="8" rx="4" fill="#D9B98E" stroke="#8C6D46" stroke-width="1.7"/>
            `;
            break;
        case 'breathing':
            content = `
                <g style="animation: breathe 4.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center;">
                    <circle cx="50" cy="54" r="45" fill="#E3F0F4" style="opacity:var(--ico-halo-opacity, 0.6)"/>
                    <circle cx="50" cy="54" r="38" stroke="#7A9F6E" stroke-width="1.6" stroke-dasharray="5 5" opacity="0.65"/>
                    <!-- Soft Lotus Petals Behind Dough -->
                    <path d="M50 12 C42 22 42 32 50 38 C58 32 58 22 50 12 Z" fill="#CFE3C8" stroke="#58754F" stroke-width="1.4"/>
                    <path d="M16 48 C22 36 32 34 38 44 C30 50 22 52 16 48 Z" fill="#EBF2EA" stroke="#7A9F6E" stroke-width="1.4"/>
                    <path d="M84 48 C78 36 68 34 62 44 C70 50 78 52 84 48 Z" fill="#EBF2EA" stroke="#7A9F6E" stroke-width="1.4"/>
                    <g transform="translate(50 56) scale(0.9) translate(-50 -56) translate(0 4)">
                        ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDF9)', 'var(--dough-mid, #F6FBF9)', 'var(--dough-shade, #DFECE7)', '#547A8C')}
                        ${_CHEEKS}
                        <path d="M31 54 Q36 58 41 54 M59 54 Q64 58 69 54" stroke="#547A8C" stroke-width="2.4" stroke-linecap="round"/>
                        <circle cx="50" cy="68" r="3" fill="#547A8C"/>
                    </g>
                    <circle cx="50" cy="83" r="4.5" fill="#F4DC9A" opacity="0.85"/>
                </g>
            `;
            break;
        case 'clicker':
            content = `
                <circle cx="50" cy="54" r="44" fill="#FBF2E4" opacity="0.72"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FFFDF8', '#F2E7D8', '#5C5552')}
                ${_CHEEKS} ${eyes} ${smile}
                <!-- Iridescent Tactile Bubbles & Matcha Bead -->
                <g style="animation: floatItem 2.2s ease-in-out infinite">
                    <circle cx="79" cy="30" r="10.5" fill="#EBF2EA" stroke="#7A9F6E" stroke-width="1.9"/>
                    <path d="M74 26 Q77 23 82 25" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
                </g>
                <g style="animation: floatItem 2.8s ease-in-out 0.4s infinite">
                    <circle cx="20" cy="32" r="8" fill="#FCE5DD" stroke="#D67D68" stroke-width="1.7"/>
                    <circle cx="17.5" cy="29.5" r="2" fill="#FFFFFF"/>
                </g>
                <circle cx="81" cy="76" r="7.5" fill="#F5E6C8" stroke="#A87643" stroke-width="1.7"/>
                <circle cx="78.5" cy="73.5" r="2" fill="#FFFFFF"/>
            `;
            break;
        case 'whiteboard':
            content = `
                <circle cx="50" cy="54" r="44" fill="#FCEEE8" opacity="0.7"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FFFDF9', '#F0E6DC', '#5C5552')}
                ${_CHEEKS} ${eyes} ${smile}
                <!-- Cozy Artist Beret -->
                <path d="M24 25 C28 10 72 10 76 25 C64 28 36 28 24 25 Z" fill="#D67D68" stroke="#8C4838" stroke-width="2"/>
                <path d="M50 13 Q53 6 58 8" stroke="#8C4838" stroke-width="2.2" stroke-linecap="round"/>
                <!-- Wooden Paint Palette & Brush -->
                <ellipse cx="22" cy="76" rx="13" ry="10.5" fill="#F5E3C8" stroke="#8C6D46" stroke-width="1.8"/>
                <circle cx="17" cy="73" r="2.5" fill="#D67D68"/>
                <circle cx="23" cy="70" r="2.5" fill="#7A9F6E"/>
                <circle cx="28" cy="75" r="2.5" fill="#6E8F9F"/>
                <circle cx="21" cy="80" r="2.2" fill="#F4DC9A"/>
                <path d="M76 76 L92 56" stroke="#8C6D46" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M90 58 C94 52 97 53 95 59 Z" fill="#7A9F6E"/>
            `;
            break;
        case 'conveyor':
            content = `
                <circle cx="50" cy="54" r="44" fill="#EBF2EA" opacity="0.7"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FBFDF9', '#E6EFE3', '#58754F')}
                ${_CHEEKS} ${eyes} ${smile}
                <!-- Drifting Thought Cloud Parcel Passing Overhead -->
                <g style="animation: conveyorMove 2.8s linear infinite">
                    <path d="M26 24 H50 A6 6 0 0 0 50 13 A8 8 0 0 0 36 11 A6 6 0 0 0 26 24 Z" fill="#FFFDF8" stroke="#6E8F9F" stroke-width="1.7"/>
                    <line x1="33" y1="18" x2="45" y2="18" stroke="#9BB5C4" stroke-width="1.5" stroke-linecap="round"/>
                </g>
                <!-- Gentle River / Conveyor Track Below -->
                <rect x="8" y="84" width="84" height="9" rx="4.5" fill="#E3D7C3" stroke="#8C7558" stroke-width="1.7"/>
                <circle cx="18" cy="88.5" r="2.2" fill="#7A9F6E"/><circle cx="50" cy="88.5" r="2.2" fill="#D4A373"/><circle cx="82" cy="88.5" r="2.2" fill="#7A9F6E"/>
            `;
            break;
        case 'worry_jar':
            content = `
                <circle cx="50" cy="54" r="44" fill="#EFF3EC" opacity="0.72"/>
                <!-- Apothecary Glass Jar Silhouette Containing Calm Dough -->
                <path d="M22 36 C16 42 15 62 17 78 C19 90 30 94 50 94 C70 94 81 90 83 78 C85 62 84 42 78 36 Z" fill="rgba(235,244,236,0.68)" stroke="#6B8566" stroke-width="2.1"/>
                <g transform="translate(50 64) scale(0.76) translate(-50 -64) translate(0 12)">
                    ${_makeDoughLayer(u, 'var(--dough-hi, #FFFDF9)', 'var(--dough-mid, #FAF5EC)', 'var(--dough-shade, #E8DFD3)', '#5C5552')}
                    ${_CHEEKS} ${eyes} ${smile}
                </g>
                <!-- Glowing Folded Worry Stars Inside -->
                <path d="M27 78 l1.6 3.2 3.4.5-2.4 2.4.5 3.4-3.1-1.6-3.1 1.6.5-3.4-2.4-2.4 3.4-.5Z" fill="#F4DC9A" stroke="#A87643" stroke-width="1"/>
                <path d="M74 74 l1.4 2.8 3 .5-2.2 2 .5 3-2.7-1.4-2.7 1.4.5-3-2.2-2 3-.5Z" fill="#F4C4B8" stroke="#A65A49" stroke-width="1"/>
                <!-- Animated Lifting Cork Lid + Wax Seal -->
                <g style="animation: lidOpen 3.4s ease-in-out infinite; transform-origin: 24px 34px;">
                    <rect x="28" y="21" width="44" height="14" rx="5" fill="#DFBA8A" stroke="#8C673B" stroke-width="2"/>
                    <circle cx="50" cy="34" r="6" fill="#D67D68" stroke="#FFFDF9" stroke-width="1.5"/>
                </g>
            `;
            break;
        case 'sos':
            content = `
                <circle cx="50" cy="54" r="44" fill="#FCECE7" opacity="0.72"/>
                ${_makeDoughLayer(u, '#FFFFFF', '#FFF9F6', '#F4E3DC', '#8C5244')}
                ${_CHEEKS}
                <path d="M31 53 Q36 48 41 53 M59 53 Q64 48 69 53" stroke="#7A4438" stroke-width="2.4" stroke-linecap="round"/>
                <path d="M44 65 Q50 71 56 65" stroke="#7A4438" stroke-width="2.2" stroke-linecap="round"/>
                <!-- Cozy Guardian Shield Holding Warm Terracotta Heart -->
                <g transform="translate(50 78)">
                    <path d="M0 -18 L20 -10 V2 C20 13 11 20 0 24 C-11 20 -20 13 -20 2 V-10 Z" fill="#FFFDF9" stroke="#D67D68" stroke-width="2.4" stroke-linejoin="round"/>
                    <path d="M0 12 s-8.5-5.3-10-10c-1.2-3.7 1.5-6.8 4.8-6.8 2.2 0 4 1.2 5.2 3 1.2-1.8 3-3 5.2-3 3.3 0 6 3.1 4.8 6.8C8.5 6.7 0 12 0 12Z" fill="#D67D68"/>
                </g>
                <path d="M50 8 l2 4.5 4.5.7-3.2 3 .8 4.4-4.1-2.2-4.1 2.2.8-4.4-3.2-3 4.5-.7Z" fill="#F4DC9A" stroke="#A87643" stroke-width="1"/>
            `;
            break;
        default:
            content = `${_makeDoughLayer(u)} ${_CHEEKS} ${eyes} ${smile}`;
            break;
    }
    return `<svg viewBox="0 0 100 100" fill="none" class="feature-svg">${content}</svg>`;
}
