/**
 * assets/vctrl_ui_atoms_rating.js
 * E-Commerce Review Rating Atom Module (Iframe Side).
 * Supports single-star badge (4.8), 5-star fractional gauge (0.0~5.0), and optional review count.
 *
 * [WARNING FOR DEVELOPERS & AI AGENTS]
 * This file is wrapped in an outer template literal (window.v4UIAtomsRatingScript).
 * 1. DO NOT use inner backticks or template interpolation inside this file.
 * 2. Use double quotes (") or single quotes (') and '+' concatenation only.
 */

window.v4UIAtomsRatingScript = `
(function() {
    console.log("[V4 UI Atoms Rating] Module initialized.");

    var STAR_PATH_D = 'M12 2.2c.38 0 .73.21.9.55l2.38 4.82 5.32.77c.38.06.69.32.81.68.12.36.02.76-.25 1.03l-3.85 3.75.91 5.3c.06.37-.09.75-.4.97-.31.22-.71.25-1.05.07L12 17.64l-4.77 2.5c-.34.18-.74.15-1.05-.07-.31-.22-.46-.6-.4-.97l.91-5.3-3.85-3.75c-.27-.27-.37-.67-.25-1.03.12-.36.43-.62.81-.68l5.32-.77 2.38-4.82c.17-.34.52-.55.9-.55z';

    function _clampScore(val) {
        var num = parseFloat(val);
        if (isNaN(num)) return 4.8;
        if (num < 0) num = 0;
        if (num > 5) num = 5;
        return Math.round(num * 10) / 10;
    }

    function _buildStarSlotHtml(fillPct, starSize, starColor, emptyColor) {
        var sz = Math.max(12, Math.min(48, parseInt(starSize, 10) || 16));
        var pct = Math.max(0, Math.min(100, Math.round(fillPct)));
        return '<span class="v4-rating-star-slot" style="position: relative; width: ' + sz + 'px; height: ' + sz + 'px; display: inline-flex; flex-shrink: 0;">' +
            '<svg class="v4-rating-star-svg v4-rating-star-base" viewBox="0 0 24 24" style="width: ' + sz + 'px; height: ' + sz + 'px; display: block; flex-shrink: 0;"><path d="' + STAR_PATH_D + '" fill="' + emptyColor + '"></path></svg>' +
            '<span class="v4-rating-star-fill-clip" style="position: absolute; top: 0; left: 0; width: ' + pct + '%; height: 100%; overflow: hidden; display: block;">' +
                '<svg class="v4-rating-star-svg v4-rating-star-fg" viewBox="0 0 24 24" style="width: ' + sz + 'px; height: ' + sz + 'px; display: block; flex-shrink: 0;"><path d="' + STAR_PATH_D + '" fill="' + starColor + '"></path></svg>' +
            '</span>' +
        '</span>';
    }

    function renderRatingAtom(container, skipFocusedScoreText) {
        if (!container) return;
        var mode = container.getAttribute('data-rating-mode') || 'single';
        var score = _clampScore(container.getAttribute('data-score'));
        var starColor = container.getAttribute('data-star-color') || '#323232';
        var emptyColor = container.getAttribute('data-empty-color') || '#e5e7eb';
        var textColor = container.getAttribute('data-text-color') || '#050505';
        var countColor = container.getAttribute('data-count-color') || '#64748b';
        var starSize = Math.max(12, Math.min(48, parseInt(container.getAttribute('data-star-size'), 10) || 16));
        var fontSize = Math.max(13, Math.min(48, parseInt(container.getAttribute('data-font-size'), 10) || 14));
        var showCount = container.getAttribute('data-show-count') === 'true';
        var countText = container.getAttribute('data-count-text');
        if (countText === null || countText === undefined) countText = '(128)';

        var starsWrap = container.querySelector('.v4-rating-stars');
        if (starsWrap) {
            var html = '';
            if (mode === 'single') {
                var singlePct = score > 0 ? 100 : 0;
                html = _buildStarSlotHtml(singlePct, starSize, starColor, emptyColor);
            } else {
                for (var i = 0; i < 5; i++) {
                    var itemPct = Math.max(0, Math.min(100, Math.round((score - i) * 100)));
                    html += _buildStarSlotHtml(itemPct, starSize, starColor, emptyColor);
                }
            }
            starsWrap.innerHTML = html;
        }

        var scoreEl = container.querySelector('.v4-rating-score');
        if (scoreEl) {
            var showScore = (mode !== 'stars');
            scoreEl.style.display = showScore ? 'inline-block' : 'none';
            scoreEl.style.fontSize = fontSize + 'px';
            scoreEl.style.color = textColor;
            if (!skipFocusedScoreText && document.activeElement !== scoreEl) {
                var scoreStr = score.toFixed(1);
                container.setAttribute('data-score-text', scoreStr);
                if (scoreEl.innerText !== scoreStr) {
                    scoreEl.innerText = scoreStr;
                }
            }
        }

        var countEl = container.querySelector('.v4-rating-count');
        if (countEl) {
            countEl.style.display = showCount ? 'inline-block' : 'none';
            var countFs = Math.max(13, fontSize - 1);
            countEl.style.fontSize = countFs + 'px';
            countEl.style.color = countColor;
            if (document.activeElement !== countEl && countEl.innerText !== countText) {
                countEl.innerText = countText;
            }
        }
    }

    function fitRatingDimensions(comp) {
        if (!comp) return;
        var container = comp.querySelector('.v4-rating-container') || (comp.classList.contains('v4-rating-container') ? comp : null);
        if (!container) return;

        var handles = Array.from(comp.querySelectorAll('.bychoi-drag-handle, .bychoi-resizer, .bychoi-delete-trigger'));
        var savedDisplays = handles.map(function(h) { return h.style.display; });
        handles.forEach(function(h) { h.style.display = 'none'; });

        var mode = container.getAttribute('data-rating-mode') || 'single';
        var starSize = Math.max(12, Math.min(48, parseInt(container.getAttribute('data-star-size'), 10) || 16));
        var fontSize = Math.max(13, Math.min(48, parseInt(container.getAttribute('data-font-size'), 10) || 14));
        var showCount = container.getAttribute('data-show-count') === 'true';

        var starCount = (mode === 'single') ? 1 : 5;
        var starsW = (starCount * starSize) + ((starCount - 1) * 2);

        var scoreEl = container.querySelector('.v4-rating-score');
        var countEl = container.querySelector('.v4-rating-count');
        var totalW = starsW;

        if (mode !== 'stars' && scoreEl) {
            var sW = Math.max(scoreEl.scrollWidth || 0, scoreEl.offsetWidth || 0, Math.ceil(fontSize * 1.5));
            totalW += 4 + sW;
        }
        if (showCount && countEl) {
            var cW = Math.max(countEl.scrollWidth || 0, countEl.offsetWidth || 0, 20);
            totalW += 4 + cW;
        }

        handles.forEach(function(h, idx) { h.style.display = savedDisplays[idx]; });

        var finalW = Math.max(24, Math.ceil(totalW + 4));
        var finalH = Math.max(22, Math.ceil(Math.max(starSize, fontSize * 1.3) + 6));

        comp.style.setProperty('width', finalW + 'px', 'important');
        comp.style.height = finalH + 'px';

        if (typeof window.updateHandles === 'function') {
            window.updateHandles(comp);
        }
    }

    function _parseScoreFromRawText(rawTxt) {
        if (!rawTxt) return null;
        var clean = '';
        var dotSeen = false;
        var str = String(rawTxt).trim();
        for (var i = 0; i < str.length; i++) {
            var ch = str.charAt(i);
            if (ch >= '0' && ch <= '9') {
                clean += ch;
            } else if (ch === '.' && !dotSeen) {
                clean += '.';
                dotSeen = true;
            }
        }
        if (!clean || clean === '.') return null;
        var num = parseFloat(clean);
        if (isNaN(num)) return null;
        return Math.max(0, Math.min(5, Math.round(num * 10) / 10));
    }

    function _notifyInlineRatingSync(comp, container) {
        if (!comp || !container) return;
        var payload = {
            type: 'BYCHOI_RATING_INLINE_SYNC',
            id: comp.id,
            ratingScore: _clampScore(container.getAttribute('data-score')),
            ratingCountText: container.getAttribute('data-count-text') || '',
            w: parseFloat(comp.style.width) || comp.offsetWidth || 56,
            h: parseFloat(comp.style.height) || comp.offsetHeight || 24
        };
        if (typeof window.notifyParent === 'function') {
            window.notifyParent(payload);
        } else if (window.parent && window.parent !== window) {
            window.parent.postMessage(payload, '*');
        }
    }

    function bindRatingEvents() {
        document.querySelectorAll('.v4-rating-container').forEach(function(container) {
            renderRatingAtom(container, true);
            var comp = container.closest('.bychoi-component');
            if (comp && comp.getAttribute('data-resized') !== 'true') {
                fitRatingDimensions(comp);
            }

            var scoreEl = container.querySelector('.v4-rating-score');
            if (scoreEl && !scoreEl._ratingBound) {
                scoreEl._ratingBound = true;
                scoreEl.addEventListener('input', function() {
                    var parsed = _parseScoreFromRawText(scoreEl.innerText);
                    if (parsed !== null) {
                        container.setAttribute('data-score', String(parsed));
                        container.setAttribute('data-score-text', parsed.toFixed(1));
                        renderRatingAtom(container, true);
                    }
                    var parentComp = container.closest('.bychoi-component');
                    if (parentComp) {
                        fitRatingDimensions(parentComp);
                        _notifyInlineRatingSync(parentComp, container);
                    }
                    if (typeof window.markDirty === 'function') window.markDirty();
                });
                scoreEl.addEventListener('blur', function() {
                    var parsed = _parseScoreFromRawText(scoreEl.innerText);
                    var finalScore = (parsed !== null) ? parsed : _clampScore(container.getAttribute('data-score'));
                    var formatted = finalScore.toFixed(1);
                    container.setAttribute('data-score', String(finalScore));
                    container.setAttribute('data-score-text', formatted);
                    scoreEl.innerText = formatted;
                    renderRatingAtom(container, false);
                    var parentComp = container.closest('.bychoi-component');
                    if (parentComp) {
                        fitRatingDimensions(parentComp);
                        _notifyInlineRatingSync(parentComp, container);
                    }
                    if (typeof window.markDirty === 'function') window.markDirty();
                });
            }

            var countEl = container.querySelector('.v4-rating-count');
            if (countEl && !countEl._ratingBound) {
                countEl._ratingBound = true;
                countEl.addEventListener('input', function() {
                    var txt = (countEl.innerText || '').split(String.fromCharCode(10)).join(' ').split(String.fromCharCode(13)).join('');
                    container.setAttribute('data-count-text', txt);
                    var parentComp = container.closest('.bychoi-component');
                    if (parentComp) {
                        fitRatingDimensions(parentComp);
                        _notifyInlineRatingSync(parentComp, container);
                    }
                    if (typeof window.markDirty === 'function') window.markDirty();
                });
                countEl.addEventListener('blur', function() {
                    var txt = (countEl.innerText || '').split(String.fromCharCode(10)).join(' ').split(String.fromCharCode(13)).join('').trim();
                    container.setAttribute('data-count-text', txt);
                    var parentComp = container.closest('.bychoi-component');
                    if (parentComp) {
                        fitRatingDimensions(parentComp);
                        _notifyInlineRatingSync(parentComp, container);
                    }
                    if (typeof window.markDirty === 'function') window.markDirty();
                });
            }
        });
    }

    window.renderRatingAtom = renderRatingAtom;
    window.fitRatingDimensions = fitRatingDimensions;
    window.bindRatingEvents = bindRatingEvents;

    window.v4MessageHandlers = window.v4MessageHandlers || {};

    window.v4MessageHandlers['BYCHOI_UPDATE_RATING_PROPERTIES'] = function(d) {
        if (!d) return;
        var targets = [];
        if (typeof window._getTargetComponents === 'function') {
            targets = window._getTargetComponents(d);
        } else {
            if (d.ids && Array.isArray(d.ids) && d.ids.length > 0) {
                d.ids.forEach(function(id) {
                    var el = document.getElementById(id);
                    if (el) targets.push(el);
                });
            }
            if (targets.length === 0) {
                var single = (d.id ? document.getElementById(d.id) : null) || document.querySelector('.bychoi-component.selected');
                if (single) targets.push(single);
            }
        }

        var ratingComps = targets.filter(function(comp) {
            return comp && (comp.querySelector('.v4-rating-container') || comp.classList.contains('v4-rating-container'));
        });
        if (ratingComps.length === 0) return;

        if (window.V4UndoManager) window.V4UndoManager.saveState();

        ratingComps.forEach(function(comp) {
            var container = comp.querySelector('.v4-rating-container') || (comp.classList.contains('v4-rating-container') ? comp : null);
            if (!container) return;

            var shouldAutoFit = false;

            if (d.ratingMode !== undefined) {
                container.setAttribute('data-rating-mode', d.ratingMode);
                shouldAutoFit = true;
            }
            if (d.ratingScore !== undefined) {
                var nextScore = _clampScore(d.ratingScore);
                container.setAttribute('data-score', String(nextScore));
                container.setAttribute('data-score-text', nextScore.toFixed(1));
                shouldAutoFit = true;
            }
            if (d.ratingShowCount !== undefined) {
                var isShow = (d.ratingShowCount === true || d.ratingShowCount === 'true');
                container.setAttribute('data-show-count', isShow ? 'true' : 'false');
                shouldAutoFit = true;
            }
            if (d.ratingCountText !== undefined) {
                container.setAttribute('data-count-text', String(d.ratingCountText));
                var cEl = container.querySelector('.v4-rating-count');
                if (cEl) cEl.innerText = String(d.ratingCountText);
                shouldAutoFit = true;
            }
            if (d.ratingStarSize !== undefined) {
                var sSz = Math.max(12, Math.min(48, parseInt(d.ratingStarSize, 10) || 16));
                container.setAttribute('data-star-size', String(sSz));
                shouldAutoFit = true;
            }
            if (d.ratingFontSize !== undefined) {
                var fSz = Math.max(13, Math.min(48, parseInt(d.ratingFontSize, 10) || 14));
                container.setAttribute('data-font-size', String(fSz));
                shouldAutoFit = true;
            }
            if (d.ratingStarColor !== undefined) {
                container.setAttribute('data-star-color', d.ratingStarColor);
            }
            if (d.ratingEmptyColor !== undefined) {
                container.setAttribute('data-empty-color', d.ratingEmptyColor);
            }
            if (d.ratingTextColor !== undefined) {
                container.setAttribute('data-text-color', d.ratingTextColor);
            }

            renderRatingAtom(container, false);
            bindRatingEvents();

            if (shouldAutoFit) {
                comp.removeAttribute('data-resized');
                fitRatingDimensions(comp);
            } else if (typeof window.updateHandles === 'function') {
                window.updateHandles(comp);
            }
        });

        if (typeof window.markDirty === 'function') window.markDirty();

        var primary = ratingComps[0];
        if (primary && typeof window._getCompStyles === 'function') {
            var latestStyles = window._getCompStyles(primary);
            var outMsg = Object.assign({ type: 'BYCHOI_COMP_RESIZED' }, latestStyles);
            if (typeof window.notifyParent === 'function') {
                window.notifyParent(outMsg);
            } else if (window.parent && window.parent !== window) {
                window.parent.postMessage(outMsg, '*');
            }
        }
    };
})();
`;
