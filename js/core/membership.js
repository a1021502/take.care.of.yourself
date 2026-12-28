/*
 * Safe Space - Ethical Sanctuary Pass & Counseling Clinic Licensing (v4.3)
 * Ethical Charter:
 * - Crisis SOS, Breathing, Mood Weather Check-In, PIN Lock & Discreet Cover are PERMANENTLY FREE.
 * - Full Sanctuary Pass (Buyout / Yearly Supporter) & Counseling Clinic / University Group Codes
 *   sustain zero-ad, zero-tracking independent development.
 * - Default state keeps all 14 features 100% unlocked for creator & standalone testing,
 *   while exposing complete redemption, tier matrix, and StoreKit/Play Billing hooks.
 */

window.SafeMembership = (() => {
    const KEY = 'safeSpaceMembershipV1';
    const L = (zh, en) => (window.SafeUI ? window.SafeUI.L(zh, en) : zh);
    const ico = (name, size = 15) => (window.SafeUI ? window.SafeUI.ico(name, size) : '');

    // Structured Clinic / Campus / Supporter Redemption Registry + Checksum Pattern
    const PARTNER_CODES = Object.freeze({
        'CLINIC-WARM-2026': { tier: 'clinic', orgZh: '合作心理諮商所團體通行證', orgEn: 'Partner Counseling Clinic Pass' },
        'CAMPUS-CARE-2026': { tier: 'clinic', orgZh: '大專院校心輔中心公益授權', orgEn: 'University Counseling Center Pass' },
        'SAFE-SUPPORTER-PRO': { tier: 'pro', orgZh: '平安空間溫室贊助永久通行證', orgEn: 'Safe Space Lifetime Supporter Pass' }
    });

    const PERMANENTLY_FREE = Object.freeze([
        { zh: '安全網 SOS 危機支援與緊急專線（1925 / 988）', en: 'Safety Net SOS & 24/7 crisis hotlines' },
        { zh: '基礎呼吸練習、心情天氣打卡與全部核心調節工具', en: 'Core breathing, mood weather check-in & grounding tools' },
        { zh: '4 位數本機隱私鎖（支援手機指紋／臉部辨識）與 JSON 本機備份', en: '4-digit local PIN + Biometric unlock & JSON backup' }
    ]);

    const PRO_BENEFITS = Object.freeze([
        { zh: '完整 120 種生態瓶植物圖鑑 × 8 階麵糰精靈深度養成', en: 'Full 120-flora terrarium atlas & 8-form Dough evolution' },
        { zh: '無限期「1 分鐘諮商前整理單」精品 PDF / Markdown 匯出', en: 'Unlimited boutique Pre-Session Therapy Prep PDF/MD exports' },
        { zh: '呼吸語音棚真人溫暖語音包 × 零知識 E2EE 跨裝置雲端同步', en: 'Human Voice Studio packs & Zero-Knowledge E2EE Cloud Sync' },
        { zh: '100% 無廣告、不追蹤、支持獨立心理健康開發者與公益授權', en: '100% ad-free, zero tracking, funding campus & clinic access' }
    ]);

    const loadState = () => {
        const raw = typeof SafeStorage !== 'undefined' ? SafeStorage.getJSON(KEY, null) : null;
        if (!raw || typeof raw !== 'object') {
            return { tier: 'creator_full', code: '', orgZh: '', orgEn: '', activatedAt: 0 };
        }
        return {
            tier: String(raw.tier || 'creator_full'),
            code: String(raw.code || ''),
            orgZh: String(raw.orgZh || ''),
            orgEn: String(raw.orgEn || ''),
            activatedAt: Number(raw.activatedAt) || 0
        };
    };

    const saveState = (next) => {
        if (typeof SafeStorage !== 'undefined') SafeStorage.setJSON(KEY, next);
        return next;
    };

    const isProUnlocked = () => {
        const st = loadState();
        return st.tier !== 'free_preview';
    };

    const getTierBadgeLabel = () => {
        const st = loadState();
        if (st.tier === 'clinic') return L(st.orgZh || '機構團體授權通行證', st.orgEn || 'Clinic / Campus Pass');
        if (st.tier === 'pro') return L('溫室永久通行證 (Pro)', 'Sanctuary Pro Pass');
        if (st.tier === 'free_preview') return L('免費倫理版預覽中', 'Free Ethical Tier Preview');
        return L('完整開發測試版（全功能已解鎖）', 'Full Edition (All Features Unlocked)');
    };

    const verifyStructuredChecksum = (code) => {
        // Format: PREFIX-BBBB-XXCC where CC is base-36 FNV check tag over PREFIX-BBBB-XX
        const m = code.match(/^(CLINIC|CAMPUS|SAFE)-([A-Z0-9]{4})-([A-Z0-9]{2})([A-Z0-9]{2})$/);
        if (!m) return false;
        const payload = `${m[1]}-${m[2]}-${m[3]}`;
        let h = 2166136261;
        for (let i = 0; i < payload.length; i++) h = Math.imul(h ^ payload.charCodeAt(i), 16777619) >>> 0;
        const expected = (h % 1296).toString(36).toUpperCase().padStart(2, '0');
        return m[4] === expected;
    };

    const redeemCode = (rawCode) => {
        const clean = String(rawCode || '').trim().toUpperCase();
        if (!clean) return { ok: false, error: L('請輸入通行碼或機構授權碼。', 'Please enter a pass or clinic code.') };
        if (PARTNER_CODES[clean]) {
            const meta = PARTNER_CODES[clean];
            const saved = saveState({ tier: meta.tier, code: clean, orgZh: meta.orgZh, orgEn: meta.orgEn, activatedAt: Date.now() });
            window.SafeSanctuary?.renderHomePulse();
            return { ok: true, state: saved, message: L(`已成功啟用：${meta.orgZh}！`, `Activated: ${meta.orgEn}!`) };
        }
        if (verifyStructuredChecksum(clean)) {
            const isClinic = !clean.startsWith('SAFE-');
            const saved = saveState({
                tier: isClinic ? 'clinic' : 'pro',
                code: clean,
                orgZh: isClinic ? '特約諮商機構專屬授權' : '平安空間贊助通行證',
                orgEn: isClinic ? 'Verified Partner Clinic License' : 'Verified Sanctuary Supporter Pass',
                activatedAt: Date.now()
            });
            window.SafeSanctuary?.renderHomePulse();
            return { ok: true, state: saved, message: L(`已啟用授權碼 ${clean}！`, `Activated license ${clean}!`) };
        }
        return { ok: false, error: L('授權碼驗證未通過，請確認大小寫或連字號是否輸入正確。', 'Invalid license code. Please check the characters and try again.') };
    };

    const openMembershipModal = () => {
        if (typeof document === 'undefined' || !document.body) return;
        const existing = document.getElementById('safe-membership-modal');
        if (existing) existing.remove();

        const ov = document.createElement('div');
        ov.id = 'safe-membership-modal';
        ov.className = 'safe-hub-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', L('溫室通行證與諮商機構授權', 'Sanctuary Pass & Clinic License'));

        const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));
        let releaseFocus = null;
        const close = () => {
            if (releaseFocus) { releaseFocus(); releaseFocus = null; }
            ov.remove();
        };
        ov._safeClose = close;

        const render = () => {
            const st = loadState();
            const isNative = Boolean(window.SafeNative && window.SafeNative.isNative());
            ov.innerHTML = `
                <div class="safe-hub-card" style="max-width:480px;">
                    <div class="safe-hub-head">
                        <div style="display:flex;align-items:center;gap:8px;">
                            ${ico('crown', 18)}
                            <strong>${L('溫室通行證・倫理分級與機構授權', 'Sanctuary Pass & Clinic Licensing')}</strong>
                        </div>
                        <button type="button" class="safe-hub-close" id="sm-close" aria-label="${L('關閉', 'Close')}">${ico('close', 16)}</button>
                    </div>
                    <div class="safe-hub-body" style="gap:12px;">
                        <div class="sh-letter-card" style="gap:5px;">
                            <div style="font-size:0.74rem;font-weight:800;color:var(--primary-dark);">${L('目前身分狀態', 'Current Access Status')}</div>
                            <div style="font-size:1rem;font-weight:900;color:var(--text-main);">${esc(getTierBadgeLabel())}</div>
                            ${st.code ? `<div style="font-size:0.74rem;color:var(--text-sub);">${L('已綁定代碼：', 'Code: ')}${esc(st.code)}</div>` : ''}
                        </div>

                        <div class="sh-section">
                            <h4>${ico('shield', 14)} <span>${L('永久免費倫理承諾（絕不設付費牆）', 'Permanently Free Forever (Never Paywalled)')}</span></h4>
                            <ul style="margin:0;padding-left:18px;font-size:0.8rem;line-height:1.7;color:var(--text-main);">
                                ${PERMANENTLY_FREE.map((it) => `<li>${esc(L(it.zh, it.en))}</li>`).join('')}
                            </ul>
                        </div>

                        <div class="sh-section">
                            <h4>${ico('sparkles', 14)} <span>${L('溫室完整通行證（買斷 NT$290 / 機構團體授權）', 'Full Sanctuary Pass (NT$290 One-Time Buyout / Clinic License)')}</span></h4>
                            <ul style="margin:0;padding-left:18px;font-size:0.8rem;line-height:1.7;color:var(--text-main);">
                                ${PRO_BENEFITS.map((it) => `<li>${esc(L(it.zh, it.en))}</li>`).join('')}
                            </ul>
                            <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:10px;">
                                <button type="button" class="sh-act-btn primary" id="sm-buyout" style="flex:1;justify-content:center;">
                                    ${ico('gift', 14)} <span>${isNative ? L('App Store / Play 單次買斷', 'Lifetime In-App Purchase') : L('買斷通行證方案（無訂閱壓力）', 'Lifetime Buyout Tier')}</span>
                                </button>
                                <button type="button" class="sh-act-btn" id="sm-toggle-preview">
                                    ${st.tier === 'free_preview' ? L('恢復完整版', 'Restore Full') : L('預覽免費版標示', 'Preview Free Tier')}
                                </button>
                            </div>
                        </div>

                        <div class="sh-section">
                            <h4>${ico('book', 14)} <span>${L('心理諮商所 / 大專院校團體兌換碼', 'Clinic / Campus Group Redemption Code')}</span></h4>
                            <div style="display:flex;gap:6px;">
                                <input type="text" id="sm-code-inp" class="sh-input" style="flex:1;text-transform:uppercase;" placeholder="XXXX-XXXX-XXXX" aria-label="${L('輸入機構或贊助授權碼', 'Enter clinic or supporter license code')}">
                                <button type="button" class="sh-act-btn primary" id="sm-redeem">${L('兌換', 'Redeem')}</button>
                            </div>
                            <div id="sm-msg" style="font-size:0.78rem;font-weight:700;color:var(--primary-dark);margin-top:6px;min-height:1.2em;"></div>
                        </div>
                    </div>
                </div>
            `;

            ov.querySelector('#sm-close').onclick = close;
            ov.onclick = (e) => { if (e.target === ov) close(); };
            const setMsg = (txt, err = false) => {
                const el = ov.querySelector('#sm-msg');
                if (el) { el.textContent = txt; el.style.color = err ? 'var(--accent-warm)' : 'var(--primary-dark)'; }
            };
            const redeemNow = () => {
                const res = redeemCode(ov.querySelector('#sm-code-inp').value);
                if (res.ok) {
                    render();
                    setMsg(res.message);
                } else {
                    setMsg(res.error, true);
                }
            };
            ov.querySelector('#sm-redeem').onclick = redeemNow;
            const codeInp = ov.querySelector('#sm-code-inp');
            if (codeInp) {
                codeInp.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') { e.preventDefault(); redeemNow(); }
                });
            }
            ov.querySelector('#sm-toggle-preview').onclick = () => {
                const cur = loadState();
                saveState({ ...cur, tier: cur.tier === 'free_preview' ? 'creator_full' : 'free_preview' });
                window.SafeSanctuary?.renderHomePulse();
                render();
            };
            ov.querySelector('#sm-buyout').onclick = () => {
                setMsg(isNative
                    ? L('已就緒 StoreKit / Play Billing 商品編號（app.safespace.buyout.lifetime），上架簽署後即可即時結帳。', 'Ready for StoreKit / Play Billing SKU (app.safespace.buyout.lifetime) once store signing is configured.')
                    : L('目前為完整開箱測試版，所有功能皆已開放。正式販售時可直連 Gumroad / App Store 買斷結帳或發放機構兌換碼！', 'All features are unlocked in this build. Connect Gumroad / App Store buyout or issue Clinic codes when launching!'));
            };
        };

        render();
        document.body.appendChild(ov);
        if (window.SafeUI && typeof window.SafeUI.trapFocus === 'function') {
            releaseFocus = window.SafeUI.trapFocus(ov, close);
        }
    };

    return Object.freeze({
        loadState,
        isProUnlocked,
        getTierBadgeLabel,
        redeemCode,
        openMembershipModal
    });
})();
