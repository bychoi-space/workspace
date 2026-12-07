/**
 * assets/inspector/inspector_rating.js
 * Domain Inspector Module: E-Commerce Review Rating Atom (#rating-inspector-section)
 * Synchronizes display mode, decimal average score (0.0~5.0), star/font sizing, review count toggle, and 3-color controls.
 */
(function() {
    console.log("[Inspector Rating] Review Rating inspector module loaded.");

    const getNotifyIframe = function() {
        if (window.InspectorAtomsShared && typeof window.InspectorAtomsShared.notifyIframe === 'function') {
            return window.InspectorAtomsShared.notifyIframe;
        }
        return window.notifyIframe;
    };

    const setToggleActive = function(btn, isActive) {
        if (!btn) return;
        if (typeof window.highlightActive === 'function') {
            window.highlightActive(btn, isActive);
        } else {
            btn.classList.toggle('active', !!isActive);
        }
    };

    const clampScore = function(val) {
        const num = parseFloat(val);
        if (isNaN(num)) return 4.8;
        return Math.max(0, Math.min(5, Math.round(num * 10) / 10));
    };

    const sync = function(comp) {
        if (!comp) return;

        const wInp = document.getElementById('prop-width-rating');
        const hInp = document.getElementById('prop-height-rating');
        const xInp = document.getElementById('prop-left-rating');
        const yInp = document.getElementById('prop-top-rating');
        if (wInp && comp.w !== undefined && document.activeElement !== wInp) wInp.value = Math.round(comp.w);
        if (hInp && comp.h !== undefined && document.activeElement !== hInp) hInp.value = Math.round(comp.h);
        if (xInp && comp.x !== undefined && document.activeElement !== xInp) xInp.value = Math.round(comp.x);
        if (yInp && comp.y !== undefined && document.activeElement !== yInp) yInp.value = Math.round(comp.y);

        const modeSel = document.getElementById('prop-rating-mode');
        if (modeSel) {
            modeSel.value = comp.ratingMode || 'single';
        }

        const scoreVal = clampScore(comp.ratingScore !== undefined ? comp.ratingScore : 4.8);
        const scoreStr = scoreVal.toFixed(1);
        const scoreInp = document.getElementById('prop-rating-score');
        const scoreSlider = document.getElementById('prop-rating-score-slider');
        const scoreTxt = document.getElementById('txt-rating-score');
        if (scoreInp && document.activeElement !== scoreInp) scoreInp.value = scoreStr;
        if (scoreSlider && document.activeElement !== scoreSlider) scoreSlider.value = scoreVal;
        if (scoreTxt) scoreTxt.textContent = scoreStr;

        const starSz = parseInt(comp.ratingStarSize, 10) || 16;
        const fontSz = Math.max(13, parseInt(comp.ratingFontSize, 10) || 14);
        const starSzInp = document.getElementById('prop-rating-star-size');
        const fontSzInp = document.getElementById('prop-rating-font-size');
        const starSzTxt = document.getElementById('txt-rating-star-size');
        const fontSzTxt = document.getElementById('txt-rating-font-size');
        if (starSzInp && document.activeElement !== starSzInp) starSzInp.value = starSz;
        if (fontSzInp && document.activeElement !== fontSzInp) fontSzInp.value = fontSz;
        if (starSzTxt) starSzTxt.textContent = String(starSz);
        if (fontSzTxt) fontSzTxt.textContent = String(fontSz);

        const showCount = (comp.ratingShowCount === true || comp.ratingShowCount === 'true');
        const btnCountY = document.getElementById('btn-rating-count-y');
        const btnCountN = document.getElementById('btn-rating-count-n');
        setToggleActive(btnCountY, showCount);
        setToggleActive(btnCountN, !showCount);

        const countGroup = document.getElementById('rating-count-text-group');
        if (countGroup) {
            countGroup.style.display = showCount ? 'block' : 'none';
        }
        const countInp = document.getElementById('prop-rating-count-text');
        if (countInp && document.activeElement !== countInp) {
            countInp.value = comp.ratingCountText !== undefined ? comp.ratingCountText : '(128)';
        }

        const normColor = function(val, fallback) {
            if (!val) return fallback;
            if (val.startsWith('rgb') && typeof window.rgbToHex === 'function') {
                return window.rgbToHex(val) || fallback;
            }
            return val;
        };

        const starColInp = document.getElementById('prop-rating-star-color');
        const emptyColInp = document.getElementById('prop-rating-empty-color');
        const textColInp = document.getElementById('prop-rating-text-color');
        if (starColInp) starColInp.value = normColor(comp.ratingStarColor, '#323232');
        if (emptyColInp) emptyColInp.value = normColor(comp.ratingEmptyColor, '#e5e7eb');
        if (textColInp) textColInp.value = normColor(comp.ratingTextColor, '#050505');
    };

    let _eventsBound = false;
    const bindEvents = function() {
        if (_eventsBound) return;
        _eventsBound = true;

        const dispatchUpdate = function(payload) {
            const send = getNotifyIframe();
            if (typeof send === 'function') {
                send(Object.assign({ type: 'BYCHOI_UPDATE_RATING_PROPERTIES' }, payload));
            }
            if (window.markAsDirty) window.markAsDirty();
        };

        document.addEventListener('change', function(e) {
            const t = e.target;
            if (!t || !t.id) return;
            if (t.id === 'prop-rating-mode') {
                dispatchUpdate({ ratingMode: t.value });
            } else if (t.id === 'prop-rating-score') {
                const clamped = clampScore(t.value);
                const fmt = clamped.toFixed(1);
                t.value = fmt;
                const slider = document.getElementById('prop-rating-score-slider');
                const txt = document.getElementById('txt-rating-score');
                if (slider) slider.value = clamped;
                if (txt) txt.textContent = fmt;
                dispatchUpdate({ ratingScore: clamped });
            } else if (t.id === 'prop-rating-star-size') {
                const sz = Math.max(12, Math.min(48, parseInt(t.value, 10) || 16));
                t.value = sz;
                const txt = document.getElementById('txt-rating-star-size');
                if (txt) txt.textContent = String(sz);
                dispatchUpdate({ ratingStarSize: sz });
            } else if (t.id === 'prop-rating-font-size') {
                const fsz = Math.max(13, Math.min(48, parseInt(t.value, 10) || 14));
                t.value = fsz;
                const txt = document.getElementById('txt-rating-font-size');
                if (txt) txt.textContent = String(fsz);
                dispatchUpdate({ ratingFontSize: fsz });
            }
        });

        document.addEventListener('input', function(e) {
            const t = e.target;
            if (!t || !t.id) return;
            if (t.id === 'prop-rating-score-slider') {
                const clamped = clampScore(t.value);
                const fmt = clamped.toFixed(1);
                const numInp = document.getElementById('prop-rating-score');
                const txt = document.getElementById('txt-rating-score');
                if (numInp && document.activeElement !== numInp) numInp.value = fmt;
                if (txt) txt.textContent = fmt;
                dispatchUpdate({ ratingScore: clamped });
            } else if (t.id === 'prop-rating-score') {
                if (String(t.value).trim() === '') return;
                const clamped = clampScore(t.value);
                const fmt = clamped.toFixed(1);
                const slider = document.getElementById('prop-rating-score-slider');
                const txt = document.getElementById('txt-rating-score');
                if (slider) slider.value = clamped;
                if (txt) txt.textContent = fmt;
                dispatchUpdate({ ratingScore: clamped });
            } else if (t.id === 'prop-rating-star-size') {
                const parsed = parseInt(t.value, 10);
                if (!isNaN(parsed) && parsed >= 12 && parsed <= 48) {
                    const txt = document.getElementById('txt-rating-star-size');
                    if (txt) txt.textContent = String(parsed);
                    dispatchUpdate({ ratingStarSize: parsed });
                }
            } else if (t.id === 'prop-rating-font-size') {
                const parsed = parseInt(t.value, 10);
                if (!isNaN(parsed) && parsed >= 13 && parsed <= 48) {
                    const txt = document.getElementById('txt-rating-font-size');
                    if (txt) txt.textContent = String(parsed);
                    dispatchUpdate({ ratingFontSize: parsed });
                }
            } else if (t.id === 'prop-rating-count-text') {
                dispatchUpdate({ ratingCountText: t.value });
            } else if (t.id === 'prop-rating-star-color') {
                dispatchUpdate({ ratingStarColor: t.value });
            } else if (t.id === 'prop-rating-empty-color') {
                dispatchUpdate({ ratingEmptyColor: t.value });
            } else if (t.id === 'prop-rating-text-color') {
                dispatchUpdate({ ratingTextColor: t.value });
            }
        });

        document.addEventListener('click', function(e) {
            const btn = e.target && e.target.closest ? e.target.closest('#btn-rating-count-y, #btn-rating-count-n') : null;
            if (!btn) return;
            const isShow = (btn.id === 'btn-rating-count-y');
            const btnY = document.getElementById('btn-rating-count-y');
            const btnN = document.getElementById('btn-rating-count-n');
            const countGroup = document.getElementById('rating-count-text-group');
            setToggleActive(btnY, isShow);
            setToggleActive(btnN, !isShow);
            if (countGroup) countGroup.style.display = isShow ? 'block' : 'none';
            dispatchUpdate({ ratingShowCount: isShow });
        });

        if (window.MessageHub) {
            window.MessageHub.subscribe('BYCHOI_RATING_INLINE_SYNC', function(data) {
                if (!data) return;
                const curId = window.activeCompId || (window.state && window.state.selectedComponent && window.state.selectedComponent.id);
                if (curId && data.id && String(curId) !== String(data.id)) return;

                if (data.ratingScore !== undefined) {
                    const clamped = clampScore(data.ratingScore);
                    const fmt = clamped.toFixed(1);
                    const scoreInp = document.getElementById('prop-rating-score');
                    const scoreSlider = document.getElementById('prop-rating-score-slider');
                    const scoreTxt = document.getElementById('txt-rating-score');
                    if (scoreInp && document.activeElement !== scoreInp) scoreInp.value = fmt;
                    if (scoreSlider && document.activeElement !== scoreSlider) scoreSlider.value = clamped;
                    if (scoreTxt) scoreTxt.textContent = fmt;
                }
                if (data.ratingCountText !== undefined) {
                    const countInp = document.getElementById('prop-rating-count-text');
                    if (countInp && document.activeElement !== countInp) countInp.value = data.ratingCountText;
                }
                const wInp = document.getElementById('prop-width-rating');
                const hInp = document.getElementById('prop-height-rating');
                if (wInp && data.w !== undefined && document.activeElement !== wInp) wInp.value = Math.round(data.w);
                if (hInp && data.h !== undefined && document.activeElement !== hInp) hInp.value = Math.round(data.h);
            });
        }
    };

    window.InspectorRating = {
        sync: sync,
        bindEvents: bindEvents,
        init: bindEvents
    };

    if (!window.InspectorAtoms) window.InspectorAtoms = {};
    window.InspectorAtoms.syncRating = sync;
    window.InspectorAtoms.bindRatingEvents = bindEvents;
    window.initRatingEvents = bindEvents;

    bindEvents();
})();
