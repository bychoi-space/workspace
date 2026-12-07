/**
 * vctrl_properties.js - Universal Property Editor Controller
 * Responsibility: Synchronizing component dimensions across all inspector sections.
 * V203_ASPECT_RATIO_LOCK: Added "Preserve Aspect Ratio" lock for image shapes.
 */

(function () {
    console.log("%c [VCTRL PROPERTIES] Initializing Universal Property Controller (V203)... ", "background: #8b5cf6; color: #fff; font-weight: bold; padding: 4px; border-radius: 4px;");

    let activeCompId = null;
    let activeImageRatio = null; // w/h ratio for image shapes (null = not an image)
    let activeIllustrationRatio = null; // w/h ratio for illustration & motion (default 1:1 or natural)

    const UNIFIED_LABELS = {
        background: '배경색 (Background)',
        borderColor: '테두리색 (Border)',
        color: '글자색 (Text)',
        iconColor: '아이콘색 (Icon)',
        left: '가로 위치 (X)',
        top: '세로 위치 (Y)',
        width: '가로 크기 (W)',
        height: '세로 크기 (H)'
    };

    function initLabels() {
        document.querySelectorAll('.v4-color-label, .v4-unified-label').forEach(label => {
            const prop = label.dataset.prop;
            if (UNIFIED_LABELS[prop]) {
                label.textContent = UNIFIED_LABELS[prop];
            }
        });
    }
    window.initUnifiedLabels = initLabels;

    // Run immediately or on DOMContentLoaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLabels);
    } else {
        initLabels();
    }

    // 1. Message Listeners
    if (window.MessageHub) {
        MessageHub.subscribe('BYCHOI_COMP_SELECTED', (data) => {
            const targetId = data.id || window.activeCompId || (window.state && window.state.selectedComponent && window.state.selectedComponent.id) || null;
            const isTargetChanged = Boolean(targetId && targetId !== activeCompId);
            if (isTargetChanged && document.activeElement && typeof document.activeElement.blur === 'function') {
                if (document.activeElement.classList && document.activeElement.classList.contains('v4-prop-input')) {
                    if (!document.activeElement.dataset.editingCompId && activeCompId) {
                        document.activeElement.dataset.editingCompId = activeCompId;
                    }
                }
                document.activeElement.blur();
            }
            if (targetId) {
                activeCompId = targetId;
                window.activeCompId = targetId;
                if (window.GroupingManager && typeof window.GroupingManager.setSelectedIds === 'function') {
                    const selIds = window.GroupingManager.getSelectedIds() || [];
                    if (selIds.length === 0 || !selIds.includes(targetId)) {
                        window.GroupingManager.setSelectedIds([targetId]);
                        if (typeof window.GroupingManager.updateSelectionUI === 'function') {
                            window.GroupingManager.updateSelectionUI();
                        }
                    }
                }
            }
            updateAllInputs(data.w, data.h, true);
            updateAllPositionInputs(data.x, data.y, true);
            syncAllColors(data.currentStyles || {});

            if (data.boxW !== undefined) {
                const wIconInp = document.getElementById('prop-width-icon');
                if (wIconInp && (isTargetChanged || document.activeElement !== wIconInp)) wIconInp.value = Math.round(data.boxW);
            }
            if (data.boxH !== undefined) {
                const hIconInp = document.getElementById('prop-height-icon');
                if (hIconInp && (isTargetChanged || document.activeElement !== hIconInp)) hIconInp.value = Math.round(data.boxH);
            }

            if (data.isIllustration || data.isMotion || data.isMedia || (data.currentStyles && (data.currentStyles.isIllustration || data.currentStyles.isMotion || data.currentStyles.isMedia))) {
                const wIllInp = document.getElementById('prop-width-illustration');
                const hIllInp = document.getElementById('prop-height-illustration');
                if (wIllInp && (isTargetChanged || document.activeElement !== wIllInp)) wIllInp.value = Math.round(data.w || 200);
                if (hIllInp && (isTargetChanged || document.activeElement !== hIllInp)) hIllInp.value = Math.round(data.h || 200);
                activeIllustrationRatio = (data.imageRatio && data.imageRatio > 0)
                    ? data.imageRatio
                    : ((data.h && data.h > 0) ? (data.w / data.h) : 1);
                window.activeIllustrationRatio = activeIllustrationRatio;
            }

            // Show/hide Preserve Aspect Ratio & Image Crop rows depending on whether this is an image / Image SHAPE
            const ratioRow = document.getElementById('shape-aspect-ratio-row');
            const chk = document.getElementById('chk-preserve-aspect-ratio');
            const selIdsCount = (window.GroupingManager && typeof window.GroupingManager.getSelectedIds === 'function')
                ? window.GroupingManager.getSelectedIds().length
                : ((window.state && Array.isArray(window.state.selectedIds)) ? window.state.selectedIds.length : 1);
            const isSingleImageShape = !!(data.isImageShape && selIdsCount <= 1);

            if (data.isImage) {
                // Store natural or current ratio as the lock ratio
                activeImageRatio = (data.imageRatio && data.imageRatio > 0)
                    ? data.imageRatio
                    : ((data.h && data.h > 0) ? (data.w / data.h) : null);
                if (ratioRow) ratioRow.classList.add('is-visible');
                if (chk) chk.checked = true; // Default locked to preserve aspect ratio
            } else {
                activeImageRatio = null;
                if (ratioRow) ratioRow.classList.remove('is-visible');
                if (chk) chk.checked = false;
            }

            syncImageCropUI({
                showRow: isSingleImageShape,
                active: false,
                isCropped: !!data.isCropped
            });
        });

        MessageHub.subscribe('BYCHOI_IMAGE_CROP_STATE', (data) => {
            const isActive = !!(data && data.active);
            const isCropped = !!(data && data.isCropped);
            syncImageCropUI({
                active: isActive,
                isCropped: isCropped
            });
            if (data && data.w !== undefined && data.h !== undefined) {
                updateAllInputs(data.w, data.h);
                if (data && (data.x !== undefined || data.y !== undefined)) {
                    updateAllPositionInputs(data.x, data.y);
                }
            }
        });

        MessageHub.subscribe('BYCHOI_COMP_RESIZED', (data) => {
            const currentActiveId = activeCompId || (window.state && (window.state.editingIndex || (window.state.selectedComponent && window.state.selectedComponent.id))) || null;
            if (data && data.id && currentActiveId && String(data.id) !== String(currentActiveId)) {
                // Reject stale resized notification from previously modified component to prevent overwriting newly selected component inputs
                return;
            }
            updateAllInputs(data.w, data.h);
            if (data && (data.x !== undefined || data.y !== undefined)) {
                updateAllPositionInputs(data.x, data.y);
            }
            if (data.boxW !== undefined) {
                const wIconInp = document.getElementById('prop-width-icon');
                if (wIconInp && document.activeElement !== wIconInp) wIconInp.value = Math.round(data.boxW);
            }
            if (data.boxH !== undefined) {
                const hIconInp = document.getElementById('prop-height-icon');
                if (hIconInp && document.activeElement !== hIconInp) hIconInp.value = Math.round(data.boxH);
            }
            const wIllInp = document.getElementById('prop-width-illustration');
            const hIllInp = document.getElementById('prop-height-illustration');
            if (wIllInp && document.activeElement !== wIllInp && data.w !== undefined) wIllInp.value = Math.round(data.w);
            if (hIllInp && document.activeElement !== hIllInp && data.h !== undefined) hIllInp.value = Math.round(data.h);
            // Line Editor length input sync
            const lineLenInp = document.getElementById('prop-line-length');
            if (lineLenInp && document.activeElement !== lineLenInp) {
                const isLine = (data && data.shapeType === 'line') || (window.state && window.state.editingType === 'line');
                if (isLine) {
                    const dir = lineLenInp.getAttribute('data-dir') || (data && data.lineDir) || 'horizontal';
                    const lenVal = dir === 'vertical' ? (data.h || data.boxH || 0) : (data.w || data.boxW || 0);
                    if (lenVal > 0) lineLenInp.value = Math.round(lenVal);
                }
            }
            // Update ratio when component is resized externally, but keep natural ratio if known
            if (activeImageRatio !== null && !data.imageRatio && data.w && data.h && data.h > 0) {
                activeImageRatio = data.w / data.h;
            }
        });

        MessageHub.subscribe('BYCHOI_DESELECT', () => {
            activeCompId = null;
            activeImageRatio = null;
            updateAllInputs(0, 0);
            updateAllPositionInputs(0, 0);
            syncAllColors({});

            const wIconInp = document.getElementById('prop-width-icon');
            const hIconInp = document.getElementById('prop-height-icon');
            if (wIconInp) wIconInp.value = 0;
            if (hIconInp) hIconInp.value = 0;

            const wIllInp = document.getElementById('prop-width-illustration');
            const hIllInp = document.getElementById('prop-height-illustration');
            if (wIllInp) wIllInp.value = 0;
            if (hIllInp) hIllInp.value = 0;
            activeIllustrationRatio = null;
            window.activeIllustrationRatio = null;

            const lineLenInp = document.getElementById('prop-line-length');
            if (lineLenInp) lineLenInp.value = 200;

            // Hide ratio & crop rows on deselect
            const ratioRow = document.getElementById('shape-aspect-ratio-row');
            const chk = document.getElementById('chk-preserve-aspect-ratio');
            if (ratioRow) ratioRow.classList.remove('is-visible');
            if (chk) chk.checked = false;
            syncImageCropUI({ showRow: false, active: false, isCropped: false });

            if (typeof window._syncShapePaddingInputs === 'function') {
                window._syncShapePaddingInputs({ padTop: 5, padBottom: 5, padLeft: 10, padRight: 10 });
            }
        });

        // Synchronize target component and inputs on paste completion
        MessageHub.subscribe('BYCHOI_PASTE_COMPLETED', (data) => {
            const newIds = data.ids || [];
            if (newIds.length > 0) {
                const targetId = newIds[0];
                activeCompId = targetId;
                window.activeCompId = targetId;
                if (window.GroupingManager && typeof window.GroupingManager.setSelectedIds === 'function') {
                    window.GroupingManager.setSelectedIds(newIds);
                    if (typeof window.GroupingManager.updateSelectionUI === 'function') {
                        window.GroupingManager.updateSelectionUI();
                    }
                }
            }

            if (data.firstCompStyles) {
                updateAllInputs(data.firstCompStyles.w, data.firstCompStyles.h);
                updateAllPositionInputs(data.firstCompStyles.x, data.firstCompStyles.y);
                syncAllColors(data.firstCompStyles.currentStyles || {});

                if (data.firstCompStyles.boxW !== undefined) {
                    const wIconInp = document.getElementById('prop-width-icon');
                    if (wIconInp && document.activeElement !== wIconInp) wIconInp.value = Math.round(data.firstCompStyles.boxW);
                }
                if (data.firstCompStyles.boxH !== undefined) {
                    const hIconInp = document.getElementById('prop-height-icon');
                    if (hIconInp && document.activeElement !== hIconInp) hIconInp.value = Math.round(data.firstCompStyles.boxH);
                }

                const ratioRow = document.getElementById('shape-aspect-ratio-row');
                const chk = document.getElementById('chk-preserve-aspect-ratio');
                if (data.firstCompStyles.isImage) {
                    activeImageRatio = (data.firstCompStyles.imageRatio && data.firstCompStyles.imageRatio > 0)
                        ? data.firstCompStyles.imageRatio
                        : ((data.firstCompStyles.h && data.firstCompStyles.h > 0)
                            ? (data.firstCompStyles.w / data.firstCompStyles.h)
                            : null);
                    if (ratioRow) ratioRow.classList.add('is-visible');
                    if (chk) chk.checked = true; // Default locked to preserve aspect ratio
                } else {
                    activeImageRatio = null;
                    if (ratioRow) ratioRow.classList.remove('is-visible');
                    if (chk) chk.checked = false;
                }
                syncImageCropUI({
                    showRow: !!(data.firstCompStyles.isImageShape && newIds.length === 1),
                    active: false,
                    isCropped: !!data.firstCompStyles.isCropped
                });
            }
        });

        const syncLivePositionFromCanvas = (data) => {
            if (!data) return;
            const currentActiveId = activeCompId || (window.state && (window.state.editingIndex || (window.state.selectedComponent && window.state.selectedComponent.id))) || null;
            const incomingId = data.id || data.activeId || null;
            if (incomingId && currentActiveId && String(incomingId) !== String(currentActiveId)) {
                return;
            }
            if (data.x !== undefined || data.y !== undefined) {
                updateAllPositionInputs(data.x, data.y);
            }
        };
        MessageHub.subscribe('BYCHOI_SNAP_REQUEST', syncLivePositionFromCanvas);
        MessageHub.subscribe('BYCHOI_SNAP_END', syncLivePositionFromCanvas);
        MessageHub.subscribe('BYCHOI_POS_CHANGED', syncLivePositionFromCanvas);
    }

    function syncImageCropUI(opts) {
        opts = opts || {};
        const cropRow = document.getElementById('shape-image-crop-row');
        const toggleBtn = document.getElementById('btn-image-crop-toggle');
        const toggleTxt = document.getElementById('txt-image-crop-toggle');
        const resetBtn = document.getElementById('btn-image-crop-reset');

        if (opts.showRow !== undefined && cropRow) {
            cropRow.classList.toggle('is-visible', !!opts.showRow);
        }
        if (opts.active !== undefined) {
            if (window.state) window.state.isImageCropping = !!opts.active;
            if (toggleBtn) toggleBtn.classList.toggle('is-cropping', !!opts.active);
            if (toggleTxt) toggleTxt.textContent = opts.active ? '자르기 적용' : '자르기';
        }
        if (resetBtn && (opts.isCropped !== undefined || opts.active !== undefined)) {
            const canReset = !!(opts.isCropped);
            resetBtn.disabled = !canReset;
        }
    }
    window._syncImageCropUI = syncImageCropUI;

    function getActiveTargetId() {
        if (window.GroupingManager && typeof window.GroupingManager.getSelectedIds === 'function') {
            const selIds = window.GroupingManager.getSelectedIds();
            if (Array.isArray(selIds) && selIds.length > 0) {
                activeCompId = selIds[0];
                window.activeCompId = selIds[0];
                return selIds[0];
            }
        }
        if (window.state && window.state.selectedIds && Array.isArray(window.state.selectedIds) && window.state.selectedIds.length > 0) {
            activeCompId = window.state.selectedIds[0];
            window.activeCompId = window.state.selectedIds[0];
            return window.state.selectedIds[0];
        }
        const stateSelectedId = (window.state && window.state.selectedComponent && window.state.selectedComponent.id) || null;
        if (stateSelectedId) {
            activeCompId = stateSelectedId;
            window.activeCompId = stateSelectedId;
            return stateSelectedId;
        }
        return activeCompId || window.activeCompId || null;
    }

    function getActiveTargetIds() {
        if (window.GroupingManager && typeof window.GroupingManager.getSelectedIds === 'function') {
            const selIds = window.GroupingManager.getSelectedIds();
            if (Array.isArray(selIds) && selIds.length > 0) {
                return selIds;
            }
        }
        if (window.state && window.state.selectedIds && Array.isArray(window.state.selectedIds) && window.state.selectedIds.length > 0) {
            return window.state.selectedIds;
        }
        const singleId = getActiveTargetId();
        return singleId ? [singleId] : [];
    }

    function updateAllPositionInputs(x, y, force) {
        const inputs = document.querySelectorAll('.v4-prop-input[data-prop="left"], .v4-prop-input[data-prop="top"]');
        inputs.forEach(input => {
            if (!force && input === document.activeElement) return;
            const prop = input.dataset.prop;
            if (prop === 'left' && x !== undefined && !isNaN(parseFloat(x))) {
                input.value = Math.round(parseFloat(x));
            }
            if (prop === 'top' && y !== undefined && !isNaN(parseFloat(y))) {
                input.value = Math.round(parseFloat(y));
            }
            if (force) {
                delete input.dataset.editingCompId;
                if (activeCompId) input.dataset.boundCompId = activeCompId;
            }
        });
    }
    window.updateAllPositionInputs = updateAllPositionInputs;

    function updateAllInputs(w, h, force) {
        const groupDimWidth = document.getElementById('group-dim-width');
        const groupDimHeight = document.getElementById('group-dim-height');
        if (groupDimWidth && w !== undefined) groupDimWidth.innerText = Math.round(w) + 'px';
        if (groupDimHeight && h !== undefined) groupDimHeight.innerText = Math.round(h) + 'px';

        const inputs = document.querySelectorAll('.v4-prop-input');
        inputs.forEach(input => {
            if (input.id === 'prop-width-icon' || input.id === 'prop-height-icon') return;
            if (!force && input === document.activeElement) return;
            const prop = input.dataset.prop;
            if (prop === 'width') input.value = Math.round(w);
            if (prop === 'height') input.value = Math.round(h);
            if (force) {
                delete input.dataset.editingCompId;
                if (activeCompId) input.dataset.boundCompId = activeCompId;
            }
        });
    }

    function syncAllColors(s) {
        const colorInputs = document.querySelectorAll('.v4-color-input');
        colorInputs.forEach(input => {
            if (input.id === 'prop-admin-group-header-bg' || input.id === 'prop-admin-group-header-color' || input.id === 'line-stroke-color' || input.closest('#rating-inspector-section')) {
                return;
            }
            const prop = input.dataset.prop;
            const wrapper = input.closest('.v4-color-wrapper');

            let val = '';
            let isTransparent = false;

            if (prop === 'background') {
                val = s.bg || '#ffffff';
                isTransparent = s.isBgTransparent || false;
            } else if (prop === 'borderColor') {
                val = s.border || '#cccccc';
                isTransparent = s.isBorderTransparent || false;
            } else if (prop === 'color') {
                val = s.text || '#1f2937';
                isTransparent = false;
            } else if (prop === 'iconColor') {
                val = s.iconColor || '#000000';
                isTransparent = false;
            }

            if (val.startsWith('rgb')) {
                val = (typeof window.rgbToHex === 'function' ? window.rgbToHex(val) : val) || val;
            }

            input.value = val;
            if (wrapper) {
                wrapper.classList.toggle('transparent-active', isTransparent);
            }
        });
    }

    // Track active target component when an input receives focus
    document.addEventListener('focusin', (e) => {
        if (e.target && e.target.classList && e.target.classList.contains('v4-prop-input')) {
            const currentId = activeCompId || (window.state && (window.state.editingIndex || (window.state.selectedComponent && window.state.selectedComponent.id))) || null;
            if (currentId) {
                e.target.dataset.editingCompId = currentId;
            }
        }
    });

    // Disable mouse scroll value adjustments on object properties (keep mouse wheel for modal/panel scrolling only)
    document.addEventListener('wheel', (e) => {
        if (e.target.matches('input[type="number"], .v4-prop-input')) {
            if (document.activeElement === e.target) {
                e.target.blur();
            }
        }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
        if (e.target.classList.contains('v4-prop-input') && e.target.dataset.prop) {
            if (e.key === 'Enter') {
                e.target.blur();
                return;
            }
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                const step = e.shiftKey ? 10 : 1;
                const delta = e.key === 'ArrowUp' ? step : -step;
                const prop = e.target.dataset.prop;
                const rawCur = parseInt(e.target.value || 0, 10) || 0;
                e.target.value = (prop === 'left' || prop === 'top') ? (rawCur + delta) : Math.max(1, rawCur + delta);
                applyDimension(prop, e.target.value, e.target);
            }
        }
    });

    function applyDimension(type, value, sourceInput) {
        const isPos = (type === 'left' || type === 'top');
        const parsedVal = parseInt(value, 10);
        if (isNaN(parsedVal)) return;
        const val = isPos ? parsedVal : parsedVal;
        if (!isPos && val < 1) return;

        const iframeEl = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow)
            ? window.DOM.iframe
            : (document.getElementById('main-iframe') || document.getElementById('screen-iframe'));

        if (!iframeEl || !iframeEl.contentWindow) return;

        const editingTargetId = sourceInput && sourceInput.dataset && sourceInput.dataset.editingCompId;
        const currentActiveIds = getActiveTargetIds();
        const targetIds = (currentActiveIds.length > 1 && (!editingTargetId || currentActiveIds.includes(editingTargetId)))
            ? currentActiveIds
            : (editingTargetId ? [editingTargetId] : currentActiveIds);
        if (!targetIds || targetIds.length === 0) return;

        const currentActiveId = activeCompId || (currentActiveIds && currentActiveIds[0]) || null;
        const isCurrentActive = Boolean(currentActiveId && String(targetIds[0]) === String(currentActiveId));

        if (isCurrentActive) {
            activeCompId = targetIds[0];
            window.activeCompId = targetIds[0];
        }

        if (isPos && targetIds.length === 1 && String(targetIds[0]).indexOf('conn_') === 0 && window.state && Array.isArray(window.state.connectors)) {
            const conn = window.state.connectors.find(c => c && c.id === targetIds[0]);
            if (conn && conn.start && conn.end) {
                const curMinX = Math.min(conn.start.x, conn.end.x);
                const curMinY = Math.min(conn.start.y, conn.end.y);
                const dx = type === 'left' ? (val - curMinX) : 0;
                const dy = type === 'top' ? (val - curMinY) : 0;
                if (window.ConnectorEngine && typeof window.ConnectorEngine.shiftConnectors === 'function') {
                    window.ConnectorEngine.shiftConnectors([conn.id], dx, dy);
                } else {
                    conn.start.x += dx; conn.end.x += dx;
                    conn.start.y += dy; conn.end.y += dy;
                    conn.start.targetId = null; conn.start.side = null;
                    conn.end.targetId = null; conn.end.side = null;
                    if (window.ConnectorEngine && typeof window.ConnectorEngine.redrawAll === 'function') {
                        window.ConnectorEngine.redrawAll();
                    }
                    MessageHub.send(iframeEl.contentWindow, 'BYCHOI_SYNC_CONNECTORS', { connectors: window.state.connectors });
                }
                if (window.markAsDirty) window.markAsDirty();
            }
            return;
        }

        // When PPT Image Crop Mode is active, numeric W/H edits adjust the crop frame independently
        if (window.state && window.state.isImageCropping && (type === 'width' || type === 'height')) {
            MessageHub.send(iframeEl.contentWindow, 'BYCHOI_IMAGE_CROP_SET_SIZE', {
                id: targetIds[0],
                width: type === 'width' ? val : undefined,
                height: type === 'height' ? val : undefined
            });
            return;
        }

        const chk = document.getElementById('chk-preserve-aspect-ratio');
        const chkIll = document.getElementById('chk-preserve-aspect-ratio-illustration');
        const isEditingIll = window.state && window.state.editingType === 'illustration';
        const lockRatio = isEditingIll
            ? (window.activeIllustrationRatio || activeIllustrationRatio || 1)
            : activeImageRatio;
        const shouldLock = isEditingIll
            ? (chkIll && chkIll.checked && lockRatio !== null)
            : (chk && chk.checked && lockRatio !== null);

        const style = {};
        style[type] = val + 'px';

        if (shouldLock) {
            // Compute the other dimension proportionally
            if (type === 'width') {
                const computedH = Math.max(1, Math.round(val / lockRatio));
                style['height'] = computedH + 'px';
                if (isCurrentActive) {
                    document.querySelectorAll('.v4-prop-input[data-prop="height"]').forEach(el => {
                        el.value = computedH;
                    });
                }
            } else if (type === 'height') {
                const computedW = Math.max(1, Math.round(val * lockRatio));
                style['width'] = computedW + 'px';
                if (isCurrentActive) {
                    document.querySelectorAll('.v4-prop-input[data-prop="width"]').forEach(el => {
                        el.value = computedW;
                    });
                }
            }
        }

        MessageHub.send(iframeEl.contentWindow, 'BYCHOI_UPDATE_STYLE', {
            id: targetIds[0],
            ids: targetIds,
            style: style
        });

        // Sync other inputs of the same property only if modifying the currently active component
        if (isCurrentActive) {
            const inputs = document.querySelectorAll('.v4-prop-input[data-prop="' + type + '"]');
            inputs.forEach(input => {
                if (input !== document.activeElement) input.value = val;
            });
        }

        if (sourceInput && !isCurrentActive) {
            delete sourceInput.dataset.editingCompId;
        }

        if (window.markAsDirty) window.markAsDirty();
    }

    const SPECIAL_STYLE_CONFIGS = {
        'table-font-size': (val) => ({ type: 'BYCHOI_UPDATE_STYLE', selector: 'table', subSelector: 'td, th', subStyle: { fontSize: val + 'px' } }),
        'table-border-color': (val) => ({ type: 'BYCHOI_UPDATE_STYLE', selector: 'table', style: { borderColor: val }, subSelector: 'td, th', subStyle: { borderColor: val } }),
        'shape-font-size': (val) => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.v4-shape .v4-shape-text-content, .v4-shape .v4-shape-text-overlay, .v4-shape .v4-editable-cell, .v4-text-box .v4-editable-cell, .v4-text-shape .v4-editable-cell, .text-marker .v4-editable-cell', style: { fontSize: val + 'px' } }),
        'shape-text-color': (val) => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.v4-shape .v4-shape-text-content, .v4-shape .v4-shape-text-overlay, .v4-shape .v4-editable-cell, .v4-text-box .v4-editable-cell, .v4-text-shape .v4-editable-cell, .text-marker .v4-editable-cell', style: { color: val } }),
        'shape-border-color': (val) => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.v4-shape, .v4-text-shape, .v4-text-box, .text-marker', style: { borderColor: val } }),
        'shape-border-radius': (val) => ({
            type: 'BYCHOI_UPDATE_STYLE',
            selector: '.v4-shape-rect, .v4-shape-webpage, .v4-shape-pattern-grid',
            style: (window.InspectorShapes && typeof window.InspectorShapes.buildCornerRadiusStyle === 'function')
                ? window.InspectorShapes.buildCornerRadiusStyle(val)
                : { borderRadius: val + 'px', cornerDir: 'all' }
        }),
        'text-color-picker': (val) => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.v4-editable-cell', style: { color: val } }),
        'icon-color': (val) => ({ type: 'BYCHOI_UPDATE_STYLE', selector: 'img, .bychoi-icon', style: { color: val } })
        // Note: shape-bg-color and shape-bg-opacity are handled by SSOT input handlers in assets/inspector/inspector_shapes.js
    };

    document.addEventListener('input', (e) => {
        if (e.target.closest('#admin-settings-inspector-section') && !e.target.classList.contains('v4-prop-input')) return;

        const id = e.target.id;
        if (SPECIAL_STYLE_CONFIGS[id]) {
            const iframeWin = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow) || (document.getElementById('main-iframe') || document.getElementById('screen-iframe'))?.contentWindow;
            const targetIds = getActiveTargetIds();
            if (targetIds.length === 0 || !iframeWin) return;
            const msgCreator = SPECIAL_STYLE_CONFIGS[id];
            const msg = msgCreator(e.target.value);
            MessageHub.send(iframeWin, msg.type, { ...msg, id: targetIds[0], ids: targetIds });

            if ((id === 'shape-text-color' || id === 'text-color-picker') && window.quillEditor) {
                const qlCont = window.quillEditor.container || document.getElementById('editor-container');
                if (qlCont && !/(?:^|[;"'\s])color\s*:/i.test(window.quillEditor.root ? window.quillEditor.root.innerHTML : '')) {
                    qlCont.style.setProperty('--ql-inherited-text-color', e.target.value);
                }
                if (window._currentStickyFormat) window._currentStickyFormat.color = e.target.value;
                if (typeof window.updateQuillAutoContrast === 'function') {
                    window.updateQuillAutoContrast(window.quillEditor);
                }
            }

            const wrapper = e.target.closest('.v4-color-wrapper');
            if (wrapper) wrapper.classList.remove('transparent-active');

            const txtEl = document.getElementById('txt-' + id);
            if (txtEl) {
                txtEl.innerText = e.target.value;
            }
            if (id === 'shape-border-radius') {
                if (typeof window._syncCornerBtns === 'function') window._syncCornerBtns(e.target.value);
                if (window.state && window.state.selectedComponentStyles && window.state.selectedComponentStyles.currentStyles) {
                    const curS = window.state.selectedComponentStyles.currentStyles;
                    const numR = parseInt(e.target.value, 10) || 0;
                    curS.borderRadius = numR;
                    if (msg && msg.style) {
                        curS.borderCornerDir = msg.style.cornerDir || 'all';
                        curS.borderRadiusCss = msg.style.borderRadius || (numR + 'px');
                    }
                }
            }
            if (window.markAsDirty) window.markAsDirty();
            return;
        }

        if (e.target.classList.contains('v4-prop-input')) {
            const prop = e.target.dataset.prop;
            const value = e.target.value;
            if (prop && value !== '') {
                applyDimension(prop, value, e.target);
            }
            return;
        }
        if (e.target.classList.contains('v4-color-input')) {
            if (e.target.id === 'shape-bg-color' || e.target.id === 'shape-bg-opacity' || e.target.closest('#rating-inspector-section')) return;
            const prop = e.target.dataset.prop;
            if (!prop) return;
            const value = e.target.value;
            const wrapper = e.target.closest('.v4-color-wrapper');
            if (wrapper) wrapper.classList.remove('transparent-active');
            applyStyle(prop, value);
        }
    });

    document.addEventListener('change', (e) => {
        if (e.target.closest('#admin-settings-inspector-section') && !e.target.classList.contains('v4-prop-input')) return;

        if (e.target.classList.contains('v4-prop-input')) {
            const prop = e.target.dataset.prop;
            const value = e.target.value;
            if (prop && value !== '') {
                applyDimension(prop, value, e.target);
            }
        }
    });

    // Custom Transparency Buttons (V4 Addon Declarative Migration)
    const TRANSPARENCY_BUTTONS = {
        'btn-shape-bg-none': {
            wrapper: 'shape-bg-wrapper', msg: () => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.v4-shape, .v4-text-shape, .v4-text-box, .text-marker', style: { background: 'transparent', backgroundColor: 'transparent' } }), extra: () => {
                const slider = document.getElementById('shape-bg-opacity');
                const txt = document.getElementById('txt-shape-bg-opacity');
                if (slider) slider.value = 0;
                if (txt) txt.innerText = 0;
            }
        },
        'btn-shape-border-none': { wrapper: 'shape-border-wrapper', msg: () => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.v4-shape, .v4-text-shape, .v4-text-box, .text-marker', style: { borderColor: 'transparent' } }) },
        'btn-table-border-none': { wrapper: 'table-border-wrapper', msg: () => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.v4-table', style: { borderColor: 'transparent' } }) },
        'btn-icon-border-none': { wrapper: 'icon-border-wrapper', msg: () => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '.bychoi-icon', style: { borderColor: 'transparent' } }) },
        'btn-line-color-none': {
            wrapper: 'line-color-wrapper',
            msg: () => ({
                type: 'BYCHOI_UPDATE_STYLE',
                selector: '.v4-shape-line, .v4-shape-line line',
                style: {
                    lineColor: 'transparent',
                    borderColor: 'transparent',
                    stroke: 'transparent'
                }
            })
        },
        'btn-button-bg-none': { wrapper: 'button-bg-wrapper', msg: () => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '', style: { background: 'transparent', backgroundColor: 'transparent' } }) },
        'btn-button-border-none': { wrapper: 'button-border-wrapper', msg: () => ({ type: 'BYCHOI_UPDATE_STYLE', selector: '', style: { borderColor: 'transparent' } }) }
    };

    document.addEventListener('click', (e) => {
        if (e.target.closest('#admin-settings-inspector-section') && !e.target.classList.contains('v4-prop-input')) return;

        const tBtn = e.target.closest('[id]');
        if (tBtn && TRANSPARENCY_BUTTONS[tBtn.id]) {
            const iframeWin = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow) || (document.getElementById('main-iframe') || document.getElementById('screen-iframe'))?.contentWindow;
            const targetIds = getActiveTargetIds();
            if (targetIds.length === 0 || !iframeWin) return;
            const conf = TRANSPARENCY_BUTTONS[tBtn.id];

            const wrapper = document.getElementById(conf.wrapper);
            if (wrapper) wrapper.classList.add('transparent-active');

            if (conf.extra) conf.extra();

            const msg = conf.msg();
            MessageHub.send(iframeWin, msg.type, { ...msg, id: targetIds[0], ids: targetIds });
            if (window.markAsDirty) window.markAsDirty();
            return;
        }

        const btn = e.target.closest('.v4-color-none-btn');
        if (btn) {
            const prop = btn.dataset.prop;
            const group = btn.closest('.prop-group');
            if (group) {
                const wrapper = group.querySelector('.v4-color-wrapper');
                if (wrapper) wrapper.classList.add('transparent-active');
            }
            applyStyle(prop, 'transparent');
            return;
        }

        const iconFillBtn = e.target.closest('#btn-icon-style-outline, #btn-icon-style-filled');
        if (iconFillBtn) {
            const targetIds = getActiveTargetIds();
            const iframeWin = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow) || (document.getElementById('main-iframe') || document.getElementById('screen-iframe'))?.contentWindow;
            if (targetIds.length === 0 || !iframeWin) return;
            const nextMode = iconFillBtn.dataset.fillMode === 'filled' ? 'filled' : 'outline';
            const btnOutline = document.getElementById('btn-icon-style-outline');
            const btnFilled = document.getElementById('btn-icon-style-filled');
            if (typeof window.highlightActive === 'function') {
                if (btnOutline) window.highlightActive(btnOutline, nextMode === 'outline');
                if (btnFilled) window.highlightActive(btnFilled, nextMode === 'filled');
            } else {
                if (btnOutline) btnOutline.classList.toggle('active', nextMode === 'outline');
                if (btnFilled) btnFilled.classList.toggle('active', nextMode === 'filled');
            }
            if (window.state && window.state.selectedComponentStyles) {
                window.state.selectedComponentStyles.iconFillStyle = nextMode;
            }
            MessageHub.send(iframeWin, 'BYCHOI_UPDATE_ICON_FILL', {
                id: targetIds[0],
                ids: targetIds,
                fillStyle: nextMode
            });
            if (window.markAsDirty) window.markAsDirty();
            return;
        }

        const cropToggleBtn = e.target.closest('#btn-image-crop-toggle');
        if (cropToggleBtn) {
            const targetIds = getActiveTargetIds();
            const iframeWin = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow) || (document.getElementById('main-iframe') || document.getElementById('screen-iframe'))?.contentWindow;
            if (targetIds.length === 0 || !iframeWin) return;
            const isCroppingNow = !!(window.state && window.state.isImageCropping);
            if (isCroppingNow) {
                MessageHub.send(iframeWin, 'BYCHOI_IMAGE_CROP_APPLY', { id: targetIds[0] });
            } else {
                MessageHub.send(iframeWin, 'BYCHOI_IMAGE_CROP_START', { id: targetIds[0] });
            }
            try { iframeWin.focus(); } catch (focusErr) { }
            return;
        }

        const cropResetBtn = e.target.closest('#btn-image-crop-reset');
        if (cropResetBtn) {
            if (cropResetBtn.disabled) return;
            const targetIds = getActiveTargetIds();
            const iframeWin = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow) || (document.getElementById('main-iframe') || document.getElementById('screen-iframe'))?.contentWindow;
            if (targetIds.length === 0 || !iframeWin) return;
            MessageHub.send(iframeWin, 'BYCHOI_IMAGE_CROP_RESET', { id: targetIds[0] });
            try { iframeWin.focus(); } catch (focusErr) { }
            return;
        }

        const snapBtn = e.target.closest('#btn-snap-image-ratio');
        if (snapBtn) {
            const targetIds = getActiveTargetIds();
            const iframeWin = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow) || (document.getElementById('main-iframe') || document.getElementById('screen-iframe'))?.contentWindow;
            if (targetIds.length === 0 || !iframeWin || activeImageRatio === null || activeImageRatio <= 0) return;
            const wInp = document.getElementById('prop-width');
            const curW = parseFloat(wInp?.value) || 200;
            const newH = Math.max(10, Math.round(curW / activeImageRatio));
            const hInp = document.getElementById('prop-height');
            if (hInp) hInp.value = newH;

            MessageHub.send(iframeWin, 'BYCHOI_UPDATE_STYLE', {
                id: targetIds[0],
                ids: targetIds,
                style: { height: newH + 'px' }
            });
            if (window.markAsDirty) window.markAsDirty();
            return;
        }

        const snapIllBtn = e.target.closest('#btn-snap-illustration-ratio');
        if (snapIllBtn) {
            const targetIds = getActiveTargetIds();
            const iframeWin = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow) || (document.getElementById('main-iframe') || document.getElementById('screen-iframe'))?.contentWindow;
            const ratio = window.activeIllustrationRatio || activeIllustrationRatio || 1;
            if (targetIds.length === 0 || !iframeWin || !ratio || ratio <= 0) return;
            const wInp = document.getElementById('prop-width-illustration') || document.getElementById('prop-width');
            const curW = parseFloat(wInp?.value) || 200;
            const newH = Math.max(10, Math.round(curW / ratio));
            const hInp = document.getElementById('prop-height-illustration');
            if (hInp) hInp.value = newH;

            MessageHub.send(iframeWin, 'BYCHOI_UPDATE_STYLE', {
                id: targetIds[0],
                ids: targetIds,
                style: { height: newH + 'px' }
            });
            if (window.markAsDirty) window.markAsDirty();
            return;
        }
    });

    function applyStyle(prop, value) {
        const iframeEl = (window.DOM && window.DOM.iframe && window.DOM.iframe.contentWindow)
            ? window.DOM.iframe
            : (document.getElementById('main-iframe') || document.getElementById('screen-iframe'));

        const targetIds = getActiveTargetIds();
        if (targetIds.length === 0 || !iframeEl || !iframeEl.contentWindow) return;

        const style = {};
        if (prop === 'background') {
            style['background'] = value;
            style['backgroundColor'] = value;
        } else {
            style[prop] = value;
        }

        MessageHub.send(iframeEl.contentWindow, 'BYCHOI_UPDATE_STYLE', {
            id: targetIds[0],
            ids: targetIds,
            style: style
        });

        if (window.markAsDirty) window.markAsDirty();
    }

})();
