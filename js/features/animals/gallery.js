/*
 * Safe Space - Animals Sub-Module: Pet Gallery, Curated CDN Adapter, Album & Codex
 */
window.SafeAnimalsParts = window.SafeAnimalsParts || {};
window.SafeAnimalsParts.createGallery = (rt) => {
    const {
        state, container, ico, L, isEn, ALBUM_KEY, SPECIES, LOCAL_RESIDENTS, SP_ICON, SNACK_SVG, DOG_BREEDS_ZH,
        recordEncounter, getSpeciesMeta, spName, spSnackName, playCrunch, showToast, getMoodStage
    } = rt;
    const wikiPoolCache = {};
    const prefetchQueue = {};
    const refillingKeys = {};
    let activeSessionToken = 0;
    let offlineCardSeed = 0;

    // Curated Self-Hosted CDN Manifest Adapter (reads js/data/animals-cdn-manifest.json or custom CDN manifest)
    const getCuratedCdnPool = (speciesId, preferGif = false) => {
        const manifest = (window.SafeData && window.SafeData.get('animals_cdn')) || null;
        const baseUrl = (SafeStorage.getText('safeSpaceAnimalsCdnUrl', '').trim() || (manifest && manifest.cdnBaseUrl) || '').replace(/\/+$/, '');
        const items = (manifest && Array.isArray(manifest.items) ? manifest.items : []);
        const resolved = items
            .filter((it) => it && it.species === speciesId && (!preferGif || it.isGif))
            .map((it) => {
                let u = String(it.url || '');
                if (baseUrl && u && !u.startsWith('https://') && !u.startsWith('./images/') && !u.startsWith('data:')) {
                    u = baseUrl + '/' + u.replace(/^\/+/, '');
                }
                return { ...it, url: u };
            })
            .filter((it) => it.url && (typeof isSafeImageUrl !== 'function' || isSafeImageUrl(it.url)));
        return resolved;
    };

    const parseDogBreed = (url) => {
        const m = url.match(/\/breeds\/([^/]+)\//i);
        if (!m) return L('線上汪星訪客', 'Online Dog Guest');
        const raw = m[1].toLowerCase();
        if (isEn()) return `Dog · ${raw.replace(/-/g, ' ')}`;
        for (const [k, zh] of Object.entries(DOG_BREEDS_ZH)) if (raw.includes(k)) return `線上訪客 · ${zh}`;
        return `線上汪星 · ${raw.replace(/-/g, ' ')}`;
    };

    const makePetRecord = (speciesId, url, breedLabel = null, customName = null, isGif = false) => {
        const sp = getSpeciesMeta(speciesId);
        const namesPool = isEn() && sp.namesEn ? sp.namesEn : sp.names;
        const factsPool = isEn() && sp.factsEn ? sp.factsEn : sp.facts;
        const whispersPool = isEn() && sp.whispersEn ? sp.whispersEn : sp.whispers;
        return {
            speciesId, url, isGif,
            name: customName || namesPool[Math.floor(Math.random() * namesPool.length)],
            breed: breedLabel || L(`線上實拍 · ${sp.name}`, `Live Photo · ${sp.nameEn}`),
            fact: factsPool[Math.floor(Math.random() * factsPool.length)],
            whisper: whispersPool[Math.floor(Math.random() * whispersPool.length)]
        };
    };

    const fetchWithTimeout = (url, ms = 5500) => {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), ms);
        return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(t));
    };

    const preloadImage = (url, ms = 6500) => new Promise((resolve) => {
        if (typeof isSafeImageUrl === 'function' && !isSafeImageUrl(url)) { resolve(false); return; }
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        let done = false;
        const finish = (ok) => { if (!done) { done = true; clearTimeout(tm); resolve(ok); } };
        const tm = setTimeout(() => finish(false), ms);
        img.onload = () => {
            const w = img.naturalWidth || 0, h = img.naturalHeight || 0;
            const ratio = h > 0 ? w / h : 1;
            finish(w > 120 && h > 100 && ratio > 0.45 && ratio < 2.4);
        };
        img.onerror = () => finish(false);
        img.src = url;
    });

    // Strict live-animal Wikimedia photo fetcher (rejects museum pottery, vessels, toys, statues, diagrams!)
    const fetchWikimediaUrl = async (speciesId) => {
        const sp = getSpeciesMeta(speciesId);
        if (!wikiPoolCache[speciesId] || wikiPoolCache[speciesId].length === 0) {
            const queries = sp.wikiCats || [speciesId];
            const badRe = /(pottery|vessel|terracotta|ceramic|vase|statue|sculpture|figurine|toy|plush|museum|artifact|archaeolog|coin|painting|etching|engraving|print|vintage|antique|taxiderm|stuffed|specimen|dead|roadkill|fossil|map|icon|logo|diagram|skull|skeleton|stamp|coat_of_arms|drawing|illustration|cartoon|clipart|range|distribution|chart|sign|flag|egg|feather|nest_box|book|cover|poster)/i;
            const queryOnce = async (q, offset) => {
                const api = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=35&gsroffset=${offset}&prop=imageinfo&iiprop=url|mime|dimensions&iiurlwidth=840&format=json&origin=*`;
                const res = await fetchWithTimeout(api, 6000);
                if (!res.ok) return [];
                const data = await res.json();
                const pages = Object.values((data && data.query && data.query.pages) || {});
                return pages.map(p => {
                    const info = p.imageinfo && p.imageinfo[0];
                    if (!info || !/^image\/(jpeg|webp)$/i.test(info.mime || '')) return null;
                    const w = info.width || 0, h = info.height || 0;
                    if (w < 480 || h < 340) return null;
                    const ratio = w / h;
                    if (ratio < 0.6 || ratio > 2.2) return null;
                    if (badRe.test(p.title || '')) return null;
                    return info.thumburl || info.url;
                }).filter(Boolean);
            };
            const q = queries[Math.floor(Math.random() * queries.length)];
            let urls = await queryOnce(q, Math.floor(Math.random() * 14));
            if (urls.length === 0) urls = await queryOnce(queries[0], 0);
            for (let i = urls.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [urls[i], urls[j]] = [urls[j], urls[i]]; }
            wikiPoolCache[speciesId] = urls;
        }
        return (wikiPoolCache[speciesId] && wikiPoolCache[speciesId].pop()) || null;
    };

    const buildOfflinePortraitSVG = (speciesId) => {
        const sp = getSpeciesMeta(speciesId);
        const palettes = [
            { top: '#FFFDF8', bot: '#F2ECE0', ring: '#EBF2EA', stroke: '#B7D0AE', dot1: '#F4DC9A', dot2: '#F4C7BC' },
            { top: '#FAFDF7', bot: '#E7F0E4', ring: '#FFFDF9', stroke: '#9BC58B', dot1: '#CFE3C8', dot2: '#F2C879' },
            { top: '#FFFBF5', bot: '#F5E7DA', ring: '#FDF5EB', stroke: '#DFC3A5', dot1: '#F4C7BC', dot2: '#D8E8D4' },
            { top: '#F7FAFC', bot: '#E8EFF4', ring: '#FFFDF9', stroke: '#B3C9D6', dot1: '#D4E4EE', dot2: '#F4DC9A' }
        ];
        const pal = palettes[(offlineCardSeed++) % palettes.length];
        const iconSvg = (SP_ICON[speciesId] || SP_ICON.cat).replace('width="15" height="15"', 'x="126" y="62" width="148" height="148"');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><radialGradient id="ag" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="${pal.top}"/><stop offset="100%" stop-color="${pal.bot}"/></radialGradient></defs><rect width="400" height="300" fill="url(#ag)"/><rect x="14" y="14" width="372" height="272" rx="18" fill="none" stroke="${pal.stroke}" stroke-width="2" stroke-dasharray="6 4"/><circle cx="200" cy="136" r="88" fill="${pal.ring}" stroke="${pal.stroke}" stroke-width="1.6"/><circle cx="88" cy="72" r="5" fill="${pal.dot1}" opacity="0.85"/><circle cx="316" cy="84" r="4.5" fill="${pal.dot2}" opacity="0.85"/><circle cx="304" cy="212" r="5" fill="${pal.dot1}" opacity="0.9"/><circle cx="96" cy="206" r="4" fill="${pal.dot2}" opacity="0.75"/><g color="#5C5552">${iconSvg}</g><text x="200" y="254" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#4E6E44">${spName(sp)} · ${L('精選手繪館藏', 'Curated Studio Card')}</text></svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    };

    const buildAnimatedPetSVG = (speciesId) => {
        const sp = getSpeciesMeta(speciesId);
        const palettes = [
            { top: '#FFFDF7', bot: '#EDE6D8', ring: '#EBF2EA', stroke: '#7A9F6E', glow: '#F4DC9A', heart: '#D67D68' },
            { top: '#FAFDF7', bot: '#E4EFE0', ring: '#FFFDF9', stroke: '#58754F', glow: '#CFE3C8', heart: '#EBA695' },
            { top: '#FFFBF3', bot: '#F3E5D4', ring: '#FDF5EB', stroke: '#C99762', glow: '#F6DC93', heart: '#D67D68' },
            { top: '#F5F9FC', bot: '#E2ECF2', ring: '#FFFDF9', stroke: '#6E8F9F', glow: '#CFE3EC', heart: '#EBA695' }
        ];
        const pal = palettes[(offlineCardSeed++) % palettes.length];
        const iconSvg = (SP_ICON[speciesId] || SP_ICON.cat).replace('width="15" height="15"', 'x="128" y="60" width="144" height="144"');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><radialGradient id="agm" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="${pal.top}"/><stop offset="100%" stop-color="${pal.bot}"/></radialGradient></defs><rect width="400" height="300" fill="url(#agm)"/><rect x="14" y="14" width="372" height="272" rx="18" fill="none" stroke="${pal.stroke}" stroke-width="2" stroke-dasharray="6 4" opacity="0.72"/><circle cx="200" cy="134" r="84" fill="${pal.ring}" stroke="${pal.stroke}" stroke-width="1.6" opacity="0.92"><animate attributeName="r" values="82;88;82" dur="2.6s" repeatCount="indefinite"/></circle><circle cx="200" cy="134" r="96" fill="none" stroke="${pal.glow}" stroke-width="2" stroke-dasharray="5 7" opacity="0.65"><animateTransform attributeName="transform" type="rotate" from="0 200 134" to="360 200 134" dur="18s" repeatCount="indefinite"/></circle><g><animateTransform attributeName="transform" type="translate" values="0 4; 0 -8; 0 4" dur="2.2s" repeatCount="indefinite"/><g color="#5C5552">${iconSvg}</g></g><g opacity="0.9"><path d="M94 82 l3 7 7 1-5 4.5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-4.5 7-1Z" fill="${pal.glow}"><animate attributeName="opacity" values="0.35;1;0.35" dur="1.9s" repeatCount="indefinite"/></path><path d="M312 94 s-9-5.6-10.4-10.6c-1.1-3.8 1.9-6.6 5-6.6 2.2 0 3.9 1.3 5.4 3 1.5-1.7 3.2-3 5.4-3 3.1 0 6.1 2.8 5 6.6-1.4 5-10.4 10.6-10.4 10.6Z" fill="${pal.heart}"><animateTransform attributeName="transform" type="translate" values="0 6; 0 -10; 0 6" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.45;0.95;0.45" dur="2.4s" repeatCount="indefinite"/></path><circle cx="102" cy="198" r="5" fill="${pal.stroke}" opacity="0.5"><animate attributeName="cy" values="202;186;202" dur="2.8s" repeatCount="indefinite"/></circle><circle cx="304" cy="202" r="4.5" fill="${pal.glow}" opacity="0.8"><animate attributeName="cy" values="206;190;206" dur="2.3s" repeatCount="indefinite"/></circle></g><text x="200" y="254" text-anchor="middle" font-family="sans-serif" font-size="15.5" font-weight="800" fill="#4E6E44">${spName(sp)} · ${L('溫室動態小動畫', 'Animated Studio Pet')}</text></svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    };

    const normalizeHttps = (u) => String(u || '').trim().replace(/^http:\/\//i, 'https://');

    // Fetch live animated GIF or crisp photo (or 100% offline curated / animated studio mode!)
    const fetchSpeciesCandidate = async (speciesId, preferGif = false) => {
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        const gifEligible = ['cat', 'dog', 'rabbit', 'duck'];
        if (state.curatedSafe || isOffline) {
            const cdnHits = isOffline ? [] : getCuratedCdnPool(speciesId, preferGif);
            if (cdnHits.length) {
                const p = cdnHits[Math.floor(Math.random() * cdnHits.length)];
                return makePetRecord(p.species, p.url, L(p.breed || '精選館藏', p.breedEn || 'Curated Sanctuary'), L(p.name || '', p.nameEn || ''), Boolean(p.isGif));
            }
            if (preferGif) {
                return makePetRecord(speciesId, buildAnimatedPetSVG(speciesId), L(`手繪動態動畫 · ${getSpeciesMeta(speciesId).name}`, `Animated Pet · ${getSpeciesMeta(speciesId).nameEn}`), null, true);
            }
            const locals = LOCAL_RESIDENTS.filter(r => r.species === speciesId);
            if (locals.length) {
                const p = locals[Math.floor(Math.random() * locals.length)];
                return makePetRecord(p.species, p.url, L(p.breed, p.breedEn), L(p.name, p.nameEn));
            }
            return makePetRecord(speciesId, '', L(`精選手繪館藏 · ${getSpeciesMeta(speciesId).name}`, `Curated Studio · ${getSpeciesMeta(speciesId).nameEn}`));
        }
        const tryList = [];
        const wantGif = preferGif || (gifEligible.includes(speciesId) && Math.random() < 0.32);

        if (speciesId === 'cat') {
            if (wantGif) {
                const fetchCatGif = async () => {
                    const r = await fetchWithTimeout('https://cataas.com/cat/gif?json=true', 7000); if (!r.ok) return null; const d = await r.json();
                    const cid = d.id || d._id;
                    const raw = d.url ? (d.url.startsWith('http') ? d.url : `https://cataas.com${d.url}`) : (cid ? `https://cataas.com/cat/${cid}` : null);
                    const u = raw ? normalizeHttps(raw) : null;
                    return u ? makePetRecord('cat', u, L('線上動態 GIF · 喵星訪客', 'Live Cat GIF · Cataas'), null, true) : null;
                };
                tryList.push(fetchCatGif, fetchCatGif);
            }
            if (!preferGif) {
                tryList.push(async () => {
                    const r = await fetchWithTimeout('https://cataas.com/cat?json=true'); if (!r.ok) return null; const d = await r.json();
                    const cid = d.id || d._id;
                    const raw = d.url ? (d.url.startsWith('http') ? d.url : `https://cataas.com${d.url}`) : (cid ? `https://cataas.com/cat/${cid}` : null);
                    const u = raw ? normalizeHttps(raw) : null;
                    return u ? makePetRecord('cat', u, L('線上喵星訪客 · Cataas', 'Online Cat · Cataas'), null, false) : null;
                });
            }
        } else if (speciesId === 'dog') {
            if (wantGif) {
                const fetchDogGif = async () => {
                    const r = await fetchWithTimeout('https://random.dog/woof.json?filter=mp4,webm,jpg,jpeg,png', 7000); if (!r.ok) return null; const d = await r.json();
                    if (!d.url || !/\.gif$/i.test(d.url) || (d.fileSizeBytes && d.fileSizeBytes > 5500000)) return null;
                    return makePetRecord('dog', normalizeHttps(d.url), L('線上動態 GIF · 汪星訪客', 'Live Dog GIF'), null, true);
                };
                tryList.push(fetchDogGif, fetchDogGif);
            }
            if (!preferGif) {
                tryList.push(async () => {
                    const r = await fetchWithTimeout('https://dog.ceo/api/breeds/image/random'); if (!r.ok) return null; const d = await r.json();
                    return d.message ? makePetRecord('dog', normalizeHttps(d.message), parseDogBreed(d.message), null, false) : null;
                });
            }
        } else if (speciesId === 'rabbit') {
            const fetchBunny = async () => {
                const mediaType = wantGif ? 'gif' : 'poster';
                const r = await fetchWithTimeout(`https://api.bunnies.io/v2/loop/random/?media=${mediaType}`, 7000); if (!r.ok) return null; const d = await r.json();
                const raw = d && d.media && (wantGif ? d.media.gif : (d.media.poster || d.media.gif));
                const u = raw ? normalizeHttps(raw) : null;
                return u ? makePetRecord('rabbit', u, wantGif ? L('線上動態 GIF · 兔兔', 'Live Bunny GIF') : L('線上訪客 · 軟萌兔兔', 'Online Bunny'), null, Boolean(wantGif || (d.media && d.media.gif))) : null;
            };
            tryList.push(fetchBunny);
            if (wantGif) tryList.push(fetchBunny);
        } else if (speciesId === 'duck') {
            const fetchDuck = async () => {
                const r = await fetchWithTimeout(`https://random-d.uk/api/v2/random${wantGif ? '?type=gif' : ''}`, 7000); if (!r.ok) return null; const d = await r.json();
                const u = d.url ? normalizeHttps(d.url) : null;
                if (preferGif && (!u || !/\.gif(\?|$)/i.test(u))) return null;
                return u ? makePetRecord('duck', u, wantGif ? L('線上動態 GIF · 鴨鴨', 'Live Duck GIF') : L('線上訪客 · 圓滾鴨鴨', 'Online Duck'), null, Boolean(u && /\.gif(\?|$)/i.test(u))) : null;
            };
            tryList.push(fetchDuck);
            if (wantGif) tryList.push(fetchDuck);
        } else if (!preferGif && speciesId === 'capybara') {
            tryList.push(async () => {
                const r = await fetchWithTimeout('https://api.capy.lol/v1/capybara?json=true'); if (!r.ok) return null; const d = await r.json();
                return d && d.data && d.data.url ? makePetRecord('capybara', normalizeHttps(d.data.url), L('線上訪客 · 佛系水豚', 'Online Capybara')) : null;
            });
        } else if (!preferGif && speciesId === 'fox') {
            tryList.push(async () => {
                const r = await fetchWithTimeout('https://randomfox.ca/floof/'); if (!r.ok) return null; const d = await r.json();
                return d.image ? makePetRecord('fox', normalizeHttps(d.image), L('線上訪客 · 森林小狐', 'Online Fox')) : null;
            });
        }

        // For the 8 species without a free public live-GIF API, check curated CDN GIFs first, then play bespoke animated SVG creature!
        if (preferGif && !gifEligible.includes(speciesId)) {
            const cdnGifs = getCuratedCdnPool(speciesId, true);
            if (cdnGifs.length) {
                const p = cdnGifs[Math.floor(Math.random() * cdnGifs.length)];
                return makePetRecord(p.species, p.url, L(p.breed || '精選動態 GIF', p.breedEn || 'Curated GIF'), L(p.name || '', p.nameEn || ''), true);
            }
            return makePetRecord(speciesId, buildAnimatedPetSVG(speciesId), L(`手繪動態動畫 · ${getSpeciesMeta(speciesId).name}`, `Animated Pet · ${getSpeciesMeta(speciesId).nameEn}`), null, true);
        }

        if (!preferGif) {
            tryList.push(async () => {
                const u = await fetchWikimediaUrl(speciesId);
                return u ? makePetRecord(speciesId, normalizeHttps(u), L(`線上實拍 · ${getSpeciesMeta(speciesId).name}`, `Live Photo · ${getSpeciesMeta(speciesId).nameEn}`)) : null;
            });
        }

        const imgTimeout = preferGif ? 9500 : 6500;
        for (const fn of tryList) {
            try {
                const rec = await fn();
                if (rec && rec.url && (typeof isSafeImageUrl !== 'function' || isSafeImageUrl(rec.url)) && await preloadImage(rec.url, imgTimeout)) return rec;
            } catch (e) {}
        }
        if (preferGif) {
            return makePetRecord(speciesId, buildAnimatedPetSVG(speciesId), L(`手繪動態動畫 · ${getSpeciesMeta(speciesId).name}`, `Animated Pet · ${getSpeciesMeta(speciesId).nameEn}`), null, true);
        }
        const locals = LOCAL_RESIDENTS.filter(r => r.species === speciesId);
        if (locals.length) {
            const p = locals[Math.floor(Math.random() * locals.length)];
            return makePetRecord(p.species, p.url, L(p.breed, p.breedEn), L(p.name, p.nameEn));
        }
        return makePetRecord(speciesId, '', L(`離線手繪館藏 · ${getSpeciesMeta(speciesId).name}`, `Offline Portrait · ${getSpeciesMeta(speciesId).nameEn}`));
    };

    const pickTargetSpecies = (modeId) => {
        if (state.gifOnly && modeId === 'all') {
            const gifPool = ['cat', 'dog', 'rabbit', 'duck'];
            return gifPool[Math.floor(Math.random() * gifPool.length)];
        }
        if (modeId !== 'all') return modeId;
        const pool = SPECIES.filter(s => s.id !== 'all');
        return pool[Math.floor(Math.random() * pool.length)].id;
    };

    const refillBuffer = async (modeId, targetCount = 2) => {
        if (rt.isDestroyed()) return;
        const qKey = `${modeId}_${state.gifOnly ? 'gif' : 'mix'}`;
        if (!prefetchQueue[qKey]) prefetchQueue[qKey] = [];
        if (prefetchQueue[qKey].length >= targetCount || refillingKeys[qKey]) return;
        refillingKeys[qKey] = true;
        try {
            while (!rt.isDestroyed() && prefetchQueue[qKey].length < targetCount) {
                const rec = await fetchSpeciesCandidate(pickTargetSpecies(modeId), state.gifOnly);
                if (!rt.isDestroyed() && rec) prefetchQueue[qKey].push(rec);
                else break;
            }
        } finally {
            refillingKeys[qKey] = false;
        }
    };

    const renderPetCard = (pet) => {
        state.currentPet = pet;
        state.affection = 0;
        state.sweetFound = false;
        state.snackCount = 0;
        state.sweetSpot = { x: 0.25 + Math.random() * 0.5, y: 0.25 + Math.random() * 0.45 };
        recordEncounter(pet.speciesId);

        const sp = getSpeciesMeta(pet.speciesId);
        const img = container.querySelector('#an-photo-img');
        const veil = container.querySelector('#an-loading-veil');
        if (!img) return;
        img.removeAttribute('crossorigin');
        const reveal = () => { img.style.opacity = '1'; if (veil) veil.classList.remove('show'); };
        img.style.transition = 'opacity 0.22s ease, filter 0.35s';
        img.style.opacity = '0';
        if (veil) veil.classList.add('show');
        img.onload = reveal;
        img.onerror = () => {
            pet.url = '';
            img.onerror = null;
            img.src = state.gifOnly ? buildAnimatedPetSVG(pet.speciesId) : buildOfflinePortraitSVG(pet.speciesId);
            reveal();
        };
        const safeSrc = (pet.url && (typeof isSafeImageUrl !== 'function' || isSafeImageUrl(pet.url)))
            ? pet.url
            : (state.gifOnly ? buildAnimatedPetSVG(pet.speciesId) : buildOfflinePortraitSVG(pet.speciesId));
        img.src = safeSrc;
        if (img.complete && img.naturalWidth > 0) reveal();
        container.querySelector('#an-source-badge').textContent = pet.breed;
        const gifBadge = container.querySelector('#an-gif-badge');
        if (gifBadge) {
            const isAnimated = Boolean(pet.isGif || (pet.url && /\.gif(\?|$)/i.test(pet.url)));
            const isStudioAnim = Boolean(pet.url && pet.url.startsWith('data:image/svg+xml'));
            gifBadge.textContent = isStudioAnim ? L('動態動畫', 'ANIMATED') : 'LIVE GIF';
            gifBadge.classList.toggle('show', isAnimated);
        }
        container.querySelector('#an-pet-name').textContent = pet.name;
        container.querySelector('#an-breed-tag').textContent = spName(sp);
        container.querySelector('#an-fact-line').textContent = pet.fact;
        container.querySelector('#an-snack-tool').innerHTML = `${SNACK_SVG[sp.snack] || SNACK_SVG.fish}<span>${spSnackName(sp)}</span>`;
        const halo = container.querySelector('#an-sweet-halo');
        if (halo) { halo.classList.remove('found'); halo.style.left = (state.sweetSpot.x * 100) + '%'; halo.style.top = (state.sweetSpot.y * 100) + '%'; }
        container.querySelectorAll('.an-stacked-snack').forEach(n => n.remove());
        const isSaved = pet.url
            ? state.album.some(a => a.url === pet.url)
            : state.album.some(a => !a.url && a.speciesId === pet.speciesId && a.name === pet.name);
        container.querySelector('#an-fav-photo').innerHTML = ico(isSaved ? 'heartFilled' : 'heart', 15);
        updateAffectionUI();
    };

    const updateAffectionUI = () => {
        const pct = Math.min(100, Math.round(state.affection));
        const fill = container.querySelector('#an-aff-fill');
        const num = container.querySelector('#an-aff-num');
        const mood = container.querySelector('#an-mood-tag');
        if (fill) fill.style.width = pct + '%';
        if (num) num.textContent = pct + '%';
        if (mood) mood.textContent = getMoodStage(pct);
    };

    const addAffection = (delta) => {
        const prev = state.affection;
        state.affection = Math.min(100, state.affection + delta);
        updateAffectionUI();
        if (prev < 100 && state.affection >= 100 && state.currentPet) {
            showToast(`${state.currentPet.name}: ${state.currentPet.whisper}`);
            window.triggerHaptic?.([15, 35, 20]);
            window.SafeSanctuary?.recordActivity({ featureId: 'animals', labelZh: '毛孩滿分療癒', labelEn: 'Pet Comfort Session', dewdrops: 2 });
        }
    };

    const loadNextPet = async (instantLocalFirst = false) => {
        const token = ++activeSessionToken;
        const modeId = state.speciesId;
        const qKey = `${modeId}_${state.gifOnly ? 'gif' : 'mix'}`;
        const polaroid = container.querySelector('#an-polaroid');
        const veil = container.querySelector('#an-loading-veil');

        if (instantLocalFirst) {
            const pick = LOCAL_RESIDENTS[Math.floor(Math.random() * LOCAL_RESIDENTS.length)];
            renderPetCard(makePetRecord(pick.species, pick.url, L(pick.breed, pick.breedEn), L(pick.name, pick.nameEn)));
            refillBuffer(modeId, 2);
            return;
        }
        if (prefetchQueue[qKey] && prefetchQueue[qKey].length > 0) {
            const next = prefetchQueue[qKey].shift();
            if (polaroid) polaroid.classList.add('swapping');
            setTimeout(() => {
                if (rt.isDestroyed() || token !== activeSessionToken) return;
                renderPetCard(next);
                if (polaroid) polaroid.classList.remove('swapping');
                refillBuffer(modeId);
            }, 170);
            return;
        }
        if (veil) veil.classList.add('show');
        const rec = await fetchSpeciesCandidate(pickTargetSpecies(modeId), state.gifOnly);
        if (rt.isDestroyed() || token !== activeSessionToken) return;
        if (veil) veil.classList.remove('show');
        renderPetCard(rec);
        refillBuffer(modeId);
    };

    const spawnSpark = (x, y, iconName = 'heartFilled') => {
        const frame = container.querySelector('#an-photo-frame');
        if (!frame) return;
        const el = document.createElement('div');
        el.className = 'an-pet-spark'; el.style.left = x + 'px'; el.style.top = y + 'px';
        el.innerHTML = ico(iconName, 16);
        frame.appendChild(el); setTimeout(() => el.remove(), 960);
    };

    const placeSnackAt = (x, y) => {
        const frame = container.querySelector('#an-photo-frame');
        if (!frame || !state.currentPet) return;
        const sp = getSpeciesMeta(state.currentPet.speciesId);
        state.snackCount++;
        const sn = document.createElement('div');
        sn.className = 'an-stacked-snack'; sn.style.left = x + 'px'; sn.style.top = y + 'px';
        sn.innerHTML = SNACK_SVG[sp.snack] || SNACK_SVG.fish;
        frame.appendChild(sn);
        playCrunch(); addAffection(18);
        window.SafeFX?.burst({ x: frame.getBoundingClientRect().left + x, y: frame.getBoundingClientRect().top + y }, { count: 10, shape: ['star', 'petal'], colors: ['#F2B16D', '#F4DC9A', '#7A9F6E'], speed: 3.4 });
        if (sp.id === 'capybara') {
            showToast(L(`已替${state.currentPet.name}疊上第 ${state.snackCount} 顆溫泉橘子！`, `Stacked yuzu #${state.snackCount} on ${state.currentPet.name}!`));
            setTimeout(() => sn.remove(), 6000);
        } else {
            showToast(L(`${state.currentPet.name}開心吃掉了${sp.snackName}！`, `${state.currentPet.name} happily nibbled the ${sp.snackNameEn}!`));
            setTimeout(() => sn.remove(), 2200);
        }
    };

    const renderAlbum = () => {
        const grid = container.querySelector('#an-album-grid');
        container.querySelector('#an-album-count').textContent = state.album.length;
        if (state.album.length === 0) {
            grid.innerHTML = `<div style="grid-column:span 2;text-align:center;padding:44px 16px;color:var(--an-sub);">${ico('paw', 32)}<div style="margin-top:8px;">${L('點照片右上角愛心即可永久收進拍立得牆', 'Tap the heart on any photo to pin it here')}</div></div>`;
            return;
        }
        grid.innerHTML = state.album.map((item, idx) => `
            <div class="an-album-card" data-open-alb="${idx}" role="button" tabindex="0" aria-label="${escapeHTML(item.name)}">
                <img src="${typeof isSafeImageUrl === 'function' && !isSafeImageUrl(item.url) ? buildOfflinePortraitSVG(item.speciesId) : escapeHTML(item.url)}" alt="${escapeHTML(item.name)}" referrerpolicy="no-referrer" loading="lazy">
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.72rem;font-weight:700;">
                    <span>${escapeHTML(item.name)} · ${spName(getSpeciesMeta(item.speciesId))}</span>
                    <button type="button" class="an-icon-btn" style="padding:2px 6px;" data-del-alb="${idx}" aria-label="${L('移除收藏照片', 'Remove saved photo')}">${ico('trash', 11)}</button>
                </div>
            </div>
        `).join('');
        grid.querySelectorAll('[data-open-alb]').forEach(c => {
            const open = (e) => {
                if (e && e.target && e.target.closest('[data-del-alb]')) return;
                renderPetCard(state.album[parseInt(c.dataset.openAlb, 10)]);
                container.querySelector('#an-album-overlay').classList.remove('open');
            };
            c.onclick = open;
            c.addEventListener('keydown', (ev) => {
                if (ev.target === c && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); open(); }
            });
        });
        grid.querySelectorAll('[data-del-alb]').forEach(b => {
            b.onclick = (e) => {
                e.stopPropagation();
                const delIdx = parseInt(b.dataset.delAlb, 10);
                const removed = state.album[delIdx];
                state.album.splice(delIdx, 1);
                SafeStorage.setJSON(ALBUM_KEY, state.album);
                if (removed && state.currentPet && ((removed.url && removed.url === state.currentPet.url) || (!removed.url && !state.currentPet.url && removed.name === state.currentPet.name))) {
                    const favBtn = container.querySelector('#an-fav-photo');
                    if (favBtn) favBtn.innerHTML = ico('heart', 15);
                }
                renderAlbum();
            };
        });
    };

    const renderCodex = () => {
        const grid = container.querySelector('#an-codex-grid');
        grid.innerHTML = SPECIES.filter(s => s.id !== 'all').map(sp => {
            const seen = state.codex.includes(sp.id);
            return `
                <div class="an-codex-cell ${seen ? 'seen' : 'locked'}" data-visit-sp="${sp.id}" role="button" tabindex="0" aria-label="${escapeHTML(spName(sp))}">
                    ${SP_ICON[sp.id]}
                    <strong style="font-size:0.78rem;">${spName(sp)}</strong>
                    <span style="font-size:0.66rem;color:var(--an-sub);">${seen ? L(`最愛：${sp.snackName}`, `Loves: ${sp.snackNameEn}`) : L('尚未遇見 · 點此拜訪', 'Tap to meet')}</span>
                </div>
            `;
        }).join('');
        grid.querySelectorAll('[data-visit-sp]').forEach(cell => {
            const visit = () => {
                state.speciesId = cell.dataset.visitSp;
                const sp = getSpeciesMeta(state.speciesId);
                const trig = container.querySelector('#an-sp-trigger');
                if (trig) trig.innerHTML = `${SP_ICON[sp.id] || ''}<span id="an-sp-cur-name">${spName(sp)}</span><span style="font-size:0.65rem;opacity:0.7;">▾</span>`;
                container.querySelectorAll('.an-sp-btn').forEach(b => b.classList.toggle('active', b.dataset.sp === state.speciesId));
                container.querySelector('#an-codex-overlay').classList.remove('open');
                loadNextPet(false);
            };
            cell.onclick = visit;
            cell.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); visit(); }
            });
        });
    };

    const clearPrefetch = () => { Object.keys(prefetchQueue).forEach((k) => { prefetchQueue[k] = []; }); };
    return { renderPetCard, updateAffectionUI, addAffection, loadNextPet, spawnSpark, placeSnackAt, renderAlbum, renderCodex, makePetRecord, clearPrefetch };
};
