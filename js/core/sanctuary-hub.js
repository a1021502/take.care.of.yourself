/*
 * Safe Space - Commercial-Grade Sanctuary Hub (v4.0)
 * 1) Cross-Feature Warm Dewdrop Loop: links all 14 self-care tools to the Dough Spirit companion
 *    (zero guilt, zero streak punishment, 100% local private telemetry)
 * 2) Mood Weather Calendar & "My Top Calming Formula" Effectiveness Analytics (SVG charts)
 * 3) 1-Minute Therapy Session Prep Exporter (Print/PDF, Markdown, Plain Text Copy & PNG Summary Card)
 * 4) Privacy Charter, Clinical Non-Replacement Notice & Ethical Sanctuary Blueprint Modal
 */

window.SafeSanctuary = (() => {
    const LOG_KEY = 'safeSpaceSanctuaryLogV1';
    const DOUGH_KEY = 'safeSpaceDoughPetV1';
    const DOUGH_PENDING_KEY = 'safeSpaceDoughPendingV1';
    const HIDDEN_ROOMS_KEY = 'safeSpaceHiddenRoomsV1';

    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = (zh, en) => (window.SafeUI ? window.SafeUI.L(zh, en) : zh);
    const ico = (name, size = 15) => (window.SafeUI ? window.SafeUI.ico(name, size) : '');

    const MOOD_META = {
        anxious:  { zh: '焦慮起霧', en: 'Anxious Fog',  color: '#8EAEC4' },
        low:      { zh: '低落細雨', en: 'Low Drizzle',  color: '#7E91A8' },
        angry:    { zh: '煩躁雷陣', en: 'Stormy Tension', color: '#D67D68' },
        numb:     { zh: '放空陰天', en: 'Cloudy Numb',  color: '#A59E98' },
        confused: { zh: '迷霧小徑', en: 'Misty Maze',   color: '#B59EC4' },
        panic:    { zh: '急風浪湧', en: 'Panic Surge',  color: '#C96A5B' }
    };

    const todayStr = (d = new Date()) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const loadLog = () => {
        const raw = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON(LOG_KEY, null) : null;
        if (!raw || typeof raw !== 'object') {
            return { moods: [], activities: [], totalDewdrops: 0, lastDewdropDate: '', therapyNote: '' };
        }
        return {
            moods: Array.isArray(raw.moods) ? raw.moods : [],
            activities: Array.isArray(raw.activities) ? raw.activities : [],
            totalDewdrops: Number(raw.totalDewdrops) || 0,
            lastDewdropDate: String(raw.lastDewdropDate || ''),
            therapyNote: String(raw.therapyNote || '')
        };
    };

    const saveLog = (log) => {
        if (typeof SafeStorage === 'undefined') return;
        if (log.moods.length > 180) log.moods = log.moods.slice(0, 180);
        if (log.activities.length > 260) log.activities = log.activities.slice(0, 260);
        SafeStorage.setJSON(LOG_KEY, log);
    };

    // Gently nourish the Dough Spirit Pet in animals.js whenever the user tends to themselves anywhere!
    // If the user has not visited Dough Nursery yet, safely bank the warm dewdrops until their first seed hatches.
    const nourishDoughPet = (dewdrops, labelZh, labelEn) => {
        if (typeof SafeStorage === 'undefined' || dewdrops <= 0) return;
        const xpGain = Math.min(35, Math.max(5, Math.round(dewdrops * 6)));
        const joyGain = Math.min(8, dewdrops * 2);
        const td = todayStr();
        const pet = SafeStorage.getJSON(DOUGH_KEY, null);
        if (!pet || typeof pet.xp !== 'number') {
            const pending = SafeStorage.getJSON(DOUGH_PENDING_KEY, { xp: 0, bond: 0, joy: 0, diary: [] }) || { xp: 0, bond: 0, joy: 0, diary: [] };
            pending.xp = Math.min(400, (Number(pending.xp) || 0) + xpGain);
            pending.bond = Math.min(100, (Number(pending.bond) || 0) + 1);
            pending.joy = Math.min(30, (Number(pending.joy) || 0) + joyGain);
            if (!Array.isArray(pending.diary)) pending.diary = [];
            if (labelZh) {
                pending.diary.unshift({
                    date: td,
                    zh: `收到來自「${labelZh}」的暖光露水，小麵糰暖呼呼地長大了一點！`,
                    en: `Received warm dewdrops from "${labelEn || labelZh}"—your Dough Spirit grew a little cozier!`
                });
                if (pending.diary.length > 15) pending.diary.pop();
            }
            SafeStorage.setJSON(DOUGH_PENDING_KEY, pending);
            return;
        }
        pet.xp = (pet.xp || 0) + xpGain;
        pet.joy = Math.min(100, (pet.joy || 70) + joyGain);
        pet.bond = Math.min(999, (pet.bond || 10) + 1);
        if (!Array.isArray(pet.daysVisited)) pet.daysVisited = [td];
        if (!pet.daysVisited.includes(td)) pet.daysVisited.push(td);
        if (Array.isArray(pet.diary) && labelZh) {
            const last = pet.diary[0];
            if (!last || last.date !== td || last.zh !== `收到來自「${labelZh}」的暖光露水，小麵糰暖呼呼地長大了一點！`) {
                pet.diary.unshift({
                    date: td,
                    zh: `收到來自「${labelZh}」的暖光露水，小麵糰暖呼呼地長大了一點！`,
                    en: `Received warm dewdrops from "${labelEn || labelZh}"—your Dough Spirit grew a little cozier!`
                });
                if (pet.diary.length > 40) pet.diary.pop();
            }
        }
        SafeStorage.setJSON(DOUGH_KEY, pet);
    };

    const getHiddenRooms = () => {
        if (typeof SafeStorage === 'undefined') return [];
        const raw = SafeStorage.getJSON(HIDDEN_ROOMS_KEY, []);
        return Array.isArray(raw) ? raw.filter((id) => typeof id === 'string' && id !== 'sos') : [];
    };

    const setHiddenRooms = (ids) => {
        const clean = [...new Set((Array.isArray(ids) ? ids : []).filter((id) => typeof id === 'string' && id !== 'sos'))];
        if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON(HIDDEN_ROOMS_KEY, clean);
        if (typeof window.updateResults === 'function') window.updateResults();
        renderHomePulse();
        return clean;
    };

    const isRoomHidden = (featureId) => {
        if (!featureId || featureId === 'sos') return false;
        return getHiddenRooms().includes(featureId);
    };

    let toastTimer = null;
    const showDewdropToast = (dewdrops, labelZh, labelEn) => {
        if (typeof document === 'undefined' || !document.body) return;
        let el = document.getElementById('safe-dewdrop-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'safe-dewdrop-toast';
            el.className = 'safe-dewdrop-toast';
            el.setAttribute('role', 'status');
            el.setAttribute('aria-live', 'polite');
            document.body.appendChild(el);
        }
        const safeLbl = typeof escapeHTML === 'function' ? escapeHTML(L(labelZh, labelEn || labelZh)) : L(labelZh, labelEn || labelZh);
        el.innerHTML = `${ico('droplet', 15)} <span>${L(`+${dewdrops} 暖光露水 · ${safeLbl}，小麵糰也一起吸收了溫暖`, `+${dewdrops} Warm Dewdrops · ${safeLbl} nourished your Dough`)}</span>`;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { el.classList.remove('show'); }, 3200);
    };

    const recordMood = (moodId) => {
        if (!MOOD_META[moodId]) return;
        const log = loadLog();
        const now = Date.now();
        const td = todayStr();
        const latest = log.moods[0];
        // Avoid spamming duplicates within 20 minutes for the exact same mood
        if (latest && latest.moodId === moodId && (now - latest.ts) < 20 * 60 * 1000) {
            renderHomePulse();
            return;
        }
        log.moods.unshift({ ts: now, date: td, moodId });
        if (log.lastDewdropDate !== td) {
            log.totalDewdrops += 1;
            log.lastDewdropDate = td;
            nourishDoughPet(1, '心情天氣打卡', 'Mood Check-In');
        }
        saveLog(log);
        renderHomePulse();
    };

    const recordActivity = ({ featureId, labelZh = '', labelEn = '', pre = null, post = null, dewdrops = 2, note = '', silent = false } = {}) => {
        if (!featureId) return;
        const log = loadLog();
        const now = Date.now();
        const td = todayStr();
        const preNum = typeof pre === 'number' && Number.isFinite(pre) ? pre : null;
        const postNum = typeof post === 'number' && Number.isFinite(post) ? post : null;
        const delta = (preNum !== null && postNum !== null) ? Number((preNum - postNum).toFixed(1)) : null;
        const gain = Math.max(0, Math.min(10, Number(dewdrops) || 0));

        log.activities.unshift({
            ts: now,
            date: td,
            featureId,
            labelZh: labelZh || featureId,
            labelEn: labelEn || labelZh || featureId,
            pre: preNum,
            post: postNum,
            delta,
            dewdrops: gain,
            note: String(note || '').slice(0, 140)
        });
        log.totalDewdrops += gain;
        log.lastDewdropDate = td;
        saveLog(log);
        if (gain > 0) nourishDoughPet(gain, labelZh || featureId, labelEn || labelZh || featureId);
        renderHomePulse();
        if (!silent && gain > 0) showDewdropToast(gain, labelZh || featureId, labelEn || labelZh || featureId);
    };

    const getContextualMemoryLine = () => {
        const log = loadLog();
        const latestAct = log.activities[0];
        const latestMood = log.moods[0];
        const td = todayStr();
        if (latestAct && latestAct.date === td) {
            const lbl = L(latestAct.labelZh, latestAct.labelEn);
            return L(`今天已經溫柔完成「${lbl}」，你正好好照顧著自己。`, `You already paused for "${lbl}" today—gentle care counts.`);
        }
        if (latestAct) {
            const lbl = L(latestAct.labelZh, latestAct.labelEn);
            return L(`上次陪你度過的是「${lbl}」，今天也照自己的步調來吧。`, `Last time "${lbl}" kept you company—go at your own pace today.`);
        }
        if (latestMood && MOOD_META[latestMood.moodId]) {
            const m = MOOD_META[latestMood.moodId];
            return L(`記得你最近記錄過「${m.zh}」，今天心裡的天氣好一點了嗎？`, `You recently noted "${m.en}"—how does your inner weather feel today?`);
        }
        return L('每次呼吸、抽卡或微小行動，都會化作暖光露水滋養你的麵糰夥伴。', 'Every breath, DBT skill, or tiny step turns into warm dewdrops for your Dough companion.');
    };

    const getFeatureName = (fid) => {
        if (typeof featuresDB !== 'undefined' && Array.isArray(featuresDB)) {
            const f = featuresDB.find((x) => x.id === fid);
            if (f) return L(f.name, f.nameEn || f.name);
        }
        return fid;
    };

    const computeStats = (days = 14) => {
        const log = loadLog();
        const cutoff = Date.now() - days * 86400000;
        const recentMoods = log.moods.filter((m) => m.ts >= cutoff);
        const recentActs = log.activities.filter((a) => a.ts >= cutoff);

        // Build calendar day cells (DST-safe noon local date arithmetic)
        const dayCells = [];
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setHours(12, 0, 0, 0);
            d.setDate(d.getDate() - i);
            const key = todayStr(d);
            const moodHit = recentMoods.find((m) => m.date === key);
            const actCount = recentActs.filter((a) => a.date === key).length;
            dayCells.push({
                date: key,
                short: `${d.getMonth() + 1}/${d.getDate()}`,
                moodId: moodHit ? moodHit.moodId : null,
                actCount
            });
        }

        // Normalize relief scales (Questions uses 0-10, Breathing uses 1-5 -> unify to 0-5 scale)
        const normRelief = (a) => {
            if (typeof a.pre !== 'number' || typeof a.post !== 'number') return null;
            const scale = (a.featureId === 'questions' || a.pre > 5 || a.post > 5) ? 0.5 : 1;
            const pre = Number((a.pre * scale).toFixed(2));
            const post = Number((a.post * scale).toFixed(2));
            return { pre, post, delta: Number((pre - post).toFixed(2)) };
        };

        const hiddenSet = new Set(getHiddenRooms());
        const visibleActs = recentActs.filter((a) => !hiddenSet.has(a.featureId) || a.featureId === 'sos');

        // Rank Top Calming Formula (respects user's Room Safety hidden list)
        const byFeature = new Map();
        visibleActs.forEach((a) => {
            const cur = byFeature.get(a.featureId) || { featureId: a.featureId, count: 0, deltas: [], lastTs: 0 };
            cur.count++;
            const nr = normRelief(a);
            if (nr) cur.deltas.push(nr.delta);
            else if (typeof a.delta === 'number') cur.deltas.push(a.delta);
            if (a.ts > cur.lastTs) cur.lastTs = a.ts;
            byFeature.set(a.featureId, cur);
        });
        const formula = [...byFeature.values()]
            .map((it) => {
                const avgRelief = it.deltas.length ? it.deltas.reduce((s, v) => s + v, 0) / it.deltas.length : null;
                const score = it.count * 1.4 + (avgRelief !== null ? avgRelief * 2.6 : 0);
                return { ...it, avgRelief, score };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 4);

        const reliefSeries = recentActs
            .map((a) => {
                const nr = normRelief(a);
                return nr ? { ...a, pre: nr.pre, post: nr.post, delta: nr.delta } : null;
            })
            .filter(Boolean)
            .slice(0, 12)
            .reverse();

        const avgDeltaNum = reliefSeries.length
            ? (reliefSeries.reduce((s, a) => s + (a.pre - a.post), 0) / reliefSeries.length)
            : null;
        const avgDeltaAll = avgDeltaNum !== null ? avgDeltaNum.toFixed(1) : null;

        const activeDaySet = new Set([...recentMoods.map((m) => m.date), ...recentActs.map((a) => a.date)]);

        // Cross-feature real counts from SafeStorage (read canonical safeSpaceWorryJarV2 with legacy fallback)
        const dbtBinder = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON('safeSpaceDbtBinderV1', {}) : {};
        const dbtPracticedCount = Object.values(dbtBinder.practiced || {}).reduce((s, n) => s + (Number(n) || 0), 0);
        const terrariumPlants = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON('safeSpaceTerrariumPlants', []) : [];
        const worryVault = typeof SafeStorage !== 'undefined'
            ? (SafeStorage.getJSON('safeSpaceWorryJarV2', null) || SafeStorage.getJSON('safeSpaceWorryVaultV2', null))
            : null;
        const worrySolved = (worryVault && worryVault.stats ? (Number(worryVault.stats.dissolved) || 0) + (Number(worryVault.stats.solved) || 0) : 0);

        // Cross-week Mood x Activity x Relief Pairings (strictly match preceding mood <= 6h, or earlier same-day mood; never match a later mood!)
        const pairMap = new Map();
        visibleActs.forEach((a) => {
            let matchedMood = recentMoods.find((m) => m.ts <= a.ts && (a.ts - m.ts) <= 6 * 3600 * 1000);
            if (!matchedMood) {
                matchedMood = recentMoods.find((m) => m.date === a.date && m.ts <= a.ts);
            }
            if (!matchedMood || !MOOD_META[matchedMood.moodId]) return;
            const pk = `${matchedMood.moodId}::${a.featureId}`;
            const cur = pairMap.get(pk) || { moodId: matchedMood.moodId, featureId: a.featureId, count: 0, deltas: [] };
            cur.count++;
            const nr = normRelief(a);
            if (nr) cur.deltas.push(nr.delta);
            else if (typeof a.delta === 'number') cur.deltas.push(a.delta);
            pairMap.set(pk, cur);
        });
        const moodActivityPairs = [...pairMap.values()]
            .map((p) => {
                const avgRelief = p.deltas.length ? p.deltas.reduce((s, v) => s + v, 0) / p.deltas.length : null;
                const score = p.count * 1.5 + (avgRelief !== null ? avgRelief * 3.0 : 0);
                return { ...p, avgRelief, score };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);

        // Week-over-week gentle trend (last 7 days vs prior 7 days)
        const nowTs = Date.now();
        const cur7Acts = log.activities.filter((a) => a.ts >= nowTs - 7 * 86400000).length;
        const prev7Acts = log.activities.filter((a) => a.ts < nowTs - 7 * 86400000 && a.ts >= nowTs - 14 * 86400000).length;
        const cur7Days = new Set(log.activities.filter((a) => a.ts >= nowTs - 7 * 86400000).map((a) => a.date)).size;

        // Peak supportive time-of-day window
        const bucketCounts = { morning: 0, afternoon: 0, evening: 0, night: 0 };
        recentActs.forEach((a) => {
            const h = new Date(a.ts).getHours();
            if (h >= 5 && h < 12) bucketCounts.morning++;
            else if (h >= 12 && h < 18) bucketCounts.afternoon++;
            else if (h >= 18 && h < 22) bucketCounts.evening++;
            else bucketCounts.night++;
        });
        const peakEntry = Object.entries(bucketCounts).sort((a, b) => b[1] - a[1])[0];
        const peakBucket = peakEntry && peakEntry[1] > 0 ? peakEntry[0] : null;

        const personalInsights = [];
        if (moodActivityPairs.length > 0) {
            const top = moodActivityPairs[0];
            const mm = MOOD_META[top.moodId];
            const fname = getFeatureName(top.featureId);
            if (top.avgRelief !== null && top.avgRelief > 0.05) {
                personalInsights.push({
                    icon: 'sparkles',
                    zh: `過去 ${days} 天你在「${mm.zh}」時使用「${fname}」，平均緊繃下降 ${top.avgRelief.toFixed(1)} 分（共 ${top.count} 次）——這是你的專屬降溫配方。`,
                    en: `Over the past ${days} days, using "${fname}" during "${mm.en}" eased tension by ${top.avgRelief.toFixed(1)} pts on average (${top.count}x).`
                });
            } else {
                personalInsights.push({
                    icon: 'heartFilled',
                    zh: `過去 ${days} 天裡，你在「${mm.zh}」時最常點開「${fname}」（共 ${top.count} 次），已慢慢養成屬於你的自我照顧節奏。`,
                    en: `During "${mm.en}" over the past ${days} days, you reached for "${fname}" most (${top.count}x)—a steady personal comfort ritual.`
                });
            }
        }
        if (cur7Acts > 0 || prev7Acts > 0) {
            const diff = cur7Acts - prev7Acts;
            if (diff > 0) {
                personalInsights.push({
                    icon: 'sprout',
                    zh: `最近 7 天共陪伴自己 ${cur7Acts} 次、橫跨 ${cur7Days} 個日子（較前一週多 ${diff} 次），溫室正穩定滋養著你。`,
                    en: `You paused for yourself ${cur7Acts} time(s) across ${cur7Days} day(s) in the last 7 days (+${diff} vs. prior week).`
                });
            } else if (cur7Acts > 0) {
                personalInsights.push({
                    icon: 'sprout',
                    zh: `最近 7 天共陪伴自己 ${cur7Acts} 次（橫跨 ${cur7Days} 天）；步調放慢或單純休息，同樣值得被肯定。`,
                    en: `You checked in ${cur7Acts} time(s) across ${cur7Days} day(s) this week—even quiet rest counts as self-care.`
                });
            }
        }
        if (peakBucket && recentActs.length >= 2) {
            const bucketLabels = {
                morning: { zh: '早晨時段（05:00–12:00）', en: 'mornings (05:00–12:00)' },
                afternoon: { zh: '午後時段（12:00–18:00）', en: 'afternoons (12:00–18:00)' },
                evening: { zh: '傍晚與晚間（18:00–22:00）', en: 'evenings (18:00–22:00)' },
                night: { zh: '深夜安靜時段（22:00–05:00）', en: 'late nights (22:00–05:00)' }
            };
            const bl = bucketLabels[peakBucket];
            personalInsights.push({
                icon: 'moon',
                zh: `你最常在「${bl.zh}」進來充電；可以把最合拍的房間加入首頁收藏，下次一秒就能打開。`,
                en: `You recharge most often during ${bl.en}—star your favorite rooms for one-tap access anytime.`
            });
        }

        return {
            log,
            days,
            recentMoods,
            recentActs,
            dayCells,
            formula,
            moodActivityPairs,
            personalInsights,
            reliefSeries,
            avgDeltaAll,
            avgDeltaNum,
            activeDays: activeDaySet.size,
            dbtPracticedCount,
            bloomCount: Array.isArray(terrariumPlants) ? terrariumPlants.length : 0,
            worrySolved
        };
    };

    const formatReliefKpi = (avgDeltaNum) => {
        if (typeof avgDeltaNum !== 'number' || !Number.isFinite(avgDeltaNum)) return '—';
        if (Math.abs(avgDeltaNum) < 0.05) return '0.0';
        return avgDeltaNum > 0 ? `-${avgDeltaNum.toFixed(1)}` : `+${Math.abs(avgDeltaNum).toFixed(1)}`;
    };

    const renderHomePulse = () => {
        if (typeof document === 'undefined') return;
        const card = document.getElementById('home-sanctuary-card');
        if (!card) return;
        const stats = computeStats(14);
        const todayMood = stats.log.moods.find((m) => m.date === todayStr());
        const moodTag = todayMood && MOOD_META[todayMood.moodId]
            ? `<span class="sp-weather-pill" style="--wp-col:${MOOD_META[todayMood.moodId].color};">${L(MOOD_META[todayMood.moodId].zh, MOOD_META[todayMood.moodId].en)}</span>`
            : `<span class="sp-weather-pill">${L('尚未記錄今日天氣', 'No check-in yet')}</span>`;

        const dewEl = card.querySelector('#sp-dew-count');
        const memEl = card.querySelector('#sp-memory-line');
        const weatherHost = card.querySelector('#sp-today-weather');
        if (dewEl) dewEl.textContent = String(stats.log.totalDewdrops);
        if (memEl) memEl.textContent = getContextualMemoryLine();
        const hdDew = document.getElementById('hd-dew-count');
        const hdMood = document.getElementById('hd-mood-pill');
        if (hdDew) hdDew.textContent = String(stats.log.totalDewdrops);
        if (hdMood) {
            if (todayMood && MOOD_META[todayMood.moodId]) {
                hdMood.textContent = L(MOOD_META[todayMood.moodId].zh, MOOD_META[todayMood.moodId].en);
                hdMood.hidden = false;
            } else {
                hdMood.textContent = '';
                hdMood.hidden = true;
            }
        }
        if (weatherHost) {
            let tierChip = '';
            if (window.SafeMembership) {
                const mst = window.SafeMembership.loadState();
                if (!window.SafeMembership.isProUnlocked()) {
                    tierChip = ` <button type="button" class="sp-weather-pill" id="sp-tier-chip" style="border:none;cursor:pointer;">${L('免費倫理版預覽', 'Free Tier Preview')}</button>`;
                } else if (mst.tier === 'clinic') {
                    tierChip = ` <span class="sp-weather-pill">${L('機構授權通行', 'Clinic Pass')}</span>`;
                }
            }
            weatherHost.innerHTML = moodTag + tierChip;
            const tc = weatherHost.querySelector('#sp-tier-chip');
            if (tc) tc.onclick = () => window.SafeMembership?.openMembershipModal();
        }

        // Respect user's Emotional Safety hidden-room settings on quick triage chips
        card.querySelectorAll('#sp-quick-triage [data-triage-go]').forEach((chip) => {
            chip.style.display = isRoomHidden(chip.dataset.triageGo) ? 'none' : '';
        });

        // Personalized Top-2 Most-Helpful Corners (appears gently once user has real sessions)
        const topHost = card.querySelector('#sp-personal-top');
        if (topHost) {
            const top2 = computeStats(30).formula.filter((f) => !isRoomHidden(f.featureId)).slice(0, 2);
            if (!top2.length) {
                topHost.classList.remove('show');
                topHost.innerHTML = '';
            } else {
                const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));
                topHost.innerHTML = `
                    <span class="sp-pt-lbl">${ico('heartFilled', 12)}<span>${L('最合拍角落：', 'Your Top Calm:')}</span></span>
                    ${top2.map((f) => `<button type="button" class="sp-pt-btn" data-pt-go="${esc(f.featureId)}">${esc(getFeatureName(f.featureId))} <span style="opacity:0.75;">×${f.count}</span></button>`).join('')}
                `;
                topHost.classList.add('show');
                topHost.querySelectorAll('[data-pt-go]').forEach((b) => {
                    b.onclick = () => {
                        const fid = b.dataset.ptGo;
                        if (typeof featuresDB !== 'undefined' && typeof openFeature === 'function') {
                            const feat = featuresDB.find((x) => x.id === fid);
                            if (feat) openFeature(feat);
                        }
                    };
                });
            }
        }
        if (window.SafeNative && typeof window.SafeNative.publishWidgetSnapshot === 'function') {
            window.SafeNative.publishWidgetSnapshot({
                dewdrops: stats.log.totalDewdrops,
                todayMood: todayMood ? todayMood.moodId : null,
                memoryLine: getContextualMemoryLine(),
                updatedAt: Date.now()
            });
        }
    };

    const buildWeeklyGentleLetter = (days = 7) => {
        const stats = computeStats(days);
        const nick = typeof SafeStorage !== 'undefined' ? SafeStorage.getText('safeSpaceName', '').trim() : '';
        const who = nick || L('旅人', 'friend');
        const lateNightCount = stats.recentActs.filter((a) => {
            const h = new Date(a.ts).getHours();
            return h >= 22 || h < 5;
        }).length;
        const moodTally = {};
        stats.recentMoods.forEach((m) => { moodTally[m.moodId] = (moodTally[m.moodId] || 0) + 1; });
        const topMoodEntry = Object.entries(moodTally).sort((a, b) => b[1] - a[1])[0];
        const topMoodMeta = topMoodEntry && MOOD_META[topMoodEntry[0]] ? MOOD_META[topMoodEntry[0]] : null;
        const topFormula = stats.formula[0] || null;
        const topTool = topFormula ? getFeatureName(topFormula.featureId) : '';

        if (!stats.recentActs.length && !stats.recentMoods.length) {
            return {
                title: nick
                    ? L(`給${nick}的一封溫室歡迎短箋`, `A Welcome Note for ${nick}`)
                    : L('給旅人的一封溫室歡迎短箋', 'A Gentle Sanctuary Welcome Note'),
                body: L(
                    `親愛的${who}：\n這間溫室隨時亮著暖燈。你不需要每天打卡，也不用表現得很堅強；只要偶爾覺得累了、想慢下來，進來深呼吸一口或拍拍小麵糰，我就會悄悄幫你記下這份溫柔。`,
                    `Dear ${who},\nThe greenhouse lamp is always on for you. You never have to keep a streak or pretend to be strong—whenever you feel worn down or want a slower breath, just step in and let your Dough Spirit keep you company.`
                ),
                sign: L('— 一直靜靜等你的麵糰精靈', '— Quietly rooting for you, your Dough Spirit')
            };
        }

        const partsZh = [];
        const partsEn = [];
        partsZh.push(`親愛的${who}：`);
        partsEn.push(`Dear ${who},`);

        if (stats.recentActs.length > 0) {
            partsZh.push(`近 ${days} 天裡，你一共為自己停下來了 ${stats.recentActs.length} 次，跨越了 ${stats.activeDays} 個日子。`);
            partsEn.push(`Over the past ${days} days, you paused to care for yourself ${stats.recentActs.length} time(s) across ${stats.activeDays} day(s).`);
        }
        if (lateNightCount > 0) {
            partsZh.push(`其中有 ${lateNightCount} 次是在深夜裡點開平安空間——謝謝你在安靜又孤單的時刻沒有獨自硬撐，而是願意讓自己被溫柔承接。`);
            partsEn.push(`${lateNightCount} of those moments happened late at night—thank you for not carrying quiet hours all alone.`);
        }
        if (topMoodMeta) {
            partsZh.push(`這段時間心裡最常出現的天氣是「${topMoodMeta.zh}」，情緒本就會起霧也會散開，不需要急著把它趕走。`);
            partsEn.push(`Your inner weather most often visited "${topMoodMeta.en}". Feelings naturally gather and clear; there is no rush to chase them away.`);
        }
        if (topTool) {
            const toolDelta = topFormula && topFormula.avgRelief !== null ? topFormula.avgRelief : null;
            const relNoteZh = toolDelta !== null && toolDelta > 0.05
                ? `，而且使用後緊繃平均下降了 ${toolDelta.toFixed(1)} 分`
                : '';
            const relNoteEn = toolDelta !== null && toolDelta > 0.05
                ? `, helping soften tension by an average of ${toolDelta.toFixed(1)} point(s)`
                : '';
            partsZh.push(`「${topTool}」似乎是最合你步調的小角落${relNoteZh}；這些瞬間也都化成了暖光露水，陪著麵糰夥伴一點點長大。`);
            partsEn.push(`"${topTool}" seemed to match your pace best${relNoteEn}, turning every small moment into warm dewdrops for your Dough companion.`);
        }
        partsZh.push('照你今天的力氣慢慢走就好，我一直在這裡。');
        partsEn.push('Go only as fast as today’s energy allows—I will stay right here.');

        return {
            title: L(`近 ${days} 天・麵糰精靈的溫室觀察信`, `${days}-Day Gentle Letter from Your Dough`),
            body: isEn() ? partsEn.join('\n') : partsZh.join('\n'),
            sign: L('— 帶著暖光露水陪伴你的麵糰精靈', '— With warm dewdrops, your Dough Spirit')
        };
    };

    const exportWeeklyLetterPNG = (letter) => {
        if (!window.SafeCanvasExport || !letter) return;
        const c = document.createElement('canvas');
        c.width = 820; c.height = 980;
        const ctx = c.getContext('2d');
        window.SafeCanvasExport.drawFramedCard(ctx, c.width, c.height, {
            bg: '#FDF9F2',
            borderColor: '#7A9F6E',
            doubleFrame: true,
            doughTheme: 'garden',
            kicker: L('SAFE SPACE · 無評斷溫室觀察短箋', 'SAFE SPACE · GENTLE SANCTUARY LETTER'),
            footer: L('100% 本機整理 · 你不需要很完美，也值得被溫柔對待', '100% Local Private Keepsake · Gentle Care Counts')
        });
        ctx.fillStyle = '#4E6B46';
        ctx.font = '800 26px "Zen Maru Gothic", sans-serif';
        const titleLines = window.SafeCanvasExport.wrapLines(ctx, letter.title, 540).slice(0, 2);
        let y = 158;
        titleLines.forEach((tl) => { ctx.fillText(tl, 62, y); y += 34; });
        ctx.fillStyle = '#5C5552';
        ctx.font = '500 22px "Zen Maru Gothic", sans-serif';
        y = Math.max(228, y + 18);
        String(letter.body || '').split('\n').forEach((para) => {
            const wrapped = window.SafeCanvasExport.wrapLines(ctx, para, 694);
            wrapped.forEach((ln) => {
                if (y < 785) { ctx.fillText(ln, 62, y); y += 36; }
            });
            y += 12;
        });
        ctx.save();
        ctx.fillStyle = '#66605C';
        ctx.font = '700 18px "Zen Maru Gothic", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(letter.sign, c.width - 62, Math.min(846, y + 18));
        ctx.restore();
        window.SafeCanvasExport.savePNG(c, `safe-space-letter-${todayStr()}.png`, { title: letter.title });
    };

    const buildReliefSVG = (series) => {
        if (!series || series.length < 2) {
            return `<div class="sh-empty-chart">${ico('wave', 20)}<span>${L('在「呼吸練習」完成前／後測，或於「問句引導」記錄心湖水位 2 次以上，這裡就會繪出你的專屬舒緩曲線。', 'Record Pre/Post tension in Breathing or Mind-Lake levels in Guided Reflections twice to plot your personal relief curve.')}</span></div>`;
        }
        const W = 320, H = 112, padL = 24, padR = 14, padT = 16, padB = 22;
        const maxVal = Math.max(5, ...series.map((s) => Math.max(s.pre, s.post)));
        const xFor = (i) => padL + (i / (series.length - 1)) * (W - padL - padR);
        const yFor = (v) => H - padB - (v / maxVal) * (H - padT - padB);
        const prePts = series.map((s, i) => `${xFor(i).toFixed(1)},${yFor(s.pre).toFixed(1)}`).join(' ');
        const postPts = series.map((s, i) => `${xFor(i).toFixed(1)},${yFor(s.post).toFixed(1)}`).join(' ');
        return `
            <svg class="sh-chart-svg" viewBox="0 0 ${W} ${H}" fill="none" aria-label="${L('練習前後緊繃變化曲線', 'Before and after relief trend')}">
                <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="var(--border-color)" stroke-dasharray="3 3"/>
                <line x1="${padL}" y1="${(H - padB + padT) / 2}" x2="${W - padR}" y2="${(H - padB + padT) / 2}" stroke="var(--border-color)" stroke-dasharray="3 3"/>
                <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--border-color)"/>
                <polyline points="${prePts}" stroke="#D67D68" stroke-width="2" stroke-dasharray="4 3" fill="none" opacity="0.8"/>
                <polyline points="${postPts}" stroke="#7A9F6E" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                ${series.map((s, i) => `
                    <circle cx="${xFor(i).toFixed(1)}" cy="${yFor(s.pre).toFixed(1)}" r="2.8" fill="#D67D68"/>
                    <circle cx="${xFor(i).toFixed(1)}" cy="${yFor(s.post).toFixed(1)}" r="3.6" fill="#7A9F6E" stroke="#FFFFFF" stroke-width="1.2"/>
                `).join('')}
                <text x="${padL}" y="${H - 5}" font-size="9" fill="var(--text-sub)">${typeof escapeHTML === 'function' ? escapeHTML(String(series[0].date || '').slice(5)) : String(series[0].date || '').slice(5)}</text>
                <text x="${W - padR}" y="${H - 5}" text-anchor="end" font-size="9" fill="var(--text-sub)">${typeof escapeHTML === 'function' ? escapeHTML(String(series[series.length - 1].date || '').slice(5)) : String(series[series.length - 1].date || '').slice(5)}</text>
            </svg>
            <div class="sh-legend">
                <span><i style="background:#D67D68;"></i>${L('練習前緊繃', 'Before')}</span>
                <span><i style="background:#7A9F6E;"></i>${L('練習後狀態', 'After')}</span>
            </div>
        `;
    };

    const buildTherapyReportText = (days, includeFlags, customNote) => {
        const stats = computeStats(days);
        const nick = typeof SafeStorage !== 'undefined' ? SafeStorage.getText('safeSpaceName', '').trim() : '';
        const dateLabel = new Date().toLocaleDateString(isEn() ? 'en-US' : 'zh-TW');
        const lines = [];
        lines.push(L(`# 平安空間 · 諮商會談前自我回顧（近 ${days} 天）`, `# Safe Space · Pre-Session Self-Review (Last ${days} Days)`));
        lines.push(L(`整理日期：${dateLabel}${nick ? ` · 旅人：${nick}` : ''}`, `Prepared: ${dateLabel}${nick ? ` · Traveler: ${nick}` : ''}`));
        lines.push('');

        if (customNote && customNote.trim()) {
            lines.push(L('## 這次會談最想聊的事', '## Main Topic I Want to Bring Up'));
            lines.push(customNote.trim());
            lines.push('');
        }

        if (includeFlags.moods) {
            lines.push(L('## 1. 情緒氣象分布', '## 1. Mood Weather Overview'));
            const tally = {};
            stats.recentMoods.forEach((m) => { tally[m.moodId] = (tally[m.moodId] || 0) + 1; });
            const entries = Object.entries(tally).sort((a, b) => b[1] - a[1]);
            if (!entries.length) {
                lines.push(L('- 期間尚無主動心情天氣記錄。', '- No mood weather check-ins logged during this window.'));
            } else {
                entries.forEach(([mid, cnt]) => {
                    const meta = MOOD_META[mid] || { zh: mid, en: mid };
                    lines.push(`- ${L(meta.zh, meta.en)}: ${cnt} ${L('次', 'check-in(s)')}`);
                });
            }
            lines.push('');
        }

        if (includeFlags.formula) {
            lines.push(L('## 2. 最常使用與最有效的安撫方式', '## 2. Most Helpful Self-Soothing Tools'));
            if (!stats.formula.length) {
                lines.push(L('- 尚未累積足夠的跨工具練習紀錄。', '- Not enough practice sessions logged yet.'));
            } else {
                stats.formula.forEach((f, idx) => {
                    let relTxt = '';
                    if (f.avgRelief !== null) {
                        if (f.avgRelief > 0.05) relTxt = L(`（平均緊繃下降 ${f.avgRelief.toFixed(1)} 分）`, ` (avg tension drop: -${f.avgRelief.toFixed(1)})`);
                        else if (f.avgRelief < -0.05) relTxt = L(`（使用後緊繃反而上升 +${Math.abs(f.avgRelief).toFixed(1)} 分，值得會談留意）`, ` (tension rose +${Math.abs(f.avgRelief).toFixed(1)} — note for session)`);
                        else relTxt = L('（前後緊繃持平 0.0 分）', ' (tension unchanged 0.0)');
                    }
                    lines.push(`${idx + 1}. ${getFeatureName(f.featureId)} — ${f.count} ${L('次', 'session(s)')}${relTxt}`);
                });
            }
            if (stats.moodActivityPairs && stats.moodActivityPairs.length) {
                lines.push(L('- 情緒 × 工具配對觀察：', '- Mood x Tool Pairing Observations:'));
                stats.moodActivityPairs.forEach((p) => {
                    const mm = MOOD_META[p.moodId] || { zh: p.moodId, en: p.moodId };
                    const rel = p.avgRelief !== null && p.avgRelief > 0.05
                        ? L(`，平均緊繃下降 ${p.avgRelief.toFixed(1)} 分`, `, avg relief -${p.avgRelief.toFixed(1)} pts`)
                        : '';
                    lines.push(`  · ${L(mm.zh, mm.en)} -> ${getFeatureName(p.featureId)} (${p.count}${L('次', 'x')}${rel})`);
                });
            }
            lines.push('');
        }

        const reportCutoff = Date.now() - days * 86400000;
        const parseTarotKeyTs = (k) => {
            const p = String(k || '').split('_');
            const tail = Number(p[p.length - 1]);
            if (p.length >= 6 && Number.isFinite(tail) && tail > 1000000000000) return tail;
            const y = Number(p[2]) || 0, m = Number(p[3]) || 1, d = Number(p[4]) || 1;
            return y ? Date.UTC(y, Math.max(0, m - 1), d, 12) : 0;
        };

        if (includeFlags.dbt) {
            lines.push(L('## 3. DBT 技能練習與收藏', '## 3. DBT Skills Practiced & Bookmarked'));
            const binder = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON('safeSpaceDbtBinderV1', {}) : {};
            const pracEntries = Object.entries(binder.practiced || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 6);
            const dbtBank = window.SafeData && window.SafeData.get('dbt_cards');
            const cards = (dbtBank && dbtBank.cards) || [];
            if (!pracEntries.length) {
                lines.push(L('- 尚無 DBT 練習打卡紀錄。', '- No DBT practice counts logged yet.'));
            } else {
                pracEntries.forEach(([cid, cnt]) => {
                    const c = cards.find((x) => String(x.id) === String(cid));
                    const title = c ? L(c.title, c.titleEn) : `#${cid}`;
                    lines.push(`- ${title}: ${cnt} ${L('次（累計）', 'x (cumulative)')}`);
                });
            }
            const ws = binder.worksheets && typeof binder.worksheets === 'object'
                ? Object.values(binder.worksheets).filter((e) => !e || !e.updatedAt || Number(e.updatedAt) >= reportCutoff)
                : [];
            if (ws.length) {
                lines.push(L(`- 近 ${days} 天 DBT 工作單重點摘錄：`, `- DBT Worksheet Highlights (past ${days}d):`));
                ws.slice(0, 3).forEach((entry) => {
                    if (entry && entry.summary) lines.push(`  · [${entry.cardTitle || 'DBT'}] ${String(entry.summary).slice(0, 90)}`);
                });
            }
            lines.push('');
        }

        if (includeFlags.worries) {
            lines.push(L('## 4. 煩惱寄放與釋放回顧', '## 4. Worry Jar Themes & Releases'));
            const vault = typeof SafeStorage !== 'undefined'
                ? (SafeStorage.getJSON('safeSpaceWorryJarV2', null) || SafeStorage.getJSON('safeSpaceWorryVaultV2', null))
                : null;
            const activeWorries = [];
            if (vault && vault.jars) {
                const jarList = Array.isArray(vault.jars) ? vault.jars : Object.values(vault.jars);
                jarList.forEach((j) => {
                    if (j && Array.isArray(j.worries)) {
                        j.worries.forEach((w) => {
                            if (w && w.text && (!w.createdAt || Number(w.createdAt) >= reportCutoff)) activeWorries.push(w.text);
                        });
                    }
                });
            }
            lines.push(L(`- 累計已化解煩惱：${stats.worrySolved} 件；近 ${days} 天內寄放中：${activeWorries.length} 件`, `- Total worries resolved: ${stats.worrySolved}; Stored in past ${days}d: ${activeWorries.length}`));
            activeWorries.slice(0, 4).forEach((t) => lines.push(`  · ${String(t).slice(0, 80)}`));
            lines.push('');
        }

        if (includeFlags.reflections) {
            lines.push(L('## 5. 自我對話與塔羅日記摘錄', '## 5. Reflection & Journal Highlights'));
            const qLogs = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON('safeSpaceQuestionsLogs', []) : [];
            const recentQ = (Array.isArray(qLogs) ? qLogs : []).filter((q) => {
                if (!q) return false;
                const ts = Number(q.ts) || (q.date ? Date.parse(String(q.date).replace(/\//g, '-')) : 0);
                return !ts || ts >= reportCutoff;
            }).slice(0, 3);
            const tarotKeys = typeof SafeStorage !== 'undefined'
                ? SafeStorage.keys('tarot_journal_')
                    .filter((k) => { const t = parseTarotKeyTs(k); return !t || t >= reportCutoff; })
                    .sort((a, b) => parseTarotKeyTs(b) - parseTarotKeyTs(a))
                    .slice(0, 3)
                : [];
            if (!recentQ.length && !tarotKeys.length) {
                lines.push(L('- 尚無問句引導或塔羅日記紀錄。', '- No guided reflection or tarot journal logs yet.'));
            } else {
                recentQ.forEach((q) => {
                    const firstAns = (q.items && q.items.find((x) => x.a && !x.a.includes('留白') && !x.a.includes('left blank')))?.a || '';
                    lines.push(`- [${q.date}] ${q.routeTitle}${firstAns ? `: ${firstAns.slice(0, 75)}` : ''}`);
                });
                tarotKeys.forEach((tk) => {
                    const raw = SafeStorage.getText(tk, '');
                    if (!raw) return;
                    let txt = raw;
                    try { const p = JSON.parse(raw); if (p && typeof p === 'object') txt = p.text || ''; } catch (e) {}
                    if (txt && txt.trim()) {
                        const parts = tk.split('_');
                        const ds = `${parts[2]}/${parts[3]}/${parts[4]}`;
                        lines.push(`- [${ds}] ${L('塔羅日記', 'Tarot Journal')}: ${txt.trim().slice(0, 75)}`);
                    }
                });
            }
            lines.push('');
        }

        lines.push(L('> 本報告由「平安空間」於本機私密整理，僅供個人覺察與專業會談參考，不構成醫療診斷。', '> Generated privately on-device by Safe Space for personal reflection and therapy prep; not a clinical diagnosis.'));
        return lines.join('\n');
    };

    const exportSummaryPNG = (days, customNote) => {
        if (!window.SafeCanvasExport) return;
        const stats = computeStats(days);
        const c = document.createElement('canvas');
        c.width = 860; c.height = 1080;
        const ctx = c.getContext('2d');
        window.SafeCanvasExport.drawFramedCard(ctx, c.width, c.height, {
            bg: '#FCFAF7',
            borderColor: '#7A9F6E',
            doubleFrame: true,
            doughTheme: 'garden',
            kicker: L(`SAFE SPACE · 近 ${days} 天心靈溫室回顧`, `SAFE SPACE · ${days}-DAY SANCTUARY REVIEW`),
            footer: L('100% 本機隱私整理 · 照顧自己是一件溫柔的練習', '100% Private Local Reflection · Gentle Care Counts')
        });

        ctx.fillStyle = '#5C5552';
        ctx.font = '800 32px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('我的自我照顧脈動', 'My Self-Care Pulse'), 64, 152);

        ctx.fillStyle = '#756E6A';
        ctx.font = '600 18px "Zen Maru Gothic", sans-serif';
        ctx.fillText(new Date().toLocaleDateString(isEn() ? 'en-US' : 'zh-TW'), 64, 186);

        const kpis = [
            [L('累積暖光露水', 'Warm Dewdrops'), `${stats.log.totalDewdrops}`],
            [L(`近 ${days} 天陪伴`, `${days}d Sessions`), `${stats.recentActs.length}`],
            [L('平均緊繃下降', 'Avg Relief'), formatReliefKpi(stats.avgDeltaNum)],
            [L('生態瓶綻放', 'Blooms Grown'), `${stats.bloomCount}`]
        ];
        kpis.forEach(([lbl, val], idx) => {
            const x = 64 + (idx % 2) * 372;
            const y = 218 + Math.floor(idx / 2) * 108;
            ctx.fillStyle = '#F3F7F1';
            ctx.beginPath(); ctx.roundRect(x, y, 352, 92, 18); ctx.fill();
            ctx.fillStyle = '#756E6A'; ctx.font = '700 17px "Zen Maru Gothic", sans-serif';
            ctx.fillText(lbl, x + 22, y + 34);
            ctx.fillStyle = '#58754F'; ctx.font = '900 30px "Zen Maru Gothic", sans-serif';
            ctx.fillText(val, x + 22, y + 74);
        });

        let y = 468;
        ctx.fillStyle = '#58754F'; ctx.font = '800 22px "Zen Maru Gothic", sans-serif';
        ctx.fillText(L('對我最有效的安撫配方', 'My Top Calming Formula'), 64, y);
        y += 38;
        ctx.fillStyle = '#5C5552'; ctx.font = '600 19px "Zen Maru Gothic", sans-serif';
        if (!stats.formula.length) {
            ctx.fillText(L('持續體驗任一放鬆角落，系統會為你記下最合拍的安撫方式。', 'Use any calming corner and your top formula will appear here.'), 64, y);
            y += 42;
        } else {
            stats.formula.forEach((f, i) => {
                const rel = f.avgRelief !== null ? L(`（平均舒緩 ${f.avgRelief.toFixed(1)} 分）`, ` (avg relief ${f.avgRelief.toFixed(1)})`) : '';
                ctx.fillText(`${i + 1}. ${getFeatureName(f.featureId)} · ${f.count} ${L('次', 'x')}${rel}`, 64, y);
                y += 36;
            });
        }

        if (customNote && customNote.trim()) {
            y += 26;
            ctx.fillStyle = '#D67D68'; ctx.font = '800 22px "Zen Maru Gothic", sans-serif';
            ctx.fillText(L('會談備忘與心聲', 'Session Note'), 64, y);
            y += 36;
            ctx.fillStyle = '#5C5552'; ctx.font = '500 19px "Zen Maru Gothic", sans-serif';
            const wrapped = window.SafeCanvasExport.wrapLines(ctx, customNote.trim(), 732).slice(0, 7);
            wrapped.forEach((ln) => { ctx.fillText(ln, 64, y); y += 32; });
        }

        window.SafeCanvasExport.savePNG(c, `safe-space-review-${Date.now()}.png`, {
            title: L('心靈溫室回顧卡', 'Sanctuary Review Card')
        });
    };

    const printCleanReport = (markdownText) => {
        let printHost = document.getElementById('safe-print-sheet');
        if (!printHost) {
            printHost = document.createElement('div');
            printHost.id = 'safe-print-sheet';
            printHost.className = 'safe-print-sheet';
            document.body.appendChild(printHost);
        }
        const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));
        const rawLines = String(markdownText || '').replace(/\r\n/g, '\n').split('\n');
        const out = [];
        let inSec = false;
        let inHead = false;
        let headMeta = [];
        const closeHead = () => {
            if (!inHead) return;
            out.push(`<div class="sps-meta">${headMeta.map(esc).join(' · ')}</div></header>`);
            inHead = false;
            headMeta = [];
        };
        const closeSec = () => {
            if (!inSec) return;
            out.push('</section>');
            inSec = false;
        };
        rawLines.forEach((rawLn) => {
            const ln = rawLn.trim();
            if (!ln) { closeHead(); return; }
            if (ln.startsWith('# ')) {
                closeHead(); closeSec();
                out.push(`<header class="sps-head"><div class="sps-kicker">SAFE SPACE · ${L('心靈溫室私密會談回顧', 'CONFIDENTIAL THERAPY PREP SHEET')}</div><h1>${esc(ln.slice(2))}</h1>`);
                inHead = true;
            } else if (ln.startsWith('## ')) {
                closeHead(); closeSec();
                out.push(`<section class="sps-sec"><h2>${esc(ln.slice(3))}</h2>`);
                inSec = true;
            } else if (ln.startsWith('> ')) {
                closeHead(); closeSec();
                out.push(`<footer class="sps-foot">${esc(ln.slice(2))}</footer>`);
            } else if (inHead) {
                headMeta.push(ln);
            } else {
                if (!inSec) { out.push('<section class="sps-sec">'); inSec = true; }
                out.push(`<p>${esc(rawLn)}</p>`);
            }
        });
        closeHead(); closeSec();
        printHost.innerHTML = `<div class="sps-frame">${out.join('')}</div>`;
        if (typeof window.print === 'function') {
            document.documentElement.classList.add('printing-therapy-report');
            document.body.classList.add('printing-therapy-report');
            let cleaned = false;
            const mql = typeof window.matchMedia === 'function' ? window.matchMedia('print') : null;
            const onMediaChange = (e) => { if (!e.matches) cleanupPrint(); };
            const cleanupPrint = () => {
                if (cleaned) return;
                cleaned = true;
                document.documentElement.classList.remove('printing-therapy-report');
                document.body.classList.remove('printing-therapy-report');
                window.removeEventListener('afterprint', cleanupPrint);
                if (mql && typeof mql.removeEventListener === 'function') mql.removeEventListener('change', onMediaChange);
            };
            window.addEventListener('afterprint', cleanupPrint);
            if (mql && typeof mql.addEventListener === 'function') mql.addEventListener('change', onMediaChange);
            try {
                window.print();
            } catch (e) {
                cleanupPrint();
            }
        }
    };

    const openDashboard = (initialTab = 'insights') => {
        if (typeof document === 'undefined' || !document.body) return;
        const existing = document.getElementById('safe-sanctuary-modal');
        if (existing) {
            if (typeof existing._safeClose === 'function') existing._safeClose();
            else existing.remove();
        }

        let state = {
            tab: initialTab === 'therapy' ? 'therapy' : 'insights',
            days: 14,
            inc: { moods: true, formula: true, dbt: true, worries: true, reflections: true },
            note: loadLog().therapyNote || ''
        };

        const ov = document.createElement('div');
        ov.id = 'safe-sanctuary-modal';
        ov.className = 'safe-hub-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', L('心靈洞察與諮商回顧', 'Sanctuary Insights & Therapy Prep'));

        let releaseTrap = null;
        const close = () => {
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (ov.parentNode) ov.remove();
        };
        ov._safeClose = close;

        const ensureDbtBankForTherapy = () => {
            if (window.SafeData && !window.SafeData.has('dbt_cards')) {
                window.SafeData.load('dbt_cards', './js/data/dbt-cards-bank.json')
                    .then(() => {
                        if (!document.body.contains(ov) || state.tab !== 'therapy') return;
                        // Update only preview text so we never clobber user focus/caret inside #sh-therapy-note
                        const pre = ov.querySelector('#sh-report-pre');
                        if (pre) pre.textContent = buildTherapyReportText(state.days, state.inc, state.note);
                    })
                    .catch(() => {});
            }
        };

        const render = () => {
            if (state.tab === 'therapy') ensureDbtBankForTherapy();
            const stats = computeStats(state.days);
            const reportText = buildTherapyReportText(state.days, state.inc, state.note);

            ov.innerHTML = `
                <div class="safe-hub-card">
                    <div class="safe-hub-head">
                        <div style="display:flex;align-items:center;gap:8px;">
                            ${ico('sparkles', 18)}
                            <strong>${L('我的心靈溫室洞察', 'My Sanctuary Insights')}</strong>
                        </div>
                        <button type="button" class="safe-hub-close" id="sh-close" aria-label="${L('關閉', 'Close')}">${ico('close', 16)}</button>
                    </div>
                    <div class="safe-hub-tabs">
                        <button type="button" class="safe-hub-tab ${state.tab === 'insights' ? 'active' : ''}" data-shtab="insights">${ico('sun', 14)} <span>${L('情緒氣象與配方', 'Mood & Formula')}</span></button>
                        <button type="button" class="safe-hub-tab ${state.tab === 'therapy' ? 'active' : ''}" data-shtab="therapy">${ico('book', 14)} <span>${L('諮商前 1 分鐘回顧', 'Therapy Prep')}</span></button>
                    </div>
                    <div class="safe-hub-body">
                        <div class="safe-hub-range">
                            <span>${L('統計區間：', 'Window:')}</span>
                            ${[7, 14, 30].map((d) => `<button type="button" class="sh-range-chip ${state.days === d ? 'active' : ''}" data-shdays="${d}">${d}${L(' 天', 'd')}</button>`).join('')}
                        </div>
                        ${state.tab === 'insights' ? (() => {
                            const letter = buildWeeklyGentleLetter(state.days);
                            const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));
                            return `
                            <div class="sh-letter-card">
                                <div class="sh-letter-head">
                                    <span style="display:inline-flex;align-items:center;gap:6px;">${ico('mail', 15)} <strong>${esc(letter.title)}</strong></span>
                                    <div style="display:inline-flex;gap:5px;">
                                        <button type="button" class="sh-range-chip" id="sh-letter-copy">${ico('copy', 12)} ${L('複製', 'Copy')}</button>
                                        <button type="button" class="sh-range-chip" id="sh-letter-png">${ico('camera', 12)} ${L('存圖卡', 'PNG')}</button>
                                    </div>
                                </div>
                                <div class="sh-letter-body">${esc(letter.body)}</div>
                                <div class="sh-letter-sign">${esc(letter.sign)}</div>
                            </div>

                            <div class="sh-kpi-grid">
                                <div class="sh-kpi"><span class="sh-kpi-lbl">${L('暖光露水', 'Dewdrops')}</span><strong>${stats.log.totalDewdrops}</strong></div>
                                <div class="sh-kpi"><span class="sh-kpi-lbl">${L('陪伴次數', 'Sessions')}</span><strong>${stats.recentActs.length}</strong></div>
                                <div class="sh-kpi"><span class="sh-kpi-lbl">${L('平均舒緩', 'Avg Relief')}</span><strong>${formatReliefKpi(stats.avgDeltaNum)}</strong></div>
                                <div class="sh-kpi"><span class="sh-kpi-lbl">${L('溫室花朵', 'Blooms')}</span><strong>${stats.bloomCount}</strong></div>
                            </div>

                            <div class="sh-section">
                                <h4>${ico('calendar', 14)} <span>${L(`近 ${state.days} 天情緒氣象日曆`, `${state.days}-Day Mood Weather Calendar`)}</span></h4>
                                <div class="sh-cal-grid">
                                    ${stats.dayCells.map((c) => {
                                        const m = c.moodId ? MOOD_META[c.moodId] : null;
                                        return `<div class="sh-cal-cell" title="${c.date}${m ? ` · ${L(m.zh, m.en)}` : ''}${c.actCount ? ` · ${c.actCount}${L('次照顧', ' act')}` : ''}">
                                            <span class="sh-cal-dot" style="background:${m ? m.color : 'var(--border-color)'};${c.actCount ? 'box-shadow:0 0 0 2px rgba(122,159,110,0.45);' : ''}"></span>
                                            <span class="sh-cal-lbl">${c.short}</span>
                                        </div>`;
                                    }).join('')}
                                </div>
                                <div class="sh-mood-legend">
                                    ${Object.entries(MOOD_META).map(([, m]) => `<span><i style="background:${m.color};"></i>${L(m.zh, m.en)}</span>`).join('')}
                                </div>
                            </div>

                            <div class="sh-section">
                                <h4>${ico('wave', 14)} <span>${L('練習前後緊繃舒緩曲線', 'Before vs After Relief Trend')}</span></h4>
                                ${buildReliefSVG(stats.reliefSeries)}
                            </div>

                            <div class="sh-section">
                                <h4>${ico('sparkles', 14)} <span>${L('跨週情緒 × 工具個人化洞見', 'Personal Cross-Week Insights')}</span></h4>
                                ${stats.personalInsights && stats.personalInsights.length ? `
                                    <div class="sh-insight-list">
                                        ${stats.personalInsights.map((ins) => `
                                            <div class="sh-insight-item">
                                                <span class="sh-insight-ico">${ico(ins.icon || 'sparkles', 14)}</span>
                                                <span>${esc(L(ins.zh, ins.en))}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : `<div class="sh-empty-chart">${ico('sprout', 18)}<span>${L('在首頁點選心情天氣，再進入任一放鬆空間練習後，系統就會自動分析哪種工具在什麼心情下對你最有效！', 'Log your mood weather and try a room—we will automatically surface which tools soothe each mood best!')}</span></div>`}
                            </div>

                            <div class="sh-section">
                                <h4>${ico('heartFilled', 14)} <span>${L('對我最有效的安撫配方', 'My Top Calming Formula')}</span></h4>
                                ${stats.formula.length ? `
                                    <div class="sh-formula-list">
                                        ${stats.formula.map((f, idx) => `
                                            <div class="sh-formula-row">
                                                <div>
                                                    <div style="font-weight:800;font-size:0.88rem;">#${idx + 1} ${typeof escapeHTML === 'function' ? escapeHTML(getFeatureName(f.featureId)) : getFeatureName(f.featureId)}</div>
                                                    <div style="font-size:0.74rem;color:var(--text-sub);">${f.count} ${L('次溫柔陪伴', 'sessions')}${f.avgRelief !== null ? (f.avgRelief < -0.05 ? L(` · 緊繃上升 +${Math.abs(f.avgRelief).toFixed(1)} 分`, ` · tension +${Math.abs(f.avgRelief).toFixed(1)}`) : L(` · 平均舒緩 ${f.avgRelief.toFixed(1)} 分`, ` · avg relief ${f.avgRelief.toFixed(1)}`)) : ''}</div>
                                                </div>
                                                <button type="button" class="sh-launch-btn" data-shgo="${typeof escapeHTML === 'function' ? escapeHTML(f.featureId) : f.featureId}">${L('去使用', 'Open')}</button>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : `<div class="sh-empty-chart">${ico('sprout', 18)}<span>${L('開始使用呼吸、DBT 卡、微小成就或問句後，系統會自動幫你找出最合拍的個人安撫配方！', 'Try Breathing, DBT Cards, Tiny Blooms, or Guided Reflections—your personal calming formula will appear automatically!')}</span></div>`}
                            </div>
                        `; })() : `
                            <div class="sh-section">
                                <h4>${ico('pencil', 14)} <span>${L('這次會談最想聊的一件事（選填）', 'One thing I want to bring up (optional)')}</span></h4>
                                <textarea id="sh-therapy-note" class="sh-textarea" placeholder="${L('例如：這週晚上比較難入睡，想討論職場界線與情緒降溫方法…', 'e.g., Sleep felt fragmented this week; want to unpack work boundaries…')}">${typeof escapeHTML === 'function' ? escapeHTML(state.note) : state.note}</textarea>
                            </div>
                            <div class="sh-section">
                                <h4>${ico('lock', 14)} <span>${L('自訂匯出隱私項目', 'Choose What to Include')}</span></h4>
                                <div class="sh-check-row">
                                    ${[
                                        ['moods', L('情緒氣象', 'Moods')],
                                        ['formula', L('有效安撫配方', 'Top Formula')],
                                        ['dbt', L('DBT 練習', 'DBT Skills')],
                                        ['worries', L('煩惱主題', 'Worries')],
                                        ['reflections', L('對話摘錄', 'Reflections')]
                                    ].map(([k, lbl]) => `
                                        <label class="sh-chk-pill"><input type="checkbox" data-shinc="${k}" ${state.inc[k] ? 'checked' : ''}><span>${lbl}</span></label>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="sh-section">
                                <h4>${ico('book', 14)} <span>${L('報告預覽（100% 本機生成）', 'Private Report Preview')}</span></h4>
                                <pre class="sh-preview-pre" id="sh-report-pre">${typeof escapeHTML === 'function' ? escapeHTML(reportText) : reportText}</pre>
                                <div class="sh-export-bar">
                                    <button type="button" class="sh-act-btn primary" id="sh-btn-print">${ico('book', 14)} <span>${L('列印 / 存 PDF', 'Print / PDF')}</span></button>
                                    <button type="button" class="sh-act-btn" id="sh-btn-copy">${ico('copy', 14)} <span>${L('複製文字', 'Copy Text')}</span></button>
                                    <button type="button" class="sh-act-btn" id="sh-btn-md">${ico('download', 14)} <span>${L('下載 .md', 'Download .md')}</span></button>
                                    <button type="button" class="sh-act-btn" id="sh-btn-png">${ico('camera', 14)} <span>${L('回顧圖卡 PNG', 'Summary PNG')}</span></button>
                                </div>
                                <div id="sh-exp-status" style="font-size:0.76rem;color:var(--primary-dark);min-height:1.2em;margin-top:6px;text-align:center;"></div>
                            </div>
                        `}
                    </div>
                </div>
            `;

            ov.querySelector('#sh-close').onclick = close;
            ov.onclick = (e) => { if (e.target === ov) close(); };
            ov.querySelectorAll('[data-shtab]').forEach((b) => {
                b.onclick = () => { state.tab = b.dataset.shtab; render(); };
            });
            ov.querySelectorAll('[data-shdays]').forEach((b) => {
                b.onclick = () => { state.days = Number(b.dataset.shdays) || 14; render(); };
            });
            ov.querySelectorAll('[data-shgo]').forEach((b) => {
                b.onclick = () => {
                    const fid = b.dataset.shgo;
                    close();
                    if (typeof featuresDB !== 'undefined' && typeof openFeature === 'function') {
                        const feat = featuresDB.find((x) => x.id === fid);
                        if (feat) openFeature(feat);
                    }
                };
            });

            const noteTa = ov.querySelector('#sh-therapy-note');
            if (noteTa) {
                noteTa.addEventListener('input', () => {
                    state.note = noteTa.value;
                    const lg = loadLog();
                    lg.therapyNote = state.note;
                    saveLog(lg);
                    const pre = ov.querySelector('#sh-report-pre');
                    if (pre) pre.textContent = buildTherapyReportText(state.days, state.inc, state.note);
                });
            }
            ov.querySelectorAll('[data-shinc]').forEach((chk) => {
                chk.addEventListener('change', () => {
                    state.inc[chk.dataset.shinc] = chk.checked;
                    const pre = ov.querySelector('#sh-report-pre');
                    if (pre) pre.textContent = buildTherapyReportText(state.days, state.inc, state.note);
                });
            });
            const setSt = (msg) => { const s = ov.querySelector('#sh-exp-status'); if (s) s.textContent = msg; };
            const copyBtn = ov.querySelector('#sh-btn-copy');
            if (copyBtn) {
                copyBtn.onclick = async () => {
                    const txt = buildTherapyReportText(state.days, state.inc, state.note);
                    const ok = window.SafeClipboard ? await window.SafeClipboard.copy(txt) : false;
                    setSt(ok ? L('已複製完整會談回顧文字！', 'Copied full session prep report!') : L('複製失敗，請改用下載 .md', 'Copy failed—use Download .md'));
                };
            }
            const mdBtn = ov.querySelector('#sh-btn-md');
            if (mdBtn) {
                mdBtn.onclick = async () => {
                    const txt = buildTherapyReportText(state.days, state.inc, state.note);
                    const fileName = `safe-space-therapy-prep-${todayStr()}.md`;
                    const ua = (navigator && navigator.userAgent) || '';
                    const isIOSOrWebView = /iPad|iPhone|iPod/i.test(ua) || /(Line|Instagram|FBAN|FBAV|MicroMessenger)/i.test(ua);
                    if (isIOSOrWebView && navigator.share) {
                        try {
                            await navigator.share({ title: L('平安空間會談回顧', 'Safe Space Therapy Prep'), text: txt });
                            setSt(L('已透過系統分享表單匯出回顧！', 'Shared report via system sheet!'));
                            return;
                        } catch (e) {}
                    }
                    const blob = new Blob([txt], { type: 'text/markdown;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = fileName;
                    document.body.appendChild(a); a.click(); a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    if (isIOSOrWebView && window.SafeClipboard) {
                        await window.SafeClipboard.copy(txt);
                        setSt(L('已同步複製全文至剪貼簿（手機瀏覽器若未下載可直接貼上記事本）。', 'Downloaded & copied full text to clipboard for mobile notes.'));
                    } else {
                        setSt(L('已下載 Markdown 筆記檔！', 'Downloaded Markdown summary!'));
                    }
                };
            }
            const printBtn = ov.querySelector('#sh-btn-print');
            if (printBtn) {
                printBtn.onclick = () => {
                    printCleanReport(buildTherapyReportText(state.days, state.inc, state.note));
                    setSt(L('已送出列印／PDF 指令（若手機內建瀏覽器不支援，請改用「複製文字」或「回顧圖卡 PNG」）。', 'Requested Print/PDF (if unsupported in mobile WebView, use Copy Text or Summary PNG).'));
                };
            }
            const pngBtn = ov.querySelector('#sh-btn-png');
            if (pngBtn) {
                pngBtn.onclick = () => exportSummaryPNG(state.days, state.note);
            }
            const ltrCopy = ov.querySelector('#sh-letter-copy');
            if (ltrCopy) {
                ltrCopy.onclick = async () => {
                    const lt = buildWeeklyGentleLetter(state.days);
                    const ok = window.SafeClipboard ? await window.SafeClipboard.copy(`${lt.title}\n\n${lt.body}\n\n${lt.sign}`) : false;
                    ltrCopy.textContent = ok ? L('已複製！', 'Copied!') : L('複製失敗', 'Failed');
                };
            }
            const ltrPng = ov.querySelector('#sh-letter-png');
            if (ltrPng) {
                ltrPng.onclick = () => exportWeeklyLetterPNG(buildWeeklyGentleLetter(state.days));
            }
        };

        render();
        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov, close) : null;
    };

    const openCharterModal = () => {
        if (typeof document === 'undefined' || !document.body) return;
        const existing = document.getElementById('safe-charter-modal');
        if (existing) existing.remove();
        const ov = document.createElement('div');
        ov.id = 'safe-charter-modal';
        ov.className = 'safe-hub-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', L('隱私承諾與臨床免責聲明', 'Privacy Charter & Clinical Notice'));
        ov.innerHTML = `
            <div class="safe-hub-card" style="max-width:480px;">
                <div class="safe-hub-head">
                    <div style="display:flex;align-items:center;gap:8px;">
                        ${ico('shield', 18)}
                        <strong>${L('隱私承諾 · 臨床聲明 · 永續原則', 'Privacy, Clinical Notice & Ethics')}</strong>
                    </div>
                    <button type="button" class="safe-hub-close" id="sc-close" aria-label="${L('關閉', 'Close')}">${ico('close', 16)}</button>
                </div>
                <div class="safe-hub-body" style="line-height:1.75;font-size:0.86rem;">
                    <div class="sh-section">
                        <h4>${ico('lock', 14)} <span>${L('100% 本地優先隱私承諾', '100% Local-First Privacy Charter')}</span></h4>
                        <p style="margin:0;color:var(--text-main);">${L(
                            '平安空間無須註冊帳號、無廣告、無行為追蹤像素。你的心情記錄、DBT 練習、塔羅日記、煩惱罐與未來信皆 100% 僅存於你自己的裝置；使用「加密備份 (.safebox)」時，亦採本機端對端加密（AES-256-GCM），只有持有密碼的你能解密。僅於毛孩療癒主動開啟「線上實拍」時，才會向公開動物圖庫請求照片（亦可一鍵切換為完全離線的精選無雷模式）。',
                            'Safe Space requires zero accounts, runs zero ads, and embeds zero tracking pixels. Your moods, DBT practices, Tarot journals, worries, and future letters stay strictly on your own device. Encrypted .safebox backups use client-side AES-256-GCM so only your passphrase can unlock them. External requests occur only when you browse online pet APIs (and you can switch to 100% offline Curated Safe Mode anytime).'
                        )}</p>
                    </div>
                    <div class="sh-section">
                        <h4>${ico('heartFilled', 14)} <span>${L('臨床輔助定位與非醫療免責聲明', 'Clinical Companion Notice')}</span></h4>
                        <p style="margin:0;color:var(--text-main);">${L(
                            '本工具融合正統辯證行為治療（DBT）、焦點解決（SFBT）、敘事治療與接納承諾治療（ACT）之日常自助練習，定位為日常情緒照顧與心理諮商的輔助工具，不構成醫療診斷、心理治療或危機醫療處置。若此刻正遭遇強烈自傷意念或緊急危難，請立即點下方按鈕前往安全網 SOS 撥打 24 小時免費專線或聯繫當地緊急救護。',
                            'Safe Space adapts evidence-based DBT, SFBT, Narrative, and ACT self-care practices as an everyday wellness and therapy-prep companion. It is not medical advice, diagnosis, or emergency clinical care. If you are in immediate crisis or unsafe, tap below to open Safety Net SOS for 24/7 free helplines or contact local emergency services.'
                        )}</p>
                        <button type="button" class="sh-act-btn primary" id="sc-open-sos" style="margin-top:10px;width:100%;justify-content:center;">${ico('phone', 14)} <span>${L('前往安全網 SOS 危機支援', 'Open Safety Net SOS')}</span></button>
                    </div>
                    <div class="sh-section">
                        <h4>${ico('sprout', 14)} <span>${L('倫理永續承諾', 'Ethical Sanctuary Pledge')}</span></h4>
                        <p style="margin:0;color:var(--text-sub);">${L(
                            '危機急救（安全網 SOS）、基礎呼吸練習與核心自我照顧將永遠免費、無情緒勒索連勝懲罰；不於使用者焦慮時彈出干擾視窗。支援完整離線 PWA 與原生 App（Capacitor）打包架構。',
                            'Crisis Safety Net SOS, core breathing, and essential self-care remain free forever—zero streak-shaming penalties and zero intrusive popups when you are overwhelmed. Built offline-first for PWA and native Capacitor deployment.'
                        )}</p>
                    </div>
                </div>
            </div>
        `;
        let releaseTrap = null;
        const close = () => {
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (ov.parentNode) ov.remove();
        };
        ov._safeClose = close;
        ov.querySelector('#sc-close').onclick = close;
        ov.onclick = (e) => { if (e.target === ov) close(); };
        ov.querySelector('#sc-open-sos').onclick = () => {
            close();
            if (typeof window.closeSettingsModalSafe === 'function') window.closeSettingsModalSafe();
            if (typeof openQuickSos === 'function') openQuickSos();
        };
        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov, close) : null;
    };

    const openRoomSafetyModal = () => {
        if (typeof document === 'undefined' || !document.body) return;
        const existing = document.getElementById('safe-room-safety-modal');
        if (existing) {
            if (typeof existing._safeClose === 'function') existing._safeClose();
            else existing.remove();
        }
        const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));
        const ov = document.createElement('div');
        ov.id = 'safe-room-safety-modal';
        ov.className = 'safe-hub-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', L('情緒安全：自訂顯示空間', 'Emotional Safety: Hide or Show Rooms'));

        let releaseTrap = null;
        const close = () => {
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (ov.parentNode) ov.remove();
        };
        ov._safeClose = close;

        const render = () => {
            const hiddenSet = new Set(getHiddenRooms());
            const list = (typeof featuresDB !== 'undefined' && Array.isArray(featuresDB)) ? featuresDB : [];
            ov.innerHTML = `
                <div class="safe-hub-card" style="max-width:460px;">
                    <div class="safe-hub-head">
                        <div style="display:flex;align-items:center;gap:8px;">
                            ${ico('shield', 18)}
                            <strong>${L('情緒安全・自訂顯示空間', 'Emotional Safety · Room Visibility')}</strong>
                        </div>
                        <button type="button" class="safe-hub-close" id="srs-close" aria-label="${L('關閉', 'Close')}">${ico('close', 16)}</button>
                    </div>
                    <div class="safe-hub-body" style="gap:11px;">
                        <p style="margin:0;font-size:0.81rem;line-height:1.65;color:var(--text-sub);">
                            ${L(
                                '有些時候某些主題（如塔羅或動物照片）可能會帶來負擔。你可以溫柔隱藏暫時不想看到的空間，所有資料依然保留，隨時能再打開。',
                                'Some days certain rooms (like Tarot or animal photos) may feel overwhelming. Gently hide any room here—your data stays intact and you can restore it anytime.'
                            )}
                        </p>
                        <div class="sh-room-list">
                            ${list.map((f) => {
                                const isSos = f.id === 'sos';
                                const isHid = hiddenSet.has(f.id);
                                const nm = L(f.name, f.nameEn || f.name);
                                const tg = L(f.tag, f.tagEn || f.tag);
                                return `
                                    <div class="sh-room-row ${isHid ? 'is-hidden' : ''}">
                                        <div class="sh-room-meta">
                                            <span class="sh-room-name">${esc(nm)}</span>
                                            <span class="sh-room-tag">${isSos ? L('危機安全通道・永遠保留顯示', 'Crisis lifeline · always visible') : esc(tg)}</span>
                                        </div>
                                        ${isSos
                                            ? `<span class="sh-range-chip active" style="pointer-events:none;">${ico('lock', 11)} ${L('常駐', 'Always On')}</span>`
                                            : `<button type="button" class="sh-range-chip ${!isHid ? 'active' : ''}" data-srs-toggle="${esc(f.id)}" aria-pressed="${!isHid}">${isHid ? L('已隱藏', 'Hidden') : L('顯示中', 'Visible')}</button>`
                                        }
                                    </div>
                                `;
                            }).join('')}
                        </div>
                        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px;">
                            <button type="button" class="sh-act-btn" id="srs-show-all">${L('恢復全部顯示', 'Show All Rooms')}</button>
                            <button type="button" class="sh-act-btn primary" id="srs-done">${L('完成', 'Done')}</button>
                        </div>
                    </div>
                </div>
            `;
            ov.querySelector('#srs-close').onclick = close;
            ov.querySelector('#srs-done').onclick = close;
            ov.onclick = (e) => { if (e.target === ov) close(); };
            ov.querySelector('#srs-show-all').onclick = () => { setHiddenRooms([]); render(); };
            ov.querySelectorAll('[data-srs-toggle]').forEach((btn) => {
                btn.onclick = () => {
                    const id = btn.dataset.srsToggle;
                    const listEl = ov.querySelector('.sh-room-list');
                    const prevScroll = listEl ? listEl.scrollTop : 0;
                    const next = new Set(getHiddenRooms());
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    setHiddenRooms([...next]);
                    render();
                    const nextList = ov.querySelector('.sh-room-list');
                    if (nextList) nextList.scrollTop = prevScroll;
                    const restoredBtn = ov.querySelector(`[data-srs-toggle="${id}"]`);
                    if (restoredBtn) restoredBtn.focus({ preventScroll: true });
                };
            });
        };

        render();
        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov, close) : null;
    };

    // Privacy-Safe Issue & Feedback Reporter (GitHub Issue pre-fill + Offline Clipboard Copy)
    const GITHUB_REPO_ISSUES_URL = 'https://github.com/a1021502/take.care.of.yourself/issues/new';
    const openBugReportModal = () => {
        if (typeof document === 'undefined' || !document.body) return;
        const existing = document.getElementById('safe-bug-report-modal');
        if (existing) {
            if (typeof existing._safeClose === 'function') existing._safeClose();
            else existing.remove();
        }
        const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));
        const isEn = Boolean(window.SafeI18n && window.SafeI18n.isEn());
        const activeModal = document.getElementById('active-feature-container');
        const activeFeatId = (activeModal && activeModal.style.display === 'flex' && activeModal.dataset.featureId) || 'home';
        const roomList = [
            { id: 'home', label: L('首頁與設定', 'Home & Settings') },
            ...(typeof featuresDB !== 'undefined' && Array.isArray(featuresDB)
                ? featuresDB.map((f) => ({ id: f.id, label: (isEn && f.nameEn) ? f.nameEn : f.name }))
                : [])
        ];
        const categories = [
            { id: 'bug', label: L('功能異常', 'Bug'), ghLabel: 'bug' },
            { id: 'ui', label: L('畫面排版', 'UI / Layout'), ghLabel: 'ui' },
            { id: 'copy', label: L('文字／翻譯', 'Text / i18n'), ghLabel: 'copy' },
            { id: 'idea', label: L('功能許願', 'Suggestion'), ghLabel: 'enhancement' }
        ];
        const getEnvSummary = () => {
            const lang = window.SafeI18n ? window.SafeI18n.getLocale() : 'zh-TW';
            const dark = document.body.classList.contains('dark-mode') ? 'Dark' : 'Light';
            const calm = document.body.classList.contains('calm-mode') ? 'Calm-ON' : 'Standard';
            const vp = `${window.innerWidth || 0}x${window.innerHeight || 0}`;
            const mode = window.__SAFE_STANDALONE__ ? 'standalone' : (typeof location !== 'undefined' ? location.protocol.replace(':', '') : 'web');
            const ua = (navigator && navigator.userAgent) ? navigator.userAgent.slice(0, 140) : 'unknown';
            return {
                short: `Safe Space v4.5.0 · ${lang} · ${dark} · ${calm} · ${vp} · ${mode}`,
                markdown: `- App: Safe Space v4.5.0 (${mode})\n- Language: ${lang} | Theme: ${dark} | UI: ${calm}\n- Viewport: ${vp}\n- Browser: ${ua}`
            };
        };
        const envInfo = getEnvSummary();
        let selectedCat = 'bug';

        const ov = document.createElement('div');
        ov.id = 'safe-bug-report-modal';
        ov.className = 'safe-hub-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', L('問題回報與建議', 'Report an Issue or Feedback'));
        ov.innerHTML = `
            <div class="safe-hub-card" style="max-width:460px;">
                <div class="safe-hub-head">
                    <div style="display:flex;align-items:center;gap:8px;">
                        ${ico('mail', 17)}
                        <strong>${L('問題回報與建議', 'Report an Issue & Feedback')}</strong>
                    </div>
                    <button type="button" class="safe-hub-close" id="sbr-close" aria-label="${L('關閉', 'Close')}">${ico('close', 16)}</button>
                </div>
                <div class="safe-hub-body" style="gap:11px;">
                    <div style="font-size:0.8rem;color:var(--text-sub);line-height:1.55;">
                        ${L('遇到畫面跑版、按鈕沒反應，或有想許願的新功能，都歡迎在這裡告訴我們！系統只會附帶匿名版本與螢幕尺寸，絕不包含任何日記與個人資料。', 'Found a glitch, layout issue, or have a gentle idea? Tell us below. Optional diagnostics only include app version & viewport—never your journals or personal data.')}
                    </div>
                    <div>
                        <div style="font-size:0.76rem;font-weight:800;margin-bottom:5px;">${L('回報類型', 'Category')}</div>
                        <div class="brp-cat-grid" id="sbr-cats">
                            ${categories.map((c) => `<button type="button" class="brp-cat-btn ${c.id === selectedCat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`).join('')}
                        </div>
                    </div>
                    <label style="font-size:0.76rem;font-weight:800;display:flex;flex-direction:column;gap:4px;">
                        <span>${L('發生的功能角落', 'Where did it happen?')}</span>
                        <select id="sbr-room" class="sh-input" style="cursor:pointer;">
                            ${roomList.map((r) => `<option value="${esc(r.id)}" ${r.id === activeFeatId ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
                        </select>
                    </label>
                    <label style="font-size:0.76rem;font-weight:800;display:flex;flex-direction:column;gap:4px;">
                        <span>${L('簡短標題（選填）', 'Short Summary (optional)')}</span>
                        <input type="text" id="sbr-title" class="sh-input" maxlength="80" placeholder="${L('例如：某個按鈕點下去沒有反應', 'e.g., Button did not respond on mobile')}">
                    </label>
                    <label style="font-size:0.76rem;font-weight:800;display:flex;flex-direction:column;gap:4px;">
                        <span>${L('狀況描述與操作步驟', 'What happened & steps to reproduce')}</span>
                        <textarea id="sbr-desc" class="sh-input" rows="4" maxlength="1000" style="resize:vertical;line-height:1.5;" placeholder="${L('請描述剛剛點了哪裡、預期會發生什麼，或想建議的地方…', 'Tell us what you tapped and what happened…')}"></textarea>
                    </label>
                    <label class="sh-chk-pill" style="align-self:flex-start;">
                        <input type="checkbox" id="sbr-diag" checked>
                        <span>${L('附帶匿名版本與裝置尺寸（不含隱私紀錄）', 'Attach anonymous version & viewport info (zero personal data)')}</span>
                    </label>
                    <div style="font-size:0.7rem;color:var(--text-sub);background:var(--bg);padding:6px 9px;border-radius:10px;border:1px solid var(--border-color);">${esc(envInfo.short)}</div>
                    <div id="sbr-msg" role="status" aria-live="polite" style="font-size:0.8rem;font-weight:700;color:var(--primary-dark);min-height:1.2em;"></div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="sh-act-btn primary" id="sbr-github" style="flex:1;justify-content:center;">${ico('send', 14)} <span>${L('前往 GitHub 提交回報', 'Submit on GitHub')}</span></button>
                        <button type="button" class="sh-act-btn" id="sbr-copy" style="flex:1;justify-content:center;">${ico('copy', 14)} <span>${L('複製回報內容', 'Copy Report')}</span></button>
                    </div>
                </div>
            </div>
        `;

        let releaseTrap = null;
        const close = () => {
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (ov.parentNode) ov.remove();
        };
        ov._safeClose = close;
        ov.querySelector('#sbr-close').onclick = close;
        ov.onclick = (e) => { if (e.target === ov) close(); };

        ov.querySelectorAll('[data-cat]').forEach((b) => {
            b.onclick = () => {
                selectedCat = b.dataset.cat;
                ov.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x === b));
            };
        });

        const msgEl = ov.querySelector('#sbr-msg');
        const buildPayload = () => {
            const catMeta = categories.find((c) => c.id === selectedCat) || categories[0];
            const roomSel = ov.querySelector('#sbr-room');
            const roomLabel = roomSel && roomSel.selectedOptions && roomSel.selectedOptions[0] ? roomSel.selectedOptions[0].textContent : 'Home';
            const titleRaw = (ov.querySelector('#sbr-title')?.value || '').trim();
            const descRaw = (ov.querySelector('#sbr-desc')?.value || '').trim();
            const includeDiag = Boolean(ov.querySelector('#sbr-diag')?.checked);
            const title = `[${catMeta.label}] [${roomLabel}] ${titleRaw || (descRaw ? descRaw.slice(0, 32) : L('使用者回饋', 'User Feedback'))}`;
            const bodyParts = [
                `### ${L('回報類型', 'Category')}`,
                `${catMeta.label} — ${roomLabel}`,
                '',
                `### ${L('狀況說明', 'Description')}`,
                descRaw || L('（尚未填寫詳細描述）', '(No details entered yet)')
            ];
            if (includeDiag) {
                bodyParts.push('', `### ${L('匿名環境資訊', 'Anonymous Diagnostics')}`, envInfo.markdown);
            }
            return { title, body: bodyParts.join('\n'), descRaw };
        };

        ov.querySelector('#sbr-github').onclick = () => {
            const { title, body, descRaw } = buildPayload();
            if (!descRaw && !(ov.querySelector('#sbr-title')?.value || '').trim()) {
                msgEl.style.color = 'var(--accent-warm)';
                msgEl.textContent = L('請先簡單寫下遇到的狀況或建議喔！', 'Please briefly describe the issue or feedback first!');
                ov.querySelector('#sbr-desc')?.focus();
                return;
            }
            const url = `${GITHUB_REPO_ISSUES_URL}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
            window.open(url, '_blank', 'noopener,noreferrer');
            msgEl.style.color = 'var(--primary-dark)';
            msgEl.textContent = L('已開啟 GitHub 問題回報表單（已自動預填內容）！', 'Opened pre-filled GitHub Issue form!');
        };

        ov.querySelector('#sbr-copy').onclick = async () => {
            const { title, body } = buildPayload();
            const fullText = `${title}\n\n${body}`;
            const ok = window.SafeClipboard ? await window.SafeClipboard.copy(fullText) : false;
            msgEl.style.color = ok ? 'var(--primary-dark)' : 'var(--accent-warm)';
            msgEl.textContent = ok
                ? L('已複製完整回報文字！可直接貼到 GitHub、Email 或訊息回報。', 'Copied report text! Paste into GitHub, email, or message.')
                : L('複製失敗，請手動選取內容或改點「前往 GitHub 提交回報」。', 'Copy blocked—try Submit on GitHub instead.');
        };

        document.body.appendChild(ov);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(ov, close) : null;
    };

    return Object.freeze({
        loadLog,
        recordMood,
        recordActivity,
        getContextualMemoryLine,
        buildWeeklyGentleLetter,
        computeStats,
        renderHomePulse,
        getHiddenRooms,
        setHiddenRooms,
        isRoomHidden,
        openRoomSafetyModal,
        openDashboard,
        openCharterModal,
        openBugReportModal
    });
})();
