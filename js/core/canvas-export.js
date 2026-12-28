/*
 * Safe Space - Shared Canvas Keepsake Exporter (v3.0)
 * Unifies CJK/EN line-wrapping, warm framed canvas cards with bespoke themed Dough Spirit artwork,
 * and cross-platform PNG saving (desktop download + iOS/WebView long-press preview modal).
 */

window.SafeCanvasExport = (() => {
    const wrapLines = (ctx, text, maxWidth) => {
        const out = [];
        const paragraphs = String(text ?? '').split(/\r?\n/);
        for (const para of paragraphs) {
            if (!para) {
                out.push('');
                continue;
            }
            const isMostlyLatin = /^[\x00-\x7F\s.,!?'"():;\-]+$/.test(para);
            if (isMostlyLatin) {
                const words = para.split(/\s+/);
                let line = '';
                for (const w of words) {
                    const test = line ? `${line} ${w}` : w;
                    if (ctx.measureText(test).width > maxWidth && line) {
                        out.push(line);
                        line = w;
                    } else {
                        line = test;
                    }
                }
                if (line) out.push(line);
            } else {
                let line = '';
                for (const ch of Array.from(para)) {
                    if (ctx.measureText(line + ch).width > maxWidth && line) {
                        out.push(line);
                        line = ch;
                    } else {
                        line += ch;
                    }
                }
                if (line) out.push(line);
            }
        }
        return out;
    };

    // Draw adorable hand-crafted Dough Spirit directly onto Canvas 2D with theme props
    const drawDoughSpirit = (ctx, cx, cy, r, theme = 'music', alpha = 1) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = alpha;
        const s = r / 50;
        ctx.scale(s, s);

        // Soft aura behind Dough
        ctx.fillStyle = theme === 'shield' ? 'rgba(214,125,104,0.16)'
            : theme === 'dive' ? 'rgba(110,143,159,0.16)'
            : theme === 'dbt' ? 'rgba(155,110,159,0.15)'
            : 'rgba(122,159,110,0.15)';
        ctx.beginPath();
        ctx.arc(0, 4, 52, 0, Math.PI * 2);
        ctx.fill();

        // Plush Porcelain Dough silhouette (unified 10-o'clock greenhouse light)
        const bodyG = ctx.createRadialGradient(-12, -16, 4, 0, 4, 46);
        bodyG.addColorStop(0, '#FFFDF9');
        bodyG.addColorStop(0.7, '#F9F2E7');
        bodyG.addColorStop(1, '#E8DDD0');
        ctx.fillStyle = bodyG;
        ctx.strokeStyle = '#5C5552';
        ctx.lineWidth = 2.8;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.bezierCurveTo(-24, -34, -40, -18, -40, 12);
        ctx.bezierCurveTo(-40, 34, -24, 44, 0, 44);
        ctx.bezierCurveTo(24, 44, 40, 34, 40, 12);
        ctx.bezierCurveTo(40, -18, 24, -34, 0, -34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 10-o'clock soft highlight arc
        ctx.strokeStyle = 'rgba(255,255,255,0.78)';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-24, -14); ctx.quadraticCurveTo(-14, -26, 2, -26); ctx.stroke();

        // Unified Peach-Rose cheeks
        ctx.fillStyle = 'rgba(245, 189, 178, 0.82)';
        ctx.beginPath(); ctx.ellipse(-21, 14, 7, 4.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(21, 14, 7, 4.3, 0, 0, Math.PI * 2); ctx.fill();

        // Expression by theme (upper-left catchlights)
        ctx.strokeStyle = '#5C5552';
        ctx.fillStyle = '#5C5552';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        if (theme === 'music' || theme === 'dbt') {
            ctx.beginPath(); ctx.moveTo(-20, 4); ctx.quadraticCurveTo(-14, -2, -8, 4); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(8, 4); ctx.quadraticCurveTo(14, -2, 20, 4); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.arc(-14, 4, 3.8, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(14, 4, 3.8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(-15.3, 2.7, 1.3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(12.7, 2.7, 1.3, 0, Math.PI * 2); ctx.fill();
        }
        // Gentle smile
        ctx.beginPath();
        ctx.moveTo(-6, 15);
        ctx.quadraticCurveTo(0, 21, 6, 15);
        ctx.stroke();

        // Bespoke theme accessories
        if (theme === 'music') {
            // Headphones + floating eighth note
            ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 3.6;
            ctx.beginPath(); ctx.arc(0, -4, 41, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
            ctx.fillStyle = '#EBF2EA'; ctx.strokeStyle = '#58754F'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.roundRect(-47, -8, 11, 22, 5); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(36, -8, 11, 22, 5); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#C9A24B'; ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.ellipse(38, -26, 5, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(42, -26); ctx.lineTo(42, -43); ctx.lineTo(52, -39); ctx.stroke();
        } else if (theme === 'garden') {
            // Matcha twin sprout + tiny leaf halo
            ctx.strokeStyle = '#58754F'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -45); ctx.stroke();
            ctx.fillStyle = '#7A9F6E';
            ctx.beginPath(); ctx.ellipse(-9, -46, 9, 4.5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#A9C99E';
            ctx.beginPath(); ctx.ellipse(9, -46, 9, 4.5, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (theme === 'dive') {
            // Smooth geometrically crisp Crescent moon crown (no bezier kink!) + starlight sparkles
            ctx.fillStyle = '#F4DC9A'; ctx.strokeStyle = '#8F6A22'; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(0, -45, 10, 0.45, Math.PI * 1.55, false);
            ctx.arc(4.8, -45, 8.2, Math.PI * 1.4, 0.6, true);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#D4A373';
            [[-36, -28, 4], [38, -24, 5], [30, -42, 3]].forEach(([sx, sy, sr]) => {
                ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
            });
        } else if (theme === 'artist') {
            // Painter beret + tiny brush
            ctx.fillStyle = '#D67D68'; ctx.strokeStyle = '#5C5552'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.ellipse(-4, -33, 25, 10, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-6, -42); ctx.lineTo(-9, -48); ctx.stroke();
            ctx.strokeStyle = '#8C6D46'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(30, 26); ctx.lineTo(48, 8); ctx.stroke();
            ctx.fillStyle = '#7A9F6E';
            ctx.beginPath(); ctx.arc(50, 6, 4.5, 0, Math.PI * 2); ctx.fill();
        } else if (theme === 'shield') {
            // Warm heart held in front + golden lighthouse glow
            ctx.fillStyle = '#D67D68';
            ctx.beginPath();
            ctx.moveTo(0, 38);
            ctx.bezierCurveTo(-14, 28, -16, 18, -8, 16);
            ctx.bezierCurveTo(-3, 15, 0, 19, 0, 22);
            ctx.bezierCurveTo(0, 19, 3, 15, 8, 16);
            ctx.bezierCurveTo(16, 18, 14, 28, 0, 38);
            ctx.fill();
        } else if (theme === 'dbt') {
            // Wise Mind lotus petals beneath + balance sparkles
            ctx.fillStyle = '#E1BEE7'; ctx.strokeStyle = '#7E5785'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(-20, 42, 14, 6, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(20, 42, 14, 6, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#F3E5F5';
            ctx.beginPath(); ctx.ellipse(0, 44, 15, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        ctx.restore();
    };

    const drawFramedCard = (ctx, width, height, opts = {}) => {
        const bg = opts.bg || '#FCFAF7';
        const borderColor = opts.borderColor || opts.border || '#7A9F6E';
        const borderWidth = opts.borderWidth || 4;
        const inset = opts.inset || 24;
        const theme = opts.doughTheme || 'garden';

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Subtle deterministic museum washi-paper fiber micro-grain (warm handmade print depth)
        ctx.save();
        ctx.fillStyle = 'rgba(120, 96, 72, 0.032)';
        for (let i = 0; i < 180; i++) {
            const gx = ((i * 197.3) % 1) * width;
            const gy = ((i * 313.7) % 1) * height;
            ctx.fillRect(gx, gy, (i % 3) + 1.2, 1.1);
        }
        ctx.restore();

        // Soft decorative corner botanical circles + central faint Dough watermark
        ctx.save();
        ctx.fillStyle = borderColor;
        ctx.globalAlpha = 0.055;
        ctx.beginPath(); ctx.arc(inset + 34, inset + 34, 72, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(width - inset - 34, height - inset - 34, 88, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Delicate centered Dough watermark so exported cards feel unmistakably Safe Space
        drawDoughSpirit(ctx, width * 0.5, height * 0.53, Math.min(width, height) * 0.22, theme, 0.075);

        // Crisp mini Dough companion badges in two corners (non-overlapping with main text)
        const cornerR = Math.max(24, Math.min(34, Math.min(width, height) * 0.045));
        drawDoughSpirit(ctx, width - inset - cornerR - 22, inset + cornerR + 22, cornerR, theme, 0.86);
        if (opts.secondaryDough !== false) {
            const altTheme = theme === 'music' ? 'garden'
                : theme === 'garden' ? 'music'
                : theme === 'dive' ? 'dbt'
                : theme === 'shield' ? 'garden'
                : 'dive';
            drawDoughSpirit(ctx, inset + cornerR + 22, height - inset - cornerR - 20, cornerR * 0.88, altTheme, 0.42);
        }

        // Frame strokes on top of background motifs
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = borderWidth;
        ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
        if (opts.doubleFrame) {
            const inner = inset + 16;
            ctx.save();
            ctx.lineWidth = 1.5;
            ctx.globalAlpha = 0.45;
            ctx.strokeRect(inner, inner, width - inner * 2, height - inner * 2);
            ctx.restore();
        }
        if (opts.kicker) {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.fillStyle = borderColor;
            ctx.font = '800 21px "Zen Maru Gothic", sans-serif';
            ctx.fillText(String(opts.kicker), width / 2, inset + 54);
            ctx.restore();
        }
        if (opts.footer) {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.fillStyle = '#66605C';
            ctx.font = '600 17px "Zen Maru Gothic", sans-serif';
            ctx.fillText(String(opts.footer), width / 2, height - inset - 28, width - inset * 2 - 140);
            ctx.restore();
        }
    };

    const triggerDownload = (dataUrl, filename) => {
        const a = document.createElement('a');
        a.download = filename;
        a.href = dataUrl;
        document.body.appendChild(a);
        a.click();
        a.remove();
    };

    const dataUrlToPngFile = async (dataUrl, filename) => {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        return new File([blob], filename, { type: 'image/png' });
    };

    const showPreviewModal = (dataUrl, filename, title = '', dims = null) => {
        const safeUrl = typeof dataUrl === 'string' ? dataUrl.trim() : '';
        const validImg = typeof isSafeImageUrl === 'function'
            ? isSafeImageUrl(safeUrl)
            : /^data:image\/(?:png|jpeg|jpg|webp);base64,/i.test(safeUrl);
        if (!validImg) return;
        const existing = document.getElementById('safe-export-modal');
        if (existing) {
            if (typeof existing._safeClose === 'function') existing._safeClose();
            else existing.remove();
        }
        const isEn = window.SafeI18n && window.SafeI18n.isEn();
        const resolvedTitle = title || (isEn ? 'Keepsake Preview' : '圖片匯出預覽');
        const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s || ''));
        const safeTitle = esc(resolvedTitle);
        const safeFile = esc(filename || 'safe-space-keepsake.png');
        const canShareFile = typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File === 'function';
        const dimLabel = dims && dims.w && dims.h ? `${dims.w} × ${dims.h} PNG` : 'PNG';

        const overlay = document.createElement('div');
        overlay.id = 'safe-export-modal';
        overlay.className = 'safe-export-modal';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', resolvedTitle);
        overlay.innerHTML = `
            <div class="safe-export-card">
                <div class="safe-export-head">
                    <div class="safe-export-head-info">
                        <strong>${safeTitle}</strong>
                        <span class="safe-export-meta" id="safe-export-dim">${esc(dimLabel)}</span>
                    </div>
                    <button type="button" class="safe-export-close" aria-label="${isEn ? 'Close preview' : '關閉預覽'}">${isEn ? 'Close' : '關閉'}</button>
                </div>
                <div class="safe-export-img-wrap">
                    <img id="safe-export-preview-img" src="${esc(safeUrl)}" alt="${safeTitle}">
                </div>
                <div class="safe-export-tip">${isEn ? 'Inspect your keepsake above. Tap Download PNG below (or long-press the image on mobile to save to Photos).' : '請先預覽上方紀念圖卡；確認沒問題後點「確認下載 PNG」（手機亦可長按圖片直接存相簿）。'}</div>
                <div class="safe-export-status" id="safe-export-status" role="status" aria-live="polite"></div>
                <div class="safe-export-actions">
                    <button type="button" class="safe-export-dl-btn" id="safe-export-confirm-dl">${isEn ? 'Download PNG' : '確認下載 PNG'}</button>
                    ${canShareFile ? `<button type="button" class="safe-export-share-btn" id="safe-export-share-btn">${isEn ? 'Share' : '分享圖片'}</button>` : ''}
                </div>
            </div>
        `;
        let releaseTrap = null;
        const close = () => {
            if (releaseTrap) { releaseTrap(); releaseTrap = null; }
            if (overlay.parentNode) overlay.remove();
        };
        overlay._safeClose = close;
        overlay.onclick = (e) => { if (e.target === overlay) close(); };
        overlay.querySelector('.safe-export-close').onclick = close;

        const imgEl = overlay.querySelector('#safe-export-preview-img');
        const dimEl = overlay.querySelector('#safe-export-dim');
        if (imgEl && dimEl && (!dims || !dims.w)) {
            imgEl.addEventListener('load', () => {
                if (imgEl.naturalWidth && imgEl.naturalHeight) {
                    dimEl.textContent = `${imgEl.naturalWidth} × ${imgEl.naturalHeight} PNG`;
                }
            }, { once: true });
        }

        const statusEl = overlay.querySelector('#safe-export-status');
        const dlBtn = overlay.querySelector('#safe-export-confirm-dl');
        if (dlBtn) {
            dlBtn.onclick = () => {
                triggerDownload(safeUrl, filename || 'safe-space-keepsake.png');
                if (statusEl) statusEl.textContent = isEn ? 'Download started!' : '已開始下載圖片！';
                dlBtn.textContent = isEn ? 'Downloaded' : '已下載 PNG';
            };
        }

        const shareBtn = overlay.querySelector('#safe-export-share-btn');
        if (shareBtn) {
            shareBtn.onclick = async () => {
                try {
                    const file = await dataUrlToPngFile(safeUrl, filename || 'safe-space-keepsake.png');
                    if (navigator.canShare && !navigator.canShare({ files: [file] })) {
                        triggerDownload(safeUrl, filename || 'safe-space-keepsake.png');
                        if (statusEl) statusEl.textContent = isEn ? 'System file share unsupported here — downloaded PNG instead.' : '此瀏覽器不支援系統分享圖片，已直接為你下載 PNG。';
                        return;
                    }
                    await navigator.share({ files: [file], title: resolvedTitle });
                    if (statusEl) statusEl.textContent = isEn ? 'Shared!' : '已開啟分享！';
                } catch (err) {
                    if (err && err.name !== 'AbortError' && statusEl) {
                        statusEl.textContent = isEn ? 'Could not open share sheet — tap Download PNG instead.' : '無法開啟分享視窗，請改點「確認下載 PNG」。';
                    }
                }
            };
        }

        document.body.appendChild(overlay);
        releaseTrap = window.SafeUI?.trapFocus ? window.SafeUI.trapFocus(overlay, close) : null;
    };

    const savePNG = (canvasOrDataUrl, filename = `safe-space-${Date.now()}.png`, opts = {}) => {
        const isCanvas = typeof canvasOrDataUrl !== 'string' && canvasOrDataUrl && typeof canvasOrDataUrl.toDataURL === 'function';
        const dataUrl = isCanvas ? canvasOrDataUrl.toDataURL('image/png') : String(canvasOrDataUrl || '');
        const dims = isCanvas ? { w: canvasOrDataUrl.width, h: canvasOrDataUrl.height } : null;

        // Always open the Keepsake Preview Modal across all platforms unless caller explicitly requests direct download
        if (!opts.direct) {
            showPreviewModal(dataUrl, filename, opts.title, dims);
            return dataUrl;
        }

        triggerDownload(dataUrl, filename);
        return dataUrl;
    };

    return Object.freeze({ wrapLines, drawDoughSpirit, drawFramedCard, savePNG, showPreviewModal });
})();
