/*
 * Safe Space - Animals Sub-Module: 20x Raise-a-Dough Companionship Engine
 */
window.SafeAnimalsParts = window.SafeAnimalsParts || {};
window.SafeAnimalsParts.createNursery = (rt) => {
    const {
        state, container, ico, L, EVO_FORMS, ROOM_THEMES, STAGE_XP, SNACK_SVG,
        todayKeyStr, getTimeOfDay, defaultDoughPet, getDoughStage, pickLeadingEvo, getTopAffinities,
        renderHabitatRoomSVG, HINOKI_TUB_SVG, renderDoughPetSVG, saveDoughPet, playPetSfx, playCrunch
    } = rt;
    let raiseAmbRaf = null;
    let playSpawnTimer = null;
    let napTickTimer = null;
    let ambVisHandler = null;
    const stopPlayMinigame = () => {
        state.playMode = false;
        if (playSpawnTimer) { clearInterval(playSpawnTimer); playSpawnTimer = null; }
        container.querySelectorAll('.an-raise-bubble').forEach(b => b.remove());
    };

    const stopRaiseAmbient = () => {
        if (raiseAmbRaf) { cancelAnimationFrame(raiseAmbRaf); raiseAmbRaf = null; }
        if (napTickTimer) { clearInterval(napTickTimer); napTickTimer = null; }
        if (ambVisHandler) { document.removeEventListener('visibilitychange', ambVisHandler); ambVisHandler = null; }
    };

    const startRaiseAmbientCanvas = (roomId, isNap, isBath) => {
        if (raiseAmbRaf) { cancelAnimationFrame(raiseAmbRaf); raiseAmbRaf = null; }
        if (ambVisHandler) { document.removeEventListener('visibilitychange', ambVisHandler); ambVisHandler = null; }
        const cv = container.querySelector('#an-raise-amb-canvas');
        if (!cv) return;
        const c2d = cv.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const r = cv.getBoundingClientRect();
        const w = Math.max(240, r.width || 340), h = Math.max(190, r.height || 248);
        cv.width = w * dpr; cv.height = h * dpr;
        c2d.setTransform(dpr, 0, 0, dpr, 0, 0);

        const motes = Array.from({ length: 22 }, (_, i) => ({
            x: Math.random() * w, y: Math.random() * h,
            r: isBath ? 2.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.8,
            vx: (Math.random() - 0.5) * 0.25,
            vy: isBath ? -(0.45 + Math.random() * 0.65) : -(0.12 + Math.random() * 0.3),
            ph: i * 0.7
        }));

        let lastAmbTs = 0;
        const loop = (now) => {
            if (rt.isDestroyed() || state.branch !== 'raise') { raiseAmbRaf = null; lastAmbTs = 0; return; }
            if (document.hidden) { raiseAmbRaf = null; lastAmbTs = 0; return; }
            const dtScale = lastAmbTs ? Math.min(2, Math.max(0.4, (now - lastAmbTs) / 16.67)) : 1;
            lastAmbTs = now;
            c2d.clearRect(0, 0, w, h);
            motes.forEach((m) => {
                m.x += (m.vx + Math.sin(now * 0.0014 + m.ph) * 0.25) * dtScale;
                m.y += m.vy * dtScale;
                if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
                if (m.x < -10) m.x = w + 10;
                if (m.x > w + 10) m.x = -10;
                const pulse = 0.45 + 0.55 * Math.sin(now * 0.0028 + m.ph);
                if (isBath) {
                    c2d.strokeStyle = `rgba(255, 255, 255, ${0.7 * pulse})`;
                    c2d.fillStyle = `rgba(220, 242, 252, ${0.35 * pulse})`;
                    c2d.lineWidth = 1.2;
                    c2d.beginPath(); c2d.arc(m.x, m.y, m.r, 0, Math.PI * 2); c2d.fill(); c2d.stroke();
                } else if (isNap || roomId === 'attic') {
                    c2d.fillStyle = `rgba(246, 224, 150, ${0.65 * pulse})`;
                    c2d.beginPath(); c2d.arc(m.x, m.y, m.r, 0, Math.PI * 2); c2d.fill();
                } else if (roomId === 'tatami') {
                    c2d.fillStyle = `rgba(244, 196, 198, ${0.58 * pulse})`;
                    c2d.save(); c2d.translate(m.x, m.y); c2d.rotate(now * 0.001 + m.ph);
                    c2d.beginPath(); c2d.ellipse(0, 0, m.r * 1.4, m.r * 0.7, 0, 0, Math.PI * 2); c2d.fill();
                    c2d.restore();
                } else {
                    c2d.fillStyle = `rgba(244, 222, 160, ${0.48 * pulse})`;
                    c2d.beginPath(); c2d.arc(m.x, m.y, m.r, 0, Math.PI * 2); c2d.fill();
                }
            });
            if (!window.SafeFX?.prefersReducedMotion?.()) raiseAmbRaf = requestAnimationFrame(loop);
            else raiseAmbRaf = null;
        };
        ambVisHandler = () => {
            if (!document.hidden && !raiseAmbRaf && !rt.isDestroyed() && state.branch === 'raise' && !window.SafeFX?.prefersReducedMotion?.()) {
                raiseAmbRaf = requestAnimationFrame(loop);
            }
        };
        document.addEventListener('visibilitychange', ambVisHandler);
        if (!document.hidden) raiseAmbRaf = requestAnimationFrame(loop);
    };

    const logDiary = (p, zh, en) => {
        p.diary = p.diary || [];
        p.diary.unshift({ date: todayKeyStr(), zh, en });
        if (p.diary.length > 40) p.diary.pop();
    };

    const ensureStage4Evolution = (p) => {
        if (getDoughStage(p.xp) !== 4 || p.evolvedId) return null;
        const evo = pickLeadingEvo(p);
        const daysCount = Math.max(1, (p.daysVisited || []).length);
        p.evolvedId = evo.id;
        p.unlockedEvos = p.unlockedEvos || [];
        if (!p.unlockedEvos.includes(evo.id)) p.unlockedEvos.push(evo.id);
        p.evoCounts = p.evoCounts || {};
        p.evoCounts[evo.id] = (p.evoCounts[evo.id] || 0) + 1;
        logDiary(p, `奇蹟發光！${p.name} 歷經 ${daysCount} 天陪伴，正式進化成【${evo.name}】！`, `Miracle glow! After ${daysCount} days of care, ${p.name} evolved into [${evo.nameEn}]!`);
        return evo;
    };

    const exportCompanionPortraitPNG = (p) => {
        if (!window.SafeCanvasExport) return;
        const st = getDoughStage(p.xp);
        const lead = pickLeadingEvo(p);
        const cv = document.createElement('canvas');
        cv.width = 760; cv.height = 960;
        const ctx = cv.getContext('2d');
        const finalize = (petImg = null) => {
            // Warm conservatory parchment frame with WCAG AA typography & safe print margins
            const bg = ctx.createLinearGradient(0, 0, 0, 960);
            bg.addColorStop(0, '#FDF8EE'); bg.addColorStop(0.6, '#EDF3E8'); bg.addColorStop(1, '#E6D8C2');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, 760, 960);
            ctx.strokeStyle = '#4E6E44'; ctx.lineWidth = 4; ctx.strokeRect(28, 28, 704, 904);
            ctx.strokeStyle = 'rgba(143,106,34,0.45)'; ctx.lineWidth = 1.5; ctx.strokeRect(42, 42, 676, 876);

            ctx.fillStyle = '#4E6E44'; ctx.font = 'bold 25px "Zen Maru Gothic", "PingFang TC", sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(L('SAFE SPACE · 麵糰養成館紀念寫真', 'SAFE SPACE · COMPANION KEEPSAKE'), 380, 96);

            // Central sunlit wreath
            ctx.fillStyle = 'rgba(255,253,249,0.88)';
            ctx.beginPath(); ctx.arc(380, 386, 206, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(78,110,68,0.38)'; ctx.lineWidth = 3; ctx.stroke();

            if (petImg) {
                ctx.drawImage(petImg, 210, 220, 340, 330);
            } else {
                window.SafeCanvasExport.drawDoughSpirit(ctx, 380, 392, 118, 'garden', 0.98);
            }

            ctx.fillStyle = '#524B48'; ctx.font = 'bold 40px "Zen Maru Gothic", "PingFang TC", sans-serif';
            ctx.fillText(p.name, 380, 662, 620);
            ctx.fillStyle = '#4E6E44'; ctx.font = 'bold 23px "Zen Maru Gothic", "PingFang TC", sans-serif';
            const formLabel = st === 4 ? L(`完全體 · ${lead.name}`, `Evolved · ${lead.nameEn}`) : L(`階段 ${st + 1}/5 · 陪伴第 ${(p.daysVisited || [1]).length} 天`, `Stage ${st + 1}/5 · Day ${(p.daysVisited || [1]).length}`);
            ctx.fillText(formLabel, 380, 712, 620);
            ctx.fillStyle = '#66605C'; ctx.font = '20px "Zen Maru Gothic", "PingFang TC", sans-serif';
            ctx.fillText(L(`成長值 ${p.xp} XP · 羈絆 ${p.bond}% · ${todayKeyStr()}`, `${p.xp} XP · Bond ${p.bond}% · ${todayKeyStr()}`), 380, 764, 620);
            ctx.fillText(L('「花時間慢慢陪伴的每一天，都是最溫柔的長大。」', '"Every slow, gentle day together becomes a quiet miracle."'), 380, 838, 620);

            window.SafeCanvasExport.savePNG(cv, `safe-space-pet-${todayKeyStr()}.png`, { title: L('寶貝紀念寫真', 'Companion Portrait Keepsake') });
        };

        try {
            const rawSvg = renderDoughPetSVG({ ...p, napping: false }, 'happy');
            const svgMarkup = rawSvg.includes('xmlns=') ? rawSvg : rawSvg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
            const img = new Image();
            let done = false;
            const guard = setTimeout(() => { if (!done) { done = true; finalize(null); } }, 800);
            img.onload = () => { if (!done) { done = true; clearTimeout(guard); finalize(img); } };
            img.onerror = () => { if (!done) { done = true; clearTimeout(guard); finalize(null); } };
            img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
        } catch (e) {
            finalize(null);
        }
    };

    const renderRaiseView = (speechOverride = null, mood = 'happy', animClass = null) => {
        const wrap = container.querySelector('#an-raise-wrap');
        if (!wrap) return;
        const p = state.doughPet;

        // Clear orphan play-mode spawn interval if habitat is being re-rendered cleanly
        if (playSpawnTimer) { clearInterval(playSpawnTimer); playSpawnTimer = null; state.playMode = false; }

        // Daily First Check-In Gift (+60 XP once per day on returning days, not immediately on Day 1 hatch!)
        let checkinBonusMsg = null;
        if (!p.dailyDone.checkin && (p.xp > 0 || (p.daysVisited && p.daysVisited.length > 1))) {
            p.dailyDone.checkin = true;
            p.xp += 60;
            p.bond = Math.min(100, p.bond + 4);
            logDiary(p, `第 ${(p.daysVisited || [1]).length} 天相見！收到今日陪伴初見禮 (+60 XP)。`, `Day ${(p.daysVisited || [1]).length} together! Daily check-in warmth (+60 XP).`);
            const evo = ensureStage4Evolution(p);
            saveDoughPet();
            checkinBonusMsg = evo
                ? L(`奇蹟發光！收到今日初見禮後，${p.name} 正式蛻變成【${evo.name}】啦！`, `EVOLUTION!! Today's check-in warmth helped ${p.name} blossom into [${evo.nameEn}]!`)
                : L(`歡迎回來！陪伴第 ${(p.daysVisited || [1]).length} 天初見禮 +60 XP，好想你喔！(❁´◡\`❁)`, `Welcome back! Day ${(p.daysVisited || [1]).length} check-in bonus +60 XP—missed you! (❁´◡\`❁)`);
        } else if (ensureStage4Evolution(p)) {
            saveDoughPet();
        }

        const st = getDoughStage(p.xp);
        const lead = pickLeadingEvo(p);
        const topAffs = getTopAffinities(p);
        const daysCount = Math.max(1, (p.daysVisited || []).length);
        const tod = getTimeOfDay(p.napping);
        const stageNames = [
            L('幼芽 1/5 · 溫室發酵籃', 'Stage 1/5 · Nestling Seed'),
            L('幼年 2/5 · 剛出爐小幼糰', 'Stage 2/5 · Baby Dough'),
            L('學步 3/5 · 探索萌芽糰', 'Stage 3/5 · Junior Dough'),
            L('少年 4/5 · 蛻變預備糰', 'Stage 4/5 · Adolescent'),
            L(`完全體 · ${lead.name}`, `Evolved · ${lead.nameEn}`)
        ];
        const nextGoal = st < 4 ? STAGE_XP[st + 1] : STAGE_XP[4];
        const prevGoal = STAGE_XP[st];
        const stagePct = st === 4 ? 100 : Math.min(100, Math.round(((p.xp - prevGoal) / Math.max(1, nextGoal - prevGoal)) * 100));
        const bondLvl = Math.floor(Math.max(0, p.xp - STAGE_XP[4]) / 180) + 1;

        const defaultSpeech = p.napping
            ? L('呼呼……蓋著繡花小棉被補充體力中，休息完會更有精神喔 ( ˘ ³˘)', 'Zzz… recharging under the quilted blanket, feeling so cozy…')
            : p.fullness < 40
                ? L('咕嚕咕嚕～肚子有點小餓了，可以餵我吃點喜歡的點心嗎？', 'Tummy rumble~ I am a little hungry—got a tasty treat?')
                : p.energy < 25
                    ? L('哈欠～玩累了，好想窩進小棉被睡個午覺喔…', 'Yawn~ Played so hard—ready for a cozy blanket nap…')
                    : st === 0
                        ? L('我是剛住進藤籃的溫室小酵芽！每天輕拍、餵食、泡澡陪伴我慢慢發酵長大吧！', 'I am a freshly kneaded nestling! Care for me daily as I slowly grow!')
                        : st === 4
                            ? L(lead.line, lead.lineEn)
                            : L('真正的長大需要一天天溫柔陪伴——完成今日四項照料儀式能獲得豐厚成長喔！', 'Real growth takes cozy daily care—complete today’s 4 care rituals for bonus growth!');

        const dailyList = [
            { k: 'feed', zh: '每日餵食', en: 'Fed' },
            { k: 'play', zh: '開心玩耍', en: 'Played' },
            { k: 'bath', zh: '香香泡澡', en: 'Bathed' },
            { k: 'nap', zh: '蓋被小憩', en: 'Napped' }
        ];
        const dailyDoneCnt = dailyList.filter(d => p.dailyDone && p.dailyDone[d.k]).length;

        wrap.innerHTML = `
            <div class="an-raise-header">
                <div class="an-raise-title-col">
                    <div class="an-raise-name-line">
                        <strong style="font-size:0.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" id="an-dp-name">${escapeHTML(p.name)}</strong>
                        <span class="an-day-pill">${L(`陪伴第 ${daysCount} 天`, `Day ${daysCount}`)}</span>
                    </div>
                    <span class="an-breed-tag" style="align-self:flex-start;">${stageNames[st]}${st === 4 ? ` · ${L(`羈絆等級 ${bondLvl}`, `Bond Lv.${bondLvl}`)}` : ''}</span>
                </div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;">
                    <button type="button" class="an-icon-btn" id="an-dp-rename" aria-label="${L('修改麵糰名字', 'Rename Dough pet')}" title="${L('修改名字', 'Rename')}">${ico('pencil', 12)}</button>
                    <button type="button" class="an-icon-btn" id="an-open-diary" aria-label="${L('打開成長手札', 'Open Care Diary')}" title="${L('成長手札', 'Care Diary')}">${ico('book', 12)}</button>
                    <button type="button" class="an-icon-btn active" id="an-open-evo" aria-label="${L('打開進化圖鑑', 'Open Evolution Codex')}" title="${L('查看進化圖鑑', 'View Evolution Codex')}">${ico('sparkles', 12)}<span>${L('圖鑑', 'Codex')} ${(p.unlockedEvos || []).length}/8</span></button>
                </div>
            </div>
            <div id="an-dp-rename-bar" style="display:none;align-items:center;gap:6px;padding:6px 10px;border-radius:12px;background:var(--an-surface);border:1.5px solid var(--an-accent);">
                <input type="text" id="an-dp-rename-input" maxlength="14" value="${escapeHTML(p.name)}" placeholder="${L('替麵糰取個可愛名字…', 'Name your Dough companion…')}" style="flex:1;min-width:0;border:none;background:transparent;color:var(--an-ink);font-family:inherit;font-size:0.84rem;font-weight:700;outline:none;">
                <button type="button" class="an-icon-btn active" id="an-dp-rename-save" style="padding:4px 10px;">${L('儲存', 'Save')}</button>
                <button type="button" class="an-icon-btn" id="an-dp-rename-cancel" style="padding:4px 8px;">${L('取消', 'Cancel')}</button>
            </div>

            <div class="an-raise-habitat ${p.napping ? 'napping' : ''} ${state.bathMode ? 'bathing' : ''}" id="an-dp-habitat" role="button" tabindex="0" aria-label="${L('輕拍互動麵糰寶貝', 'Pet or interact with your Dough companion')}">
                <div class="an-raise-room-svg">${renderHabitatRoomSVG(p.room || 'greenhouse', tod)}</div>
                <canvas class="an-raise-amb-canvas" id="an-raise-amb-canvas"></canvas>
                <div class="an-room-bar">
                    <div class="an-room-pills">
                        ${ROOM_THEMES.map(rm => `<button class="an-room-btn ${(p.room || 'greenhouse') === rm.id ? 'active' : ''}" data-dp-room="${rm.id}">${L(rm.zh, rm.en)}</button>`).join('')}
                    </div>
                    <span class="an-time-badge">${ico(tod.id === 'night' ? 'moon' : 'sun', 11)}<span>${L(tod.zh, tod.en)}</span></span>
                </div>
                <div class="an-raise-speech" id="an-dp-speech">${escapeHTML(speechOverride || checkinBonusMsg || defaultSpeech)}</div>
                <div class="an-raise-pet-actor" id="an-dp-actor">${renderDoughPetSVG(p, p.napping ? 'nap' : mood)}</div>
                <div class="an-bath-tub">${HINOKI_TUB_SVG}</div>
                <div class="an-raise-blanket"></div>
            </div>

            <div class="an-raise-xp-row">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span>${st < 4 ? L(`階段成長 (${p.xp} / ${nextGoal} XP)`, `Growth (${p.xp} / ${nextGoal} XP)`) : L(`完全體羈絆累積 (${p.xp} XP)`, `Evolved Bond (${p.xp} XP)`)}</span>
                    <span style="color:var(--an-accent);font-size:0.68rem;">${st < 4 ? L(`下一階段還差 ${nextGoal - p.xp} XP`, `${nextGoal - p.xp} XP to next stage`) : L('已進化完成', 'Fully Grown')}</span>
                </div>
                <div class="an-stage-nodes" title="${L('5 個真實成長階段進度', '5 Life-Stage Journey')}">
                    ${[0, 1, 2, 3].map(idx => {
                        const segPct = p.xp >= STAGE_XP[idx + 1] ? 100 : p.xp <= STAGE_XP[idx] ? 0 : Math.round(((p.xp - STAGE_XP[idx]) / (STAGE_XP[idx + 1] - STAGE_XP[idx])) * 100);
                        return `<div class="an-stage-dot"><div class="an-stage-dot-fill" style="width:${segPct}%;"></div></div>`;
                    }).join('')}
                </div>
                <div class="an-affinity-strip">
                    <span style="font-size:0.63rem;color:var(--an-sub);">${L('點心進化傾向：', 'Evolution Leaning:')}</span>
                    ${topAffs.length ? topAffs.map((a, idx) => `<span class="an-aff-chip ${idx === 0 ? 'top' : ''}">${L(a.evo.name, a.evo.nameEn)} ${a.pct}%</span>`).join('') : `<span class="an-aff-chip">${L('尚未定型（餵點心引導方向）', 'Undecided (feed treats to shape)')}</span>`}
                </div>
            </div>

            <div class="an-raise-stats">
                <div class="an-stat-box"><div class="an-stat-head"><span>${L('飽足', 'Full')}</span><span class="an-stat-val">${p.fullness}%</span></div><div class="an-stat-bar"><div class="an-stat-fill" style="width:${p.fullness}%;background:#E8A96B;"></div></div></div>
                <div class="an-stat-box"><div class="an-stat-head"><span>${L('心情', 'Joy')}</span><span class="an-stat-val">${p.joy}%</span></div><div class="an-stat-bar"><div class="an-stat-fill" style="width:${p.joy}%;background:#D67D68;"></div></div></div>
                <div class="an-stat-box"><div class="an-stat-head"><span>${L('潔淨', 'Clean')}</span><span class="an-stat-val">${p.clean}%</span></div><div class="an-stat-bar"><div class="an-stat-fill" style="width:${p.clean}%;background:#6E8F9F;"></div></div></div>
                <div class="an-stat-box"><div class="an-stat-head"><span>${L('元氣', 'Energy')}</span><span class="an-stat-val">${p.energy}%</span></div><div class="an-stat-bar"><div class="an-stat-fill" style="width:${p.energy}%;background:#C9A24B;"></div></div></div>
                <div class="an-stat-box"><div class="an-stat-head"><span>${L('羈絆', 'Bond')}</span><span class="an-stat-val">${p.bond}%</span></div><div class="an-stat-bar"><div class="an-stat-fill" style="width:${p.bond}%;background:#7A9F6E;"></div></div></div>
            </div>

            <div class="an-daily-card">
                <div class="an-daily-head">
                    <span>${ico('check', 12)} ${L('今日慢養陪伴儀式 (+45 XP／項)', 'Daily Care Rituals (+45 XP each)')}</span>
                    <span style="color:var(--an-accent);">${dailyDoneCnt} / 4</span>
                </div>
                <div class="an-daily-pills">
                    ${dailyList.map(d => `<span class="an-daily-pill ${p.dailyDone && p.dailyDone[d.k] ? 'done' : ''}">${p.dailyDone && p.dailyDone[d.k] ? ico('check', 10) : ''}<span>${L(d.zh, d.en)}</span></span>`).join('')}
                </div>
            </div>

            <div class="an-raise-actions">
                <button class="an-raise-btn ${state.raiseTray === 'feed' ? 'active' : ''}" id="an-dp-feed">${SNACK_SVG.orange}<span>${L('手作點心', 'Feed')}</span></button>
                <button class="an-raise-btn ${state.playMode ? 'active' : ''}" id="an-dp-play">${ico('sparkles', 18)}<span>${state.playMode ? L('停止玩耍', 'Stop') : L('追星玩耍', 'Play')}</span></button>
                <button class="an-raise-btn ${state.bathMode ? 'active' : ''}" id="an-dp-bath">${ico('droplet', 18)}<span>${state.bathMode ? L('擦乾身體', 'Dry Off') : L('檜木泡澡', 'Bath')}</span></button>
                <button class="an-raise-btn ${p.napping ? 'active' : ''}" id="an-dp-nap">${ico('moon', 18)}<span>${p.napping ? L('輕輕叫醒', 'Wake') : L('蓋被午睡', 'Nap')}</span></button>
            </div>

            <div class="an-snack-tray ${state.raiseTray === 'feed' ? 'open' : ''}" id="an-dp-snacks">
                ${EVO_FORMS.map(ev => `
                    <button class="an-raise-btn" data-dp-snack="${ev.id}" style="padding:5px 3px;">
                        ${SNACK_SVG[ev.snack] || SNACK_SVG.fish}
                        <span style="font-size:0.64rem;">${L(ev.snackZh, ev.snackEn)}</span>
                    </button>
                `).join('')}
            </div>

            <div class="an-raise-footer-row">
                <button class="an-icon-btn" id="an-dp-portrait" style="padding:7px 12px;">${ico('download', 13)}<span>${L('存寶貝紀念寫真 PNG', 'Save Keepsake PNG')}</span></button>
                ${st === 4 ? `<button class="an-next-btn" id="an-dp-new">${ico('refresh', 14)}<span>${L('留存圖鑑 · 領養下一顆小酵芽', 'Keep & Adopt New Seed')}</span></button>` : ''}
            </div>
        `;

        startRaiseAmbientCanvas(p.room || 'greenhouse', p.napping, state.bathMode);

        // Gentle live rest regeneration while napping (throttled storage writes, hidden-tab safe)
        if (napTickTimer) { clearInterval(napTickTimer); napTickTimer = null; }
        if (p.napping) {
            let napTickCount = 0;
            napTickTimer = setInterval(() => {
                if (!p.napping || rt.isDestroyed() || state.branch !== 'raise') { clearInterval(napTickTimer); napTickTimer = null; return; }
                if (document.hidden) return;
                p.energy = Math.min(100, p.energy + 3);
                p.fullness = Math.max(25, p.fullness - 1);
                p.lastVisitAt = Date.now();
                napTickCount++;
                if (napTickCount % 4 === 0 || p.energy >= 100) saveDoughPet();
                const bars = wrap.querySelectorAll('.an-stat-box');
                if (bars[0]) {
                    const v0 = bars[0].querySelector('.an-stat-val');
                    if (v0) v0.textContent = `${p.fullness}%`;
                    bars[0].querySelector('.an-stat-fill').style.width = `${p.fullness}%`;
                }
                if (bars[3]) {
                    const v3 = bars[3].querySelector('.an-stat-val');
                    if (v3) v3.textContent = `${p.energy}%`;
                    bars[3].querySelector('.an-stat-fill').style.width = `${p.energy}%`;
                }
            }, 3500);
        }

        const gainDoughXP = (amt, statChanges, msg, evoHintId = null, ritualKey = null, nextMood = 'ecstatic', animType = null) => {
            const prevSt = getDoughStage(p.xp);
            let bonusNote = '';
            let totalAmt = amt;
            if (ritualKey && p.dailyDone && !p.dailyDone[ritualKey]) {
                p.dailyDone[ritualKey] = true;
                totalAmt += 45;
                bonusNote = L('（完成今日照料儀式 +45 XP！）', ' (+45 XP Daily Ritual!)');
                logDiary(p, `完成今日「${dailyList.find(d => d.k === ritualKey)?.zh || '照料'}」陪伴儀式。`, `Completed today's ${ritualKey} care ritual.`);
                window.SafeSanctuary?.recordActivity({ featureId: 'animals', labelZh: '麵糰養成陪伴', labelEn: 'Dough Pet Care', dewdrops: 2, silent: true });
            }
            p.napping = false;
            p.xp += totalAmt;
            p.fullness = Math.min(100, Math.max(18, p.fullness + (statChanges.fullness || 0)));
            p.joy = Math.min(100, Math.max(20, p.joy + (statChanges.joy || 0)));
            p.clean = Math.min(100, Math.max(20, p.clean + (statChanges.clean || 0)));
            p.energy = Math.min(100, Math.max(10, p.energy + (statChanges.energy || 0)));
            p.bond = Math.min(100, p.bond + (statChanges.bond || 0));
            p.lastVisitAt = Date.now();
            if (evoHintId) {
                p.traits = p.traits || {};
                p.traits[evoHintId] = (p.traits[evoHintId] || 0) + 1;
            }
            const nextSt = getDoughStage(p.xp);
            let finalMsg = msg + bonusNote;
            if (nextSt > prevSt || (nextSt === 4 && !p.evolvedId)) {
                window.SafeFX?.burst(wrap.querySelector('#an-dp-actor'), { count: 32, shape: ['star', 'petal'], colors: ['#F4DC9A', '#7A9F6E', '#D67D68', '#EBA695'], speed: 5.2 });
                window.triggerHaptic?.([15, 30, 20]);
                if (nextSt === 4) {
                    const evo = ensureStage4Evolution(p) || pickLeadingEvo(p);
                    finalMsg = L(`發光進化！！經過溫柔陪伴，${p.name} 正式蛻變成【${evo.name}】啦！`, `EVOLUTION!! Through gentle care, ${p.name} blossomed into [${evo.nameEn}]!`);
                } else {
                    logDiary(p, `${p.name} 邁入第 ${nextSt + 1} 階段（${stageNames[nextSt]}）！`, `${p.name} grew into Stage ${nextSt + 1}!`);
                    finalMsg = L(`長大了一階段！！${p.name} 進入「${stageNames[nextSt]}」！`, `NEW MILESTONE!! ${p.name} reached ${stageNames[nextSt]}!`);
                }
            }
            saveDoughPet();
            renderRaiseView(finalMsg, nextMood, animType);
        };

        // Switch 3 Sanctuary Rooms
        wrap.querySelectorAll('[data-dp-room]').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                p.room = btn.dataset.dpRoom;
                saveDoughPet();
                renderRaiseView(L('換到新房間了，這裡的光線好舒服喔！', 'Moved to a cozy new room—love the light here!'));
            };
        });

        const hab = wrap.querySelector('#an-dp-habitat');
        const actor = wrap.querySelector('#an-dp-actor');
        if (animClass && actor) {
            actor.classList.remove('squish', 'chew', 'hop');
            void actor.offsetWidth;
            actor.classList.add(animClass);
            setTimeout(() => actor.classList.remove(animClass), animClass === 'chew' ? 720 : 240);
        }
        const interactHabitat = () => {
            window.resumeAudioContext?.();
            if (p.napping) {
                p.napping = false; saveDoughPet();
                renderRaiseView(L('伸個大懶腰醒來了～充飽元氣早安！', 'Big cozy stretch—refreshed and awake!'), 'happy', 'hop');
                return;
            }
            if (state.bathMode) {
                playPetSfx('spring');
                window.SafeFX?.burst(actor, { count: 16, shape: 'circle', colors: ['#FFFFFF', '#CBE7F5', '#EBF2EA'], speed: 3.5 });
                const dusty = p.clean < 86;
                gainDoughXP(
                    dusty ? 16 : 2,
                    { clean: 18, joy: 8, bond: 2 },
                    dusty ? L('在檜木桶裡搓出亮晶晶薰衣草泡泡，香噴噴的！(+16 XP)', 'Scrubbing sparkly lavender bubbles in the Hinoki tub! (+16 XP)') : L('已經亮晶晶超乾淨了，泡泡溫水再泡一會兒真放鬆 (+2 XP)', 'Already squeaky clean—enjoying a warm bubbly soak (+2 XP)'),
                    null,
                    'bath',
                    'ecstatic',
                    'squish'
                );
            } else {
                playPetSfx('purr');
                window.SafeFX?.burst(actor, { count: 12, shape: 'star', colors: ['#FFD1DC', '#F4DC9A', '#7A9F6E'], speed: 3.2 });
                const now = Date.now();
                const fullPetReady = (now - (p.lastPetXpAt || 0)) >= 12000;
                if (fullPetReady) p.lastPetXpAt = now;
                gainDoughXP(
                    fullPetReady ? 8 : 1,
                    { joy: fullPetReady ? 8 : 2, bond: fullPetReady ? 2 : 0 },
                    fullPetReady
                        ? L('被你揉得軟呼呼的，慢慢吸收你的溫暖 (+8 XP) (❁´◡`❁)', 'Gently kneaded with warmth—growing steadily (+8 XP) (❁´◡`❁)')
                        : L('呼嚕呼嚕好喜歡被你摸摸！慢慢陪我長大不著急喔 (+1 XP)', 'Purrr~ Love your gentle pets! Slow care feels best (+1 XP)'),
                    null,
                    null,
                    'ecstatic',
                    'squish'
                );
            }
        };
        hab.onclick = (e) => {
            if (e.target.closest('.an-raise-bubble') || e.target.closest('.an-room-bar')) return;
            interactHabitat();
        };
        hab.addEventListener('keydown', (e) => {
            if (e.target === hab && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                interactHabitat();
            }
        });

        wrap.querySelector('#an-dp-feed').onclick = () => {
            stopPlayMinigame(); state.bathMode = false;
            state.raiseTray = state.raiseTray === 'feed' ? null : 'feed';
            renderRaiseView();
        };
        wrap.querySelectorAll('[data-dp-snack]').forEach(btn => {
            btn.onclick = () => {
                const evId = btn.dataset.dpSnack;
                const ev = EVO_FORMS.find(x => x.id === evId);
                if (p.fullness >= 92) {
                    playPetSfx('soft');
                    renderRaiseView(L(`摸摸圓肚皮～現在飽足度 ${p.fullness}% 吃太飽啦！陪我追星玩耍消化一下再吃喔～`, `Patting my round belly—${p.fullness}% full! Let’s play a bit to digest before the next snack!`), 'happy');
                    return;
                }
                playCrunch();
                const hungryBonus = p.fullness < 60 ? 26 : 18;
                gainDoughXP(
                    hungryBonus,
                    { fullness: 24, joy: 10, bond: 3, energy: 6 },
                    L(`啊嗚慢慢嚼完${ev.snackZh}！(+${hungryBonus} XP) 好像多了一點${ev.name}的氣息！`, `Yum, savored the ${ev.snackEn}! (+${hungryBonus} XP) Growing hints of ${ev.nameEn}!`),
                    evId,
                    'feed',
                    'eat',
                    'chew'
                );
            };
        });

        wrap.querySelector('#an-dp-play').onclick = () => {
            state.raiseTray = null; state.bathMode = false;
            if (state.playMode) { stopPlayMinigame(); renderRaiseView(); return; }
            if (p.energy < 18) {
                playPetSfx('soft');
                renderRaiseView(L('呼哇～好想睡覺喔（元氣不足），幫我蓋上小棉被午睡一下再玩吧！', 'Yawn~ Too sleepy to chase stars (low energy)—tuck me in for a nap first!'), 'nap');
                return;
            }
            state.playMode = true; p.napping = false; saveDoughPet();
            renderRaiseView(L('點破飄起來的星光泡泡陪牠玩耍！玩累了記得蓋被休息喔！', 'Pop rising star bubbles together! Tuck your buddy in when sleepy!'));
            state.playMode = true;
            const curHab = container.querySelector('#an-dp-habitat');
            const playBtnLive = container.querySelector('#an-dp-play');
            if (playBtnLive) {
                playBtnLive.classList.add('active');
                const lblSpan = playBtnLive.querySelector('span');
                if (lblSpan) lblSpan.textContent = L('結束玩耍', 'Stop Playing');
            }
            let caughtThisRound = 0;
            playSpawnTimer = setInterval(() => {
                if (!state.playMode || !curHab || !curHab.isConnected || rt.isDestroyed()) { stopPlayMinigame(); return; }
                if (document.hidden) return;
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'an-raise-bubble';
                b.setAttribute('aria-label', L('點擊接住星光泡泡', 'Pop starlight bubble'));
                b.style.left = (12 + Math.random() * 74) + '%';
                b.style.bottom = '18px';
                b.innerHTML = ico('starFilled', 15);
                b.onclick = (ev) => {
                    ev.stopPropagation();
                    b.remove();
                    playPetSfx('squeak');
                    caughtThisRound++;
                    const act = container.querySelector('#an-dp-actor');
                    if (act) { act.classList.add('hop'); setTimeout(() => act.classList.remove('hop'), 220); }
                    p.energy = Math.max(10, p.energy - 4);
                    p.fullness = Math.max(20, p.fullness - 3);
                    p.joy = Math.min(100, p.joy + 6);
                    p.bond = Math.min(100, p.bond + 1);
                    const prevSt = getDoughStage(p.xp);
                    const playGain = caughtThisRound <= 6 ? 6 : 2;
                    p.xp += playGain;
                    let ritualMsg = '';
                    if (caughtThisRound >= 3 && p.dailyDone && !p.dailyDone.play) {
                        p.dailyDone.play = true;
                        p.xp += 45;
                        ritualMsg = L(' · 完成今日玩耍儀式 +45 XP！', ' · Daily Play Ritual +45 XP!');
                        logDiary(p, `一起追接星光泡泡玩得不亦樂乎，完成今日玩耍儀式！`, `Chased starlight bubbles together—completed today's play ritual!`);
                        window.SafeSanctuary?.recordActivity({ featureId: 'animals', labelZh: '麵糰追星玩耍', labelEn: 'Dough Pet Playtime', dewdrops: 2, silent: true });
                    }
                    p.lastVisitAt = Date.now();
                    const nextSt = getDoughStage(p.xp);
                    // Update all 5 stat bars live without clobbering label spans
                    const liveBars = container.querySelectorAll('.an-stat-box');
                    const statVals = [p.fullness, p.joy, p.clean, p.energy, p.bond];
                    statVals.forEach((val, idx) => {
                        if (liveBars[idx]) {
                            const vEl = liveBars[idx].querySelector('.an-stat-val');
                            const fEl = liveBars[idx].querySelector('.an-stat-fill');
                            if (vEl) vEl.textContent = `${val}%`;
                            if (fEl) fEl.style.width = `${val}%`;
                        }
                    });
                    if (nextSt > prevSt) {
                        stopPlayMinigame();
                        window.SafeFX?.burst(act || curHab, { count: 32, shape: ['star', 'petal'], colors: ['#F4DC9A', '#7A9F6E', '#D67D68', '#EBA695'], speed: 5.2 });
                        window.triggerHaptic?.([15, 30, 20]);
                        let milestoneMsg;
                        if (nextSt === 4) {
                            const evo = ensureStage4Evolution(p) || pickLeadingEvo(p);
                            milestoneMsg = L(`發光進化！！開心玩耍後，${p.name} 正式蛻變成【${evo.name}】啦！`, `EVOLUTION!! Joyful playtime helped ${p.name} blossom into [${evo.nameEn}]!`);
                        } else {
                            logDiary(p, `${p.name} 在玩耍中邁入第 ${nextSt + 1} 階段！`, `${p.name} reached Stage ${nextSt + 1} during playtime!`);
                            milestoneMsg = L(`長大了一階段！！開心玩耍讓 ${p.name} 邁入新階段！`, `NEW MILESTONE!! Joyful playtime sparked a growth milestone!`);
                        }
                        saveDoughPet();
                        renderRaiseView(milestoneMsg, 'ecstatic', 'hop');
                    } else if (p.energy <= 14) {
                        stopPlayMinigame();
                        saveDoughPet();
                        renderRaiseView(L('玩得超盡興也累呼呼啦～現在最適合蓋被午睡補充元氣喔！', 'What a fun play session! Ready for a cozy blanket nap to recharge!'), 'nap');
                    } else {
                        saveDoughPet();
                        const spEl = container.querySelector('#an-dp-speech');
                        if (spEl) spEl.textContent = L(`接住星光！(+${playGain} XP · 累計 ${p.xp} XP · 元氣 ${p.energy}%)${ritualMsg}`, `Caught a star! (+${playGain} XP · ${p.xp} XP · Energy ${p.energy}%)${ritualMsg}`);
                    }
                };
                curHab.appendChild(b);
                setTimeout(() => b.remove(), 3150);
            }, 950);
        };

        wrap.querySelector('#an-dp-bath').onclick = () => {
            stopPlayMinigame(); state.raiseTray = null; p.napping = false; saveDoughPet();
            state.bathMode = !state.bathMode;
            renderRaiseView(state.bathMode ? L('放好溫熱檜木澡水啦！輕點麵糰幫牠搓出薰衣草泡泡吧', 'Warm Hinoki tub is drawn! Tap Dough to scrub soothing bubbles') : L('擦乾身體香噴噴的，好舒服！', 'Toweled off warm and squeaky clean!'));
        };

        wrap.querySelector('#an-dp-nap').onclick = () => {
            stopPlayMinigame(); state.raiseTray = null; state.bathMode = false;
            p.napping = !p.napping;
            if (p.napping) {
                playPetSfx('purr');
                p.joy = Math.min(100, p.joy + 8);
                p.energy = Math.min(100, p.energy + 18);
                let napMsg = L('幫你蓋好繡花小棉被囉～靜靜休息補充元氣中 ( ˘ ³˘)', 'Tucked snugly under the quilted blanket—recharging gently…');
                if (p.dailyDone && !p.dailyDone.nap) {
                    const prevSt = getDoughStage(p.xp);
                    p.dailyDone.nap = true;
                    p.xp += 45;
                    logDiary(p, `蓋上溫暖小被子安心小憩，完成今日午睡儀式 (+45 XP)。`, `Tucked in for a restful nap—daily rest ritual complete (+45 XP).`);
                    window.SafeSanctuary?.recordActivity({ featureId: 'animals', labelZh: '麵糰蓋被小憩', labelEn: 'Dough Pet Nap Ritual', dewdrops: 2, silent: true });
                    const evo = ensureStage4Evolution(p);
                    if (evo) {
                        napMsg = L(`發光進化！！在安心小憩後，${p.name} 正式蛻變成【${evo.name}】啦！`, `EVOLUTION!! After a cozy nap, ${p.name} blossomed into [${evo.nameEn}]!`);
                    } else if (getDoughStage(p.xp) > prevSt) {
                        napMsg = L(`蓋上小棉被好安心～完成今日小憩儀式 +45 XP，還長大了一階段！`, `So snug under the quilt~ Daily Nap Ritual +45 XP & a new growth stage!`);
                    } else {
                        napMsg = L('蓋上小棉被好安心～完成今日小憩儀式 +45 XP！', 'So snug under the quilt~ Daily Nap Ritual +45 XP!');
                    }
                }
                saveDoughPet();
                renderRaiseView(napMsg, 'nap');
                return;
            }
            saveDoughPet();
            renderRaiseView();
        };

        const renameBar = wrap.querySelector('#an-dp-rename-bar');
        const renameInput = wrap.querySelector('#an-dp-rename-input');
        const commitRename = () => {
            const next = (renameInput?.value || '').trim().slice(0, 14);
            if (next) { p.name = next; saveDoughPet(); renderRaiseView(L(`從今天起我就叫「${next}」囉！(❁´◡\`❁)`, `From today, call me "${next}"! (❁´◡\`❁)`)); }
            else if (renameBar) renameBar.style.display = 'none';
        };
        wrap.querySelector('#an-dp-rename').onclick = () => {
            if (!renameBar) return;
            const opening = renameBar.style.display === 'none';
            renameBar.style.display = opening ? 'flex' : 'none';
            if (opening && renameInput) { renameInput.value = p.name; renameInput.focus(); renameInput.select?.(); }
        };
        wrap.querySelector('#an-dp-rename-save').onclick = commitRename;
        wrap.querySelector('#an-dp-rename-cancel').onclick = () => { if (renameBar) renameBar.style.display = 'none'; };
        if (renameInput) {
            renameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); commitRename(); }
                else if (e.key === 'Escape' && renameBar) { renameBar.style.display = 'none'; }
            });
        }
        wrap.querySelector('#an-dp-portrait').onclick = () => exportCompanionPortraitPNG(p);
        wrap.querySelector('#an-open-diary').onclick = () => {
            const list = container.querySelector('#an-diary-list');
            const logs = p.diary || [];
            list.innerHTML = logs.map(entry => `
                <div class="an-diary-item">
                    <span class="an-diary-date">${escapeHTML(entry.date)}</span>
                    <span>${escapeHTML(L(entry.zh, entry.en))}</span>
                </div>
            `).join('');
            container.querySelector('#an-diary-overlay').classList.add('open');
        };
        wrap.querySelector('#an-open-evo').onclick = () => {
            const grid = container.querySelector('#an-evo-grid');
            const summaryEl = container.querySelector('#an-evo-summary');
            const detailEl = container.querySelector('#an-evo-detail');
            const unlocked = p.unlockedEvos || [];
            const pct = Math.round((unlocked.length / Math.max(1, EVO_FORMS.length)) * 100);
            if (detailEl) { detailEl.style.display = 'none'; detailEl.innerHTML = ''; }
            if (summaryEl) {
                summaryEl.innerHTML = `
                    <div class="an-evo-prog-top">
                        <span>${L(`已收集解鎖 ${unlocked.length} / ${EVO_FORMS.length} 種完全體模樣`, `Unlocked ${unlocked.length} / ${EVO_FORMS.length} Evolved Forms`)}</span>
                        <strong>${pct}%</strong>
                    </div>
                    <div class="an-evo-prog-track"><div class="an-evo-prog-fill" style="width:${pct}%;"></div></div>
                    <div class="an-evo-prog-hint">${L('未解鎖的形態會維持神秘剪影，餵食對應點心並陪伴長大到完全體即可揭開全貌！', 'Undiscovered forms stay as mystery silhouettes—feed their favorite treat and raise to full growth to reveal!')}</div>
                `;
            }

            const renderDetail = (ev, has, cnt) => {
                if (!detailEl) return;
                if (!has) {
                    detailEl.style.display = 'flex';
                    detailEl.innerHTML = `
                        <div class="an-evo-detail-art is-locked">
                            <div class="an-evo-sil-wrap">${renderDoughPetSVG({ xp: 2400, evolvedId: ev.id, traits: {}, napping: false }, 'happy').replace(/width="\d+" height="\d+"/, 'width="116" height="106"')}</div>
                            <span class="an-evo-lock-tag">${ico('lock', 12)}<span>${L('尚未解鎖', 'Locked')}</span></span>
                        </div>
                        <div class="an-evo-detail-info">
                            <strong>??? ${L('神秘毛孩剪影', 'Mystery Silhouette')}</strong>
                            <p>${L(`這隻毛孩還躲在溫室剪影裡！試著在養成過程中多多餵食「${ev.snackZh}」，陪牠一步步長大至第 5 階段（完全體）就會現出完整可愛模樣喔！`, `Still hidden in shadow! Feed "${ev.snackEn}" while raising your Dough to Stage 5 to unlock its full appearance.`)}</p>
                            <button type="button" class="an-icon-btn" id="an-evo-detail-close">${L('收起線索', 'Close Clue')}</button>
                        </div>
                    `;
                    detailEl.querySelector('#an-evo-detail-close').onclick = () => { detailEl.style.display = 'none'; };
                    return;
                }
                detailEl.style.display = 'flex';
                detailEl.innerHTML = `
                    <div class="an-evo-detail-art">
                        ${renderDoughPetSVG({ xp: 2400, evolvedId: ev.id, traits: {}, napping: false }, 'happy').replace(/width="\d+" height="\d+"/, 'width="124" height="114"')}
                    </div>
                    <div class="an-evo-detail-info">
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <strong style="font-size:0.95rem;">${L(ev.name, ev.nameEn)}</strong>
                            <span class="an-day-pill">${L(`已培育 ${cnt} 次`, `Raised ×${cnt}`)}</span>
                        </div>
                        <p style="margin:2px 0;">${L(ev.bio, ev.bioEn)}</p>
                        <div class="an-evo-quote">「${L(ev.line, ev.lineEn)}」</div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
                            <button type="button" class="an-icon-btn active" id="an-evo-detail-png">${ico('download', 12)}<span>${L('預覽並存寫真 PNG', 'Preview & Save PNG')}</span></button>
                            <button type="button" class="an-icon-btn" id="an-evo-detail-close">${L('收起', 'Close')}</button>
                        </div>
                    </div>
                `;
                detailEl.querySelector('#an-evo-detail-png').onclick = () => {
                    exportCompanionPortraitPNG({ ...p, name: L(ev.name, ev.nameEn), xp: Math.max(2400, p.xp), evolvedId: ev.id, traits: { [ev.id]: 10 }, napping: false });
                };
                detailEl.querySelector('#an-evo-detail-close').onclick = () => { detailEl.style.display = 'none'; };
            };

            grid.innerHTML = EVO_FORMS.map(ev => {
                const has = unlocked.includes(ev.id);
                const cnt = (p.evoCounts && p.evoCounts[ev.id]) || (has ? 1 : 0);
                const svgThumb = renderDoughPetSVG({ xp: 2400, evolvedId: ev.id, traits: {}, napping: false }, 'happy').replace(/width="\d+" height="\d+"/, 'width="74" height="68"');
                return `<button type="button" class="an-codex-cell an-evo-card ${has ? 'seen' : 'locked'}" data-evo-id="${ev.id}" aria-label="${has ? L(ev.name, ev.nameEn) : L('未解鎖神秘形態', 'Locked mystery form')}">
                    <div class="an-evo-art-box ${has ? '' : 'is-silhouette'}">
                        ${svgThumb}
                        ${has ? '' : `<span class="an-evo-qmark" aria-hidden="true">${ico('lock', 13)}</span>`}
                    </div>
                    <strong style="font-size:0.78rem;">${has ? L(ev.name, ev.nameEn) : '???'}</strong>
                    <span style="font-size:0.64rem;color:var(--an-sub);line-height:1.35;">${has ? L('已解鎖 · 點我看大圖', 'Unlocked · Tap to inspect') : L(`提示：${ev.snackZh}`, `Clue: ${ev.snackEn}`)}</span>
                    ${has ? `<span class="an-day-pill">${L(`培育 ${cnt} 次`, `×${cnt}`)}</span>` : ''}
                </button>`;
            }).join('');
            grid.querySelectorAll('[data-evo-id]').forEach(btn => {
                btn.onclick = () => {
                    const ev = EVO_FORMS.find(x => x.id === btn.dataset.evoId);
                    if (!ev) return;
                    const has = unlocked.includes(ev.id);
                    const cnt = (p.evoCounts && p.evoCounts[ev.id]) || (has ? 1 : 0);
                    renderDetail(ev, has, cnt);
                };
            });
            container.querySelector('#an-evo-overlay').classList.add('open');
        };
        const newBtn = wrap.querySelector('#an-dp-new');
        if (newBtn) {
            newBtn.onclick = () => {
                const keepUnlocked = [...(p.unlockedEvos || [])];
                const keepCounts = { ...(p.evoCounts || {}) };
                const keepRoom = p.room || 'greenhouse';
                state.doughPet = Object.assign(defaultDoughPet(), { unlockedEvos: keepUnlocked, evoCounts: keepCounts, room: keepRoom });
                saveDoughPet();
                renderRaiseView(L('一顆嶄新軟呼呼的溫室小酵芽誕生了！這趟慢慢陪伴，看看會長成哪種毛孩吧！', 'A fresh baby dough seed arrived in the woven basket! Enjoy another slow, tender raising journey!'));
            };
        }
    };

    return { renderRaiseView, stopPlayMinigame, stopRaiseAmbient };
};
