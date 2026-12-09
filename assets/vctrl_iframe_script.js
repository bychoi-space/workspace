// --- Core Constants for V4 Injection ---
if (!window.v4Styles) {
    window.v4Styles = ``;
}

window.v4Script = `
(function() {
    window.isIframeReadOnly = function() {
        if (window.__v4_is_readonly__ === true) return true;
        try {
            if (window.parent && window.parent.state && window.parent.state.isReadOnly) return true;
        } catch (e) {}
        return false;
    };

    // --- Console Log Auto-Clearing Guard inside iframe (Preserved for debugging) ---
    (function() {
        let logCount = 0;
        const originalLog = console.log;
        console.log = function(...args) {
            logCount++;
            if (logCount > 1500) {
                // console.clear(); // Keep logs preserved for debugging visibility
                originalLog("[bychoi workspace Iframe] Logger threshold reached, preservation active.");
                logCount = 0;
            }
            originalLog.apply(console, args);
        };
    })();

    // Note: window.getNextTopZIndex is provided by assets/vctrl_iframe_layering.js (SSOT)

    window.syncTableComponentSize = function() {
        const s = document.querySelector('.bychoi-component.selected');
        if (!s) return;
        
        const table = s.querySelector('table');
        if (!table) return;
        
        const isGrid = s.classList.contains('v4-grid-container') || !!s.querySelector('.v4-grid-container') || !!s.querySelector('.v4-ia-tree-table, .ia-scroll-viewport');
        if (isGrid) {
            // [Grid UI SSOT] Grid UI maintains its user-defined frame size (width & height) with internal scrolling!
            return;
        }
        
        let newWidth, newHeight;
        const colgroup = table.querySelector('colgroup');
        if (colgroup && colgroup.children.length > 0) {
            let totalWidth = 0;
            Array.from(colgroup.children).forEach(col => {
                const wStr = col.style.width || col.getAttribute('width') || '100px';
                totalWidth += parseInt(wStr) || 100;
            });
            newWidth = totalWidth;
        } else {
            newWidth = table.offsetWidth;
        }
        
        const origHeight = table.style.height;
        table.style.height = 'auto';
        newHeight = table.offsetHeight;
        table.style.height = origHeight || '100%';
        
        if (!isGrid) {
            s.style.setProperty('width', newWidth + 'px', 'important');
            s.style.setProperty('height', newHeight + 'px', 'important');
            if (typeof window.updateHandles === 'function') {
                window.updateHandles(s);
            }
        }

        notifyParent({
            type: 'BYCHOI_TABLE_SIZE_CHANGED',
            compId: s.id,
            width: newWidth,
            height: newHeight,
            isGrid: isGrid
        });
    };

    let isDraggingLine = false, activeLineId = null, startLineCoords = null;



    let startX, startY, startW, startH, startTop, startLeft, startRect;


    // Note: window._getCompStyles is provided by assets/vctrl_iframe_style_extractor.js (SSOT)

    // Note: window.SelectionAdorner is provided by assets/vctrl_iframe_adorner.js (Engine Module 29 SSOT)

    window.updateHandles = (c) => {
        if (!c) return;
        const t = parseInt(c.style.top) || 0;
        const l = parseInt(c.style.left) || 0;
        const isLocked = c.getAttribute('data-locked') === 'true';
        const del = c.querySelector(':scope > .bychoi-delete-trigger');
        if (del) { 
            if (isLocked) {
                del.style.setProperty('display', 'none', 'important');
            } else {
                del.style.removeProperty('display');
                const targetTop = t < 16 ? '4px' : '-12px'; 
                if (del.style.top !== targetTop) del.style.top = targetTop;
                const rightDist = window.innerWidth - (l + (c.offsetWidth || 0));
                const targetRight = rightDist < 16 ? '4px' : '-12px'; 
                if (del.style.right !== targetRight) del.style.right = targetRight;
            }
        }
        if (window.SelectionAdorner && typeof window.SelectionAdorner.update === 'function') {
            window.SelectionAdorner.update();
        }
    };

    function detectFrameType(el) {
        if (!el) return 'pc';
        if (typeof el.getAttribute === 'function' && el.getAttribute('data-frame')) {
            return el.getAttribute('data-frame');
        }
        if (typeof el.closest === 'function') {
            if (el.closest('.mobile-column-left')) return 'left';
            if (el.closest('.mobile-column-right')) return 'right';
            if (el.closest('.pc-column, .pc-browser-frame, .pc-frame, .pc-content-inner, .pc-content-area, .pc-content')) return 'pc';
            if (el.closest('.mobile-column, .mobile-frame, .mobile-browser-frame, .mobile-content-inner, .mobile-content-area, .mobile-content')) {
                const leftCol = document.querySelector('.mobile-column-left');
                const rightCol = document.querySelector('.mobile-column-right');
                if (leftCol && leftCol.contains(el)) return 'left';
                if (rightCol && rightCol.contains(el)) return 'right';
                return 'mobile';
            }
            if (el.closest('.mobile-compare-page, .page, #canvas-page, .canvas')) return 'canvas';
        }
        return 'pc';
    }
    window.detectFrameType = detectFrameType;

    window.updateActiveFrameUI = function(typeOrCol) {
        let targetCol = null;
        let targetType = 'pc';
        if (typeOrCol && typeof typeOrCol === 'object' && typeOrCol.nodeType) {
            targetCol = typeOrCol.closest('.frame-column');
            targetType = targetCol && targetCol.classList.contains('mobile-column') ? (targetCol.classList.contains('mobile-column-left') ? 'left' : (targetCol.classList.contains('mobile-column-right') ? 'right' : 'mobile')) : 'pc';
        } else {
            targetType = typeOrCol || window.lastActiveFrame || 'pc';
        }

        const allCols = document.querySelectorAll('.frame-column');
        const allFrames = document.querySelectorAll('.pc-browser-frame, .pc-frame, .mobile-frame, .mobile-browser-frame');
        
        if (targetType === 'canvas') {
            allCols.forEach(c => c.classList.remove('active-column'));
            allFrames.forEach(f => f.classList.remove('active-frame'));
            return;
        }

        if (targetCol) {
            allCols.forEach(c => c.classList.toggle('active-column', c === targetCol));
            allFrames.forEach(f => f.classList.toggle('active-frame', f.closest('.frame-column') === targetCol));
        } else {
            const pcCols = document.querySelectorAll('.pc-column');
            const mobileCols = document.querySelectorAll('.mobile-column');
            const pcFrames = document.querySelectorAll('.pc-browser-frame, .pc-frame');
            const mobileFrames = document.querySelectorAll('.mobile-frame, .mobile-browser-frame');

            if (targetType === 'left') {
                const leftCol = document.querySelector('.mobile-column-left');
                allCols.forEach(c => c.classList.toggle('active-column', c === leftCol));
                allFrames.forEach(f => f.classList.toggle('active-frame', f.closest('.frame-column') === leftCol));
            } else if (targetType === 'right') {
                const rightCol = document.querySelector('.mobile-column-right');
                allCols.forEach(c => c.classList.toggle('active-column', c === rightCol));
                allFrames.forEach(f => f.classList.toggle('active-frame', f.closest('.frame-column') === rightCol));
            } else if (targetType === 'mobile') {
                mobileFrames.forEach(f => f.classList.add('active-frame'));
                mobileCols.forEach(c => c.classList.add('active-column'));
                pcFrames.forEach(f => f.classList.remove('active-frame'));
                pcCols.forEach(c => c.classList.remove('active-column'));
            } else if (targetType === 'pc') {
                pcFrames.forEach(f => f.classList.add('active-frame'));
                pcCols.forEach(c => c.classList.add('active-column'));
                mobileFrames.forEach(f => f.classList.remove('active-frame'));
                mobileCols.forEach(c => c.classList.remove('active-column'));
            }
        }
    };

    let isMarquee = false;
    let isConnectorDragging = false;
    let groupChildrenStart = null;
    document.addEventListener('wheel', e => {
        const mob = e.target.closest && e.target.closest('.mobile-frame, .mobile-browser-frame, .mobile-content, .mobile-content-area, .mobile-content-inner, .mobile-column, .mobile-browser-header, .mobile-top-bar');
        const pc = e.target.closest && e.target.closest('.pc-browser-frame, .pc-frame, .pc-content-area, .pc-content-inner, .pc-column, .pc-browser-header');
        if (mob) {
            const col = mob.closest('.frame-column');
            window.lastActiveFrame = detectFrameType(mob);
            if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI(col || window.lastActiveFrame);
        } else if (pc) {
            const col = pc.closest('.frame-column');
            window.lastActiveFrame = 'pc';
            if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI(col || 'pc');
        }
    }, { passive: true });
    document.addEventListener('mousedown', e => {
        if (e.target.closest('.sidebar') || e.target.closest('.modal') || e.target.closest('.header-metadata')) return;

        const prevActiveFrame = window.lastActiveFrame;
        const mob = e.target.closest('.mobile-frame, .mobile-browser-frame, .mobile-content, .mobile-content-area, .mobile-content-inner, .mobile-column, .mobile-browser-header, .mobile-top-bar');
        const pc = e.target.closest('.pc-browser-frame, .pc-frame, .pc-content-area, .pc-content-inner, .pc-column, .pc-browser-header');
        if (mob) {
            const col = mob.closest('.frame-column');
            window.lastActiveFrame = detectFrameType(mob);
            if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI(col || window.lastActiveFrame);
        } else if (pc) {
            const col = pc.closest('.frame-column');
            window.lastActiveFrame = 'pc';
            if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI(col || 'pc');
        } else {
            const isBaseCanvas = e.target.closest('.page, .canvas, .artboard, .responsive-compare-container, body');
            if (isBaseCanvas) {
                const hasPcInner = !!document.querySelector('.pc-content-inner');
                const mobileInnerCount = document.querySelectorAll('.mobile-content-inner').length;
                const allowCanvasTarget = !hasPcInner && mobileInnerCount !== 1;
                if (allowCanvasTarget) {
                    window.lastActiveFrame = 'canvas';
                    if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI('canvas');
                } else if (!window.lastActiveFrame || window.lastActiveFrame === 'canvas') {
                    const activeCol = document.querySelector('.frame-column.active-column');
                    if (activeCol && typeof detectFrameType === 'function') {
                        window.lastActiveFrame = detectFrameType(activeCol);
                    } else {
                        window.lastActiveFrame = hasPcInner ? 'pc' : 'mobile';
                    }
                    if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI(window.lastActiveFrame);
                }
            }
        }
        if (window.lastActiveFrame !== prevActiveFrame && window.V4DimmedLayer && typeof window.V4DimmedLayer.onActiveFrameChanged === 'function') {
            window.V4DimmedLayer.onActiveFrameChanged(window.lastActiveFrame);
        }

        let d = e.target.closest('.bychoi-delete-trigger'), c = e.target.closest('.bychoi-component');
        if (c && window.V4DimmedLayer && typeof window.V4DimmedLayer.isComponentSelectable === 'function' && !window.V4DimmedLayer.isComponentSelectable(c)) {
            c = null;
            d = null;
        }
        
        const isDeepSelect = !!(e.ctrlKey || e.metaKey);
        const isMulti = !!e.shiftKey;

        if (c && !d) {
            if (!isDeepSelect && !c.classList.contains('text-marker') && !c.classList.contains('pin-marker')) {
                let parent = c.parentElement ? c.parentElement.closest('.bychoi-component') : null;
                while (parent) {
                    if (parent.classList.contains('text-marker') || parent.classList.contains('pin-marker')) break;
                    c = parent;
                    parent = c.parentElement ? c.parentElement.closest('.bychoi-component') : null;
                }
            }
        }

        const isPresentOrRO = (window.isIframePresentationOrReadOnly && window.isIframePresentationOrReadOnly()) ||
            (window.isIframeReadOnly && window.isIframeReadOnly()) ||
            !!window.__v4_is_fullscreen_mode__;

        if (isPresentOrRO) {
            if (c && c.classList.contains('pin-marker')) {
                var roPinIdx = parseInt(c.getAttribute('data-index'), 10);
                if (isNaN(roPinIdx) && c.id) {
                    roPinIdx = parseInt(c.id.replace('v4-pin-pc-', '').replace('v4-pin-mobile-', '').replace('v4-pin-left-', '').replace('v4-pin-right-', '').replace('v4-pin-canvas-', '').replace('v4-pin-', ''), 10);
                }
                if (!isNaN(roPinIdx)) {
                    document.querySelectorAll('.pin-marker.selected').forEach(function(x) { x.classList.remove('selected'); });
                    c.classList.add('selected');
                    notifyParent({ type: 'BYCHOI_COMP_SELECTED', isDescriptionPin: true, pinIndex: roPinIdx });
                }
            } else if (e.target && (e.target.isContentEditable || (e.target.closest && e.target.closest('[contenteditable="true"]')))) {
                e.preventDefault();
            }
            return;
        }

        if (d && c) { 
            if (c.getAttribute('data-locked') === 'true') return;
            if (window.V4UndoManager) window.V4UndoManager.saveState();

            if (c.classList.contains('connector-line')) {
                notifyParent({ type: 'BYCHOI_DELETE_CONNECTOR', id: c.id });
                c.remove();
            }
            else if (c.classList.contains('text-marker') || c.classList.contains('pin-marker')) {
                let idx = parseInt(c.getAttribute('data-index'));
                if (isNaN(idx)) {
                    idx = parseInt(c.id.replace('v4-pin-pc-', '').replace('v4-pin-mobile-', '').replace('v4-pin-left-', '').replace('v4-pin-right-', '').replace('v4-pin-canvas-', '').replace('v4-pin-', ''));
                }
                notifyParent({ type: 'BYCHOI_DELETE_PIN', index: idx });
                c.remove();
            } else {
                c.remove();
            }

            markDirty(); 
            notifyParent({ type: 'BYCHOI_DESELECT' });
            if (window.V4DimmedLayer && typeof window.V4DimmedLayer.syncStateToParent === 'function') {
                window.V4DimmedLayer.syncStateToParent();
            }
            return; 
        }
        if (c) {
            // Clear residual focus from parent window inputs upon clicking iframe canvas element
            try {
                if (window.parent && window.parent.document && window.parent.document.activeElement) {
                    var pActive = window.parent.document.activeElement;
                    if (pActive && pActive !== window.parent.document.body && typeof pActive.blur === 'function') {
                        pActive.blur();
                    }
                }
            } catch (blurErr) {}

            if (!c.id) {
                const isPin = c.classList.contains('pin-marker') || c.classList.contains('text-marker');
                c.id = (isPin ? 'v4-pin-' : 'v4-comp-') + Date.now() + '-' + Math.floor(Math.random() * 10000);
            }
            if (typeof window.cleanupEmptyTextShapes === 'function') {
                window.cleanupEmptyTextShapes({ exceptId: c.id, forceBlur: true, deselectIfRemoved: false });
            }
            isMarquee = false;
            const frameType = typeof detectFrameType === 'function' ? detectFrameType(c) : (c.getAttribute('data-frame') || 'pc');
            window.lastActiveFrame = frameType;
            if (typeof window.updateActiveFrameUI === 'function') {
                const col = c.closest ? c.closest('.frame-column') : null;
                window.updateActiveFrameUI(col || frameType);
            }
            const isResp = window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive();
            if (isMulti) {
                c.classList.toggle('selected');
                if (c.classList.contains('selected')) {
                    window.activeEl = c;
                }
                if (c.classList.contains('pin-marker')) {
                    const pinIdx = c.getAttribute('data-index');
                    if (pinIdx !== null && pinIdx !== undefined) {
                        const partnerPin = document.querySelector('.pin-marker[data-index="' + pinIdx + '"]:not(#' + c.id + ')');
                        if (partnerPin) partnerPin.classList.toggle('selected', c.classList.contains('selected'));
                    }
                }
                if (window.ResponsiveSmartGuide) {
                    if (typeof window.ResponsiveSmartGuide.clearHoverInspect === 'function') {
                        window.ResponsiveSmartGuide.clearHoverInspect();
                    }
                    if (typeof window.ResponsiveSmartGuide.clearGuides === 'function') {
                        window.ResponsiveSmartGuide.clearGuides(true);
                    }
                }
            } else {
                document.querySelectorAll('.bychoi-component').forEach(x => x.classList.remove('selected'));
                c.classList.add('selected');
                window.activeEl = c;
                if (c.classList.contains('pin-marker')) {
                    const pinIdx = c.getAttribute('data-index');
                    if (pinIdx !== null && pinIdx !== undefined) {
                        const partnerPin = document.querySelector('.pin-marker[data-index="' + pinIdx + '"]:not(#' + c.id + ')');
                        if (partnerPin) partnerPin.classList.add('selected');
                    }
                }
                if (isResp) {
                    window.ResponsiveSmartGuide.onSelect(c, 7000);
                }
            }
            window.updateHandles(c);

            var queryItemInfo = null;
            var adminContainer = c.classList.contains('v4-admin-settings-container') ? c : c.querySelector('.v4-admin-settings-container');
            if (adminContainer) {
                var isHeader = !!e.target.closest('.v4-admin-group-header');
                var rowEl = e.target.closest('.v4-admin-row');
                var rIdx = -1;
                var cIdx = -1;
                if (rowEl) {
                    var rows = Array.from(adminContainer.querySelectorAll('.v4-admin-row'));
                    rIdx = rows.indexOf(rowEl);
                    var labelCell = e.target.closest('.v4-admin-label-cell');
                    if (labelCell) {
                        var labelCells = Array.from(rowEl.querySelectorAll('.v4-admin-label-cell'));
                        cIdx = labelCells.indexOf(labelCell);
                    }
                }
                if (isHeader || rIdx >= 0) {
                    queryItemInfo = {
                        isGroupHeader: isHeader,
                        activeRowIndex: rIdx >= 0 ? (rIdx + 1) : null,
                        activeColIndex: cIdx >= 0 ? cIdx : null
                    };
                }
            }

            var compStyles = (window._getCompStyles ? window._getCompStyles(c) : {}) || {};
            if (queryItemInfo) {
                if (queryItemInfo.isGroupHeader) compStyles.isGroupHeader = true;
                if (queryItemInfo.activeRowIndex !== null) compStyles.activeRowIndex = queryItemInfo.activeRowIndex;
                if (queryItemInfo.activeColIndex !== null) compStyles.activeColIndex = queryItemInfo.activeColIndex;
            }

            notifyParent(Object.assign({ 
                type: "BYCHOI_COMP_SELECTED", 
                shiftKey: isMulti,
                isResponsive: !!isResp
            }, compStyles));

            if (queryItemInfo) {
                notifyParent({
                    type: "BYCHOI_QUERY_ITEM_FOCUSED",
                    compId: c.id,
                    isGroupHeader: queryItemInfo.isGroupHeader,
                    activeRowIndex: queryItemInfo.activeRowIndex,
                    activeColIndex: queryItemInfo.activeColIndex
                });
            }
        } else {
            isMarquee = true;
            window.isMarqueeActive = true;
            if (typeof window.cleanupEmptyTextShapes === 'function') {
                window.cleanupEmptyTextShapes({ forceBlur: true, deselectIfRemoved: false });
            }
            document.querySelectorAll('.bychoi-component').forEach(x => x.classList.remove('selected'));
            if (window.SelectionAdorner && typeof window.SelectionAdorner.clear === 'function') {
                window.SelectionAdorner.clear();
            }
            if (window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.clearGuides === 'function') {
                window.ResponsiveSmartGuide.clearGuides(true);
            }
            
            const targets = [];
            document.querySelectorAll('.bychoi-component:not(.connector-line):not(.pin-marker):not(.text-marker):not(.v4-pin-marker)').forEach(c => {
                if (c.getAttribute('data-locked') === 'true') return;
                if (c.id && c.id.startsWith('v4-pin-')) return;
                if (c.closest && c.closest('.v4-pin-layer')) return;
                if (window.V4DimmedLayer && typeof window.V4DimmedLayer.isComponentSelectable === 'function' && !window.V4DimmedLayer.isComponentSelectable(c)) return;
                if (!c.id) {
                    c.id = 'v4-comp-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
                }
                let absL = parseFloat(c.style.left) || 0;
                let absT = parseFloat(c.style.top) || 0;
                let isChild = false;
                
                let parent = c.parentElement;
                while (parent && parent !== document.body) {
                    if (parent.classList && (parent.classList.contains('bychoi-component') || parent.classList.contains('bychoi-group'))) {
                        absL += parseFloat(parent.style.left) || 0;
                        absT += parseFloat(parent.style.top) || 0;
                        isChild = true;
                    }
                    parent = parent.parentElement;
                }

                let compW = parseFloat(c.style.width);
                let compH = parseFloat(c.style.height);
                if (isNaN(compW) || compW <= 0) compW = c.offsetWidth;
                if (isNaN(compH) || compH <= 0) compH = c.offsetHeight;

                targets.push({
                    id: c.id,
                    x: absL,
                    y: absT,
                    w: compW,
                    h: compH,
                    isGroupChild: isChild
                });
            });

            notifyParent({ 
                type: 'BYCHOI_MARQUEE_START', 
                x: e.clientX, 
                y: e.clientY,
                shiftKey: e.shiftKey,
                targets: targets
            });
            if (!e.shiftKey) {
                notifyParent({ type: 'BYCHOI_DESELECT' });
            }
        }
        const isCurrentlyEditingCell = document.activeElement && 
            (document.activeElement.isContentEditable || (document.activeElement.classList && document.activeElement.classList.contains('v4-editable-cell'))) && 
            document.activeElement.contains(e.target);
        const isFormInput = e.target.tagName === 'INPUT';

        if (c && !isCurrentlyEditingCell && !isFormInput && !window.__v4_suppress_drag_for_ctrl_link__) { 
            if (window.V4DragResizeEngine) {
                window.V4DragResizeEngine.handleMouseDown(e, null, null, d, c);
            }
        }
    });

    // Double click to enter text editing mode (PPT-style) or drill down into child component inside group
    document.addEventListener('dblclick', e => {
        if (window.isIframeReadOnly && window.isIframeReadOnly()) return;
        const dblCompCheck = e.target.closest('.bychoi-component');
        if (dblCompCheck && window.V4DimmedLayer && typeof window.V4DimmedLayer.isComponentSelectable === 'function' && !window.V4DimmedLayer.isComponentSelectable(dblCompCheck)) {
            return;
        }
        const editable = e.target.closest('.v4-editable-cell, [contenteditable="true"], .v4-shape-text-content, .v4-shape-text-overlay');
        if (editable) {
            if (window.V4UndoManager) window.V4UndoManager.saveState();
            if (window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.clearGuides === 'function') {
                window.ResponsiveSmartGuide.clearGuides(true);
            }
            notifyParent({ type: 'BYCHOI_CLEAR_SMARTGUIDE' });
            editable.focus();
            return;
        }

        const targetComp = e.target.closest('.bychoi-component');
        if (targetComp && !targetComp.classList.contains('bychoi-delete-trigger')) {
            window.activeEl = targetComp;
            document.querySelectorAll('.bychoi-component').forEach(x => x.classList.remove('selected'));
            targetComp.classList.add('selected');
            const isResp = window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive();
            if (isResp) {
                window.ResponsiveSmartGuide.onSelect(targetComp, 7000);
            }
            window.updateHandles(targetComp);
            notifyParent({
                type: "BYCHOI_COMP_SELECTED",
                shiftKey: false,
                isResponsive: !!isResp,
                ...window._getCompStyles(targetComp)
            });
        }
    });

    let rafId = null;
    let marqueeRafId = null;
    let marqueeClientX = 0;
    let marqueeClientY = 0;
    document.addEventListener('mousemove', e => {
        if (isConnectorDragging) {
            notifyParent({ type: 'BYCHOI_CONNECTOR_HANDLE_MOVE', clientX: e.clientX, clientY: e.clientY });
            return;
        }
        if (isDraggingLine && activeLineId) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            const conn = window.parent?.state?.connectors?.find(c => c.id === activeLineId);
            if (conn && startLineCoords) {
                conn.start.x = startLineCoords.start.x + dx;
                conn.start.y = startLineCoords.start.y + dy;
                conn.end.x = startLineCoords.end.x + dx;
                conn.end.y = startLineCoords.end.y + dy;
                conn.start.targetId = null; conn.start.side = null;
                conn.end.targetId = null; conn.end.side = null;
                window.updateConnectorPathLocal(activeLineId);
            }
            return;
        }

        if (window.V4PortConnectorEngine && window.V4PortConnectorEngine.isDrawingConnector) {
            window.V4PortConnectorEngine.handleMouseMove(e);
            return;
        }

        if (isMarquee) {
            marqueeClientX = e.clientX;
            marqueeClientY = e.clientY;
            if (!marqueeRafId) {
                marqueeRafId = requestAnimationFrame(function() {
                    marqueeRafId = null;
                    if (isMarquee) {
                        notifyParent({ type: 'BYCHOI_MARQUEE_MOVE', x: marqueeClientX, y: marqueeClientY });
                    }
                });
            }
            if (window.getSelection) {
                var sel = window.getSelection();
                if (sel && sel.removeAllRanges) sel.removeAllRanges();
            }
            return;
        }
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            if (window.V4DragResizeEngine && (window.V4DragResizeEngine.isDragging || window.V4DragResizeEngine.isResizing || window.V4DragResizeEngine.isPendingDrag)) {
                window.V4DragResizeEngine.handleMouseMove(e);
            }
        });
    });

    document.addEventListener('mouseup', e => { 
        document.querySelectorAll('.bychoi-component').forEach(comp => comp.classList.remove('near-connector'));
        if (isConnectorDragging) {
            isConnectorDragging = false;
            document.body.classList.remove('drawing-line-active');
            notifyParent({ type: 'BYCHOI_CONNECTOR_HANDLE_UP' });
        }
        if (isDraggingLine) {
            isDraggingLine = false;
            startLineCoords = null;
            activeLineId = null;
            notifyParent({ type: 'BYCHOI_SYNC_CONNECTORS', connectors: window.parent?.state?.connectors });
            markDirty();
        }

        if (window.V4PortConnectorEngine && window.V4PortConnectorEngine.isDrawingConnector) {
            window.V4PortConnectorEngine.handleMouseUp(e);
        }

        if (isMarquee) {
            isMarquee = false;
            window.isMarqueeActive = false;
            if (marqueeRafId) {
                cancelAnimationFrame(marqueeRafId);
                marqueeRafId = null;
            }
            notifyParent({ type: 'BYCHOI_MARQUEE_END' });
        }
        if (window.V4DragResizeEngine && (window.V4DragResizeEngine.isDragging || window.V4DragResizeEngine.isResizing || window.V4DragResizeEngine.isPendingDrag)) {
            window.V4DragResizeEngine.handleMouseUp(e);
        }
    });

    document.addEventListener('input', e => { 
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
            if (e.target.type === 'checkbox' || e.target.type === 'radio') {
                if (e.target.checked) e.target.setAttribute('checked', '');
                else e.target.removeAttribute('checked');
            } else if (e.target.tagName === 'TEXTAREA') {
                e.target.textContent = e.target.value;
            } else {
                e.target.setAttribute('value', e.target.value);
            }
            markDirty();
        }

        const editableCell = e.target.closest('.v4-editable-cell, [contenteditable="true"], .v4-shape-text-content, .v4-shape-text-overlay');
        if (editableCell) {
            markDirty();
            const dp = editableCell.closest('.v4-datepicker-container');
            if (dp) {
                if (editableCell.classList.contains('v4-dp-start')) dp.setAttribute('data-start-date', editableCell.innerText);
                else if (editableCell.classList.contains('v4-dp-end')) dp.setAttribute('data-end-date', editableCell.innerText);
                else if (editableCell.classList.contains('v4-dp-start-time')) dp.setAttribute('data-start-time', editableCell.innerText);
                else if (editableCell.classList.contains('v4-dp-end-time')) dp.setAttribute('data-end-time', editableCell.innerText);
            }
            const comp = editableCell.closest('.bychoi-component');
            if (comp) {
                const choiceContainer = comp.querySelector('.v4-checkbox-container, .v4-radio-container') || ((comp.classList.contains('v4-checkbox-container') || comp.classList.contains('v4-radio-container')) ? comp : null);
                if (choiceContainer) {
                    const choiceEls = Array.from(choiceContainer.querySelectorAll(':scope > .v4-choice-item'));
                    let syncedChoiceItems = null;
                    if (choiceEls.length > 0) {
                        syncedChoiceItems = choiceEls.map(function(el, idx) {
                            const tEl = el.querySelector('.v4-checkbox-text, .v4-radio-text');
                            return {
                                text: tEl ? (tEl.innerText || tEl.textContent || '').replace(/[\\r\\n]+/g, ' ') : ('\uD56D\uBAA9 ' + (idx + 1)),
                                checked: el.getAttribute('data-checked') !== 'false'
                            };
                        });
                        choiceContainer.setAttribute('data-items', JSON.stringify(syncedChoiceItems));
                    }
                    if (typeof window.resizeAtomToFitText === 'function') {
                        window.resizeAtomToFitText(comp);
                    } else if (typeof window.enforceDesignSystem === 'function') {
                        window.enforceDesignSystem();
                    }
                    const firstLabelEl = choiceContainer.querySelector('.v4-checkbox-text, .v4-radio-text');
                    notifyParent({
                        type: 'BYCHOI_CHOICE_ITEMS_SYNC',
                        id: comp.id,
                        checkboxText: firstLabelEl ? (firstLabelEl.innerText || '') : '',
                        choiceItems: syncedChoiceItems,
                        w: parseFloat(comp.style.width) || comp.offsetWidth,
                        h: parseFloat(comp.style.height) || comp.offsetHeight
                    });
                } else if (comp.classList.contains('v4-text-shape') || comp.classList.contains('v4-text-box')) {
                    if (typeof window.resizeToFitText === 'function') {
                        window.resizeToFitText(comp);
                    }
                }
                // Notify parent of text changes to sync the Quill editor in real-time
                const isPin = comp.classList.contains('text-marker') || comp.classList.contains('pin-marker') || comp.classList.contains('v4-text-box') || comp.classList.contains('v4-text-shape');
                const isShape = !!comp.querySelector('.v4-shape');

                let targetId = comp.id;
                const pinIndexAttr = comp.getAttribute('data-pin-index');
                if (pinIndexAttr !== null) {
                    targetId = parseInt(pinIndexAttr, 10);
                } else {
                    const match = comp.id.match(/^v4-pin-(\d+)$/);
                    if (match) targetId = parseInt(match[1], 10);
                }

                notifyParent({
                    type: 'BYCHOI_PIN_TEXT_CHANGED',
                    id: targetId,
                    compId: comp.id,
                    html: editableCell.innerHTML,
                    isPin: isPin,
                    isShape: isShape
                });
            }
        } 
    }, { passive: false });

    document.addEventListener('change', e => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
            if (e.target.type === 'checkbox' || e.target.type === 'radio') {
                if (e.target.checked) e.target.setAttribute('checked', '');
                else e.target.removeAttribute('checked');
            } else if (e.target.tagName === 'TEXTAREA') {
                e.target.textContent = e.target.value;
            } else {
                e.target.setAttribute('value', e.target.value);
            }
            markDirty();
        }
    });

    document.addEventListener('focusout', e => {
        const editableCell = e.target.closest('.v4-editable-cell, [contenteditable="true"], .v4-shape-text-content, .v4-shape-text-overlay');
        if (editableCell) {
            const comp = editableCell.closest('.bychoi-component');
            if (comp) {
                const isPin = comp.classList.contains('text-marker') || comp.classList.contains('pin-marker') || comp.classList.contains('v4-text-box') || comp.classList.contains('v4-text-shape');
                const isShape = !!comp.querySelector('.v4-shape');
                let targetId = comp.id;
                const pinIndexAttr = comp.getAttribute('data-pin-index');
                if (pinIndexAttr !== null) {
                    targetId = parseInt(pinIndexAttr, 10);
                } else {
                    const match = comp.id.match(/^v4-pin-(\d+)$/);
                    if (match) targetId = parseInt(match[1], 10);
                }
                notifyParent({
                    type: 'BYCHOI_PIN_TEXT_CHANGED',
                    id: targetId,
                    compId: comp.id,
                    html: editableCell.innerHTML,
                    isPin: isPin,
                    isShape: isShape
                });
            }
        }
    });


    window.getHomogeneousSelectionInfo = function() {
        var selected = Array.from(document.querySelectorAll('.bychoi-component.selected'));
        if (selected.length <= 1) {
            return { isMultiSame: false, count: selected.length, ids: selected.map(function(el) { return el.id; }) };
        }

        var types = selected.map(function(el) {
            if (el.classList.contains('bychoi-group')) return 'group';
            var pinIdx = el.getAttribute('data-index');
            if (el.classList.contains('pin-marker') || (el.classList.contains('text-marker') && pinIdx !== null && pinIdx !== undefined)) return 'pin';
            if (el.classList.contains('v4-text-shape') || el.classList.contains('v4-text-box')) return 'shape-text';
            var shape = el.querySelector('.v4-shape');
            if (shape || el.classList.contains('v4-shape')) {
                if (shape && shape.classList.contains('v4-shape-line')) return 'line';
                if (shape && shape.classList.contains('v4-shape-arrow')) return 'shape-arrow';
                if (shape && shape.classList.contains('v4-shape-triangle')) return 'shape-triangle';
                if (shape && shape.classList.contains('v4-shape-circle')) return 'shape-circle';
                if (shape && shape.classList.contains('v4-shape-diamond')) return 'shape-diamond';
                if (shape && shape.classList.contains('v4-shape-webpage')) return 'shape-webpage';
                if (shape && shape.classList.contains('v4-shape-pattern-grid')) return 'shape-pattern';
                return 'shape-rect';
            }
            if (el.querySelector('.v4-btn-container') || el.classList.contains('v4-btn-container')) return 'button';
            if (el.querySelector('.v4-checkbox-container') || el.classList.contains('v4-checkbox-container')) return 'checkbox';
            if (el.querySelector('.v4-radio-container') || el.classList.contains('v4-radio-container')) return 'radio';
            if (el.querySelector('.v4-textbox-container') || el.classList.contains('v4-textbox-container')) return 'textbox';
            if (el.querySelector('.v4-textarea-container') || el.classList.contains('v4-textarea-container')) return 'textarea';
            if (el.querySelector('.v4-searchbar-container') || el.classList.contains('v4-searchbar-container')) return 'searchbar';
            if (el.querySelector('.v4-stepper-container') || el.classList.contains('v4-stepper-container')) return 'stepper';
            if (el.querySelector('.v4-selectbox-container') || el.classList.contains('v4-selectbox-container')) return 'selectbox';
            if (el.querySelector('.v4-fileupload-container') || el.classList.contains('v4-fileupload-container')) return 'fileupload';
            if (el.querySelector('.v4-alert-container') || el.classList.contains('v4-alert-container')) return 'alert';
            if (el.querySelector('.v4-datepicker-container') || el.classList.contains('v4-datepicker-container')) return 'datepicker';
            if (el.querySelector('.v4-accordion-container') || el.classList.contains('v4-accordion-container')) return 'accordion';
            if (el.querySelector('.v4-tab-container') || el.classList.contains('v4-tab-container')) return 'tab';
            if (el.querySelector('.v4-admin-settings-container') || el.classList.contains('v4-admin-settings-container')) return 'admin-settings';
            if (el.querySelector('.v4-cursor-container') || el.classList.contains('v4-cursor-container')) return 'cursor';
            if (el.querySelector('.v4-rating-container') || el.classList.contains('v4-rating-container')) return 'rating';
            if (el.querySelector('table')) return 'table';
            if (el.querySelector('.bychoi-icon') || el.querySelector('svg') || el.classList.contains('bychoi-icon')) return 'icon';
            return 'other';
        });

        // Group shapes together if they belong to general vector family (rect, circle, triangle, diamond, text, webpage, pattern)
        var normalizedTypes = types.map(function(t) {
            if (t === 'shape-rect' || t === 'shape-circle' || t === 'shape-triangle' || t === 'shape-diamond' || t === 'shape-arrow' || t === 'shape-text' || t === 'shape-webpage' || t === 'shape-pattern') {
                return 'shape';
            }
            return t;
        });

        var firstType = normalizedTypes[0];
        var isAllSame = (firstType !== 'other' && firstType !== 'group') && normalizedTypes.every(function(t) { return t === firstType; });

        var ids = selected.map(function(el) { return el.id; });
        var primaryStyles = (isAllSame && typeof window._getCompStyles === 'function') 
            ? window._getCompStyles(selected[0]) 
            : null;

        return {
            isMultiSame: isAllSame,
            commonType: isAllSame ? firstType : null,
            count: selected.length,
            ids: ids,
            primaryStyles: primaryStyles
        };
    };

    function _applyStyleToSingleComponent(s, d) {
        if (!s) return;
        var choiceContainerEl = s.querySelector('.v4-checkbox-container, .v4-radio-container') || ((s.classList.contains('v4-checkbox-container') || s.classList.contains('v4-radio-container')) ? s : null);
        if (choiceContainerEl && d.style) {
            if (d.selector === 'img, .bychoi-icon' && d.style.color !== undefined) {
                choiceContainerEl.setAttribute('data-icon-color', d.style.color);
                choiceContainerEl.querySelectorAll('svg, svg polyline, svg path').forEach(function(svgPart) {
                    svgPart.style.stroke = d.style.color;
                    svgPart.setAttribute('stroke', d.style.color);
                });
                choiceContainerEl.querySelectorAll('.v4-radio-dot').forEach(function(dot) {
                    dot.style.backgroundColor = d.style.color;
                });
                window.updateHandles(s);
                return;
            }
            if (d.selector === '.v4-editable-cell') {
                choiceContainerEl.querySelectorAll('.v4-checkbox-text, .v4-radio-text').forEach(function(lbl) {
                    Object.assign(lbl.style, d.style);
                    if (d.style.color !== undefined) lbl.style.setProperty('color', d.style.color, 'important');
                });
                window.updateHandles(s);
                return;
            }
            if (!d.selector && (d.style.background !== undefined || d.style.backgroundColor !== undefined || d.style.borderColor !== undefined)) {
                var allChoiceEls = Array.from(choiceContainerEl.querySelectorAll(':scope > .v4-choice-item'));
                if (allChoiceEls.length > 1) {
                    var nextBg = d.style.backgroundColor !== undefined ? d.style.backgroundColor : d.style.background;
                    var nextBd = d.style.borderColor;
                    if (nextBg !== undefined) choiceContainerEl.setAttribute('data-active-bg', nextBg);
                    if (nextBd !== undefined) choiceContainerEl.setAttribute('data-active-border', nextBd);
                    var targetBoxes = Array.from(choiceContainerEl.querySelectorAll('.v4-choice-item[data-checked="true"] .v4-checkbox, .v4-choice-item[data-checked="true"] .v4-radio'));
                    if (targetBoxes.length === 0) {
                        targetBoxes = Array.from(choiceContainerEl.querySelectorAll('.v4-checkbox, .v4-radio'));
                    }
                    targetBoxes.forEach(function(bx) {
                        if (nextBg !== undefined) {
                            bx.style.background = nextBg;
                            bx.style.backgroundColor = nextBg;
                        }
                        if (nextBd !== undefined) {
                            bx.style.borderColor = nextBd;
                        }
                    });
                    window.updateHandles(s);
                    return;
                }
            }
        }
        var alertContainer = s.querySelector('.v4-alert-container');
        var inputContainer = s.querySelector('.v4-textbox-container, .v4-textarea-container');
        var searchbarContainer = s.querySelector('.v4-searchbar-container');
        var selectboxContainer = s.querySelector('.v4-selectbox-container');
        var buttonContainer = s.querySelector('.v4-btn-container');
        var customBtn = s.querySelector('.v4-custom-btn');
        var stepperContainer = s.querySelector('.v4-stepper-container');

        var t = null;
        if (d.selector) {
            if (s.matches && s.matches(d.selector)) {
                t = s;
            } else {
                t = s.querySelector(d.selector);
            }
            if (!t) {
                if (s.classList.contains('v4-text-shape') || s.classList.contains('v4-text-box') || s.classList.contains('text-marker')) {
                    t = s.querySelector('.v4-editable-cell') || s;
                } else if (s.querySelector('.v4-shape') || s.classList.contains('v4-shape')) {
                    t = s.querySelector('.v4-shape-text-content, .v4-shape-text-overlay, .v4-editable-cell, .v4-shape') || s;
                }
            }
        } else {
            t = s;
        }
        if (!t) t = s;
        var shape = s.querySelector('.v4-shape');
        if (shape && !d.selector) t = shape;
        var isMultiChoiceComp = !!(choiceContainerEl && choiceContainerEl.querySelectorAll(':scope > .v4-choice-item').length > 1);
        var boxEl = isMultiChoiceComp ? null : s.querySelector('.v4-checkbox, .v4-radio');
        if (boxEl && !d.selector) t = boxEl;
        if (inputContainer && !d.selector) t = inputContainer;
        if (searchbarContainer && !d.selector) t = searchbarContainer;
        if (selectboxContainer && !d.selector) t = selectboxContainer;
        if (buttonContainer && customBtn && !d.selector) t = customBtn;
        if (alertContainer && !d.selector) t = alertContainer;
        var accordionContainer = s.querySelector('.v4-accordion-container');
        if (accordionContainer && !d.selector) t = accordionContainer;
        var gridContainer = s.querySelector('.v4-grid-container');
        if (gridContainer && !d.selector) t = gridContainer;
        var tableEl = s.querySelector('.v4-table');
        if (tableEl && !d.selector) t = tableEl;
        var datepickerContainer = s.querySelector('.v4-datepicker-container');
        if (datepickerContainer && !d.selector) t = datepickerContainer;
        var fileuploadContainer = s.querySelector('.v4-fileupload-container');
        if (fileuploadContainer && !d.selector) t = fileuploadContainer;
        var popupContainer = s.querySelector('.v4-popup-container');
        if (popupContainer && !d.selector) t = popupContainer;
        var webeditorContainer = s.querySelector('.v4-webeditor-container');
        if (webeditorContainer && !d.selector) t = webeditorContainer;

        var adminSettings = s.querySelector('.v4-admin-settings-container') || (s.classList.contains('v4-admin-settings-container') ? s : null);
        if (adminSettings && !d.selector) {
            if (s.style.background && s.style.background !== 'transparent') s.style.background = 'transparent';
            if (s.style.backgroundColor && s.style.backgroundColor !== 'transparent') s.style.backgroundColor = 'transparent';
            if (d.style) {
                if (d.style.left !== undefined) s.style.left = typeof d.style.left === 'number' ? d.style.left + 'px' : d.style.left;
                if (d.style.top !== undefined) {
                    s.style.top = typeof d.style.top === 'number' ? d.style.top + 'px' : d.style.top;
                    var admFixed = s.getAttribute('data-scroll-fixed');
                    if (admFixed === 'custom' || admFixed === 'floating') {
                        s.setAttribute('data-scroll-target-y', String(Math.round(parseFloat(s.style.top) || 0)));
                    }
                }
                if (d.style.width !== undefined) { s.setAttribute('data-resized', 'true'); s.style.setProperty('width', typeof d.style.width === 'number' ? d.style.width + 'px' : d.style.width, 'important'); if (adminSettings !== s) adminSettings.style.setProperty('width', '100%', 'important'); var adminTable = adminSettings.querySelector('.v4-admin-settings-table'); if (adminTable) adminTable.style.setProperty('width', '100%', 'important'); }
                if (d.style.height !== undefined) s.style.height = typeof d.style.height === 'number' ? d.style.height + 'px' : d.style.height;
            }
            window.updateHandles(s);
            return;
        }

        if (!t) return;
        
        if (d.style) {
            if (d.style.left !== undefined) {
                s.style.left = typeof d.style.left === 'number' ? d.style.left + 'px' : d.style.left;
                if (typeof window.updateAnchoredConnectorsLocal === 'function' && s.id) {
                    window.updateAnchoredConnectorsLocal(s.id);
                }
            }
            if (d.style.top !== undefined) {
                s.style.top = typeof d.style.top === 'number' ? d.style.top + 'px' : d.style.top;
                var sFixed = s.getAttribute('data-scroll-fixed');
                if (sFixed === 'custom' || sFixed === 'floating') {
                    s.setAttribute('data-scroll-target-y', String(Math.round(parseFloat(s.style.top) || 0)));
                }
                if (typeof window.updateAnchoredConnectorsLocal === 'function' && s.id) {
                    window.updateAnchoredConnectorsLocal(s.id);
                }
            }
            if ((d.style.left !== undefined || d.style.top !== undefined) && (s.classList.contains('text-marker') || s.classList.contains('pin-marker'))) {
                var pFrame = typeof detectFrameType === 'function' ? detectFrameType(s) : (s.getAttribute('data-frame') || '');
                var pIdx = parseInt(s.getAttribute('data-index'));
                if (isNaN(pIdx)) {
                    pIdx = parseInt(s.id.replace('v4-pin-pc-', '').replace('v4-pin-mobile-', '').replace('v4-pin-left-', '').replace('v4-pin-right-', '').replace('v4-pin-canvas-', '').replace('v4-pin-', ''));
                }
                if (!isNaN(pIdx)) {
                    notifyParent({
                        type: 'BYCHOI_UPDATE_PIN_POS',
                        index: pIdx,
                        frame: pFrame,
                        x: parseFloat(s.style.left) || 0,
                        y: parseFloat(s.style.top) || 0,
                        standardized: true
                    });
                }
            }
            if (d.style.width !== undefined || d.style.height !== undefined) {
                s.setAttribute('data-resized', 'true');
            }
            if (d.style.html !== undefined) t.innerHTML = d.style.html;
            
            var isInnerBox = t.classList.contains('v4-checkbox') || t.classList.contains('v4-radio');
            
            if (d.style.width !== undefined) {
                var wVal = typeof d.style.width === 'number' ? d.style.width + 'px' : d.style.width;
                if (isInnerBox) {
                    t.style.width = wVal;
                } else {
                    s.style.setProperty('width', wVal, 'important');
                    if (inputContainer) inputContainer.style.width = '100%';
                    if (alertContainer) alertContainer.style.width = '100%';
                    if (buttonContainer) buttonContainer.style.width = '100%';
                    if (stepperContainer) stepperContainer.style.width = '100%';
                    if (popupContainer) popupContainer.style.width = '100%';
                    if (webeditorContainer) webeditorContainer.style.width = '100%';
                    if (selectboxContainer) {
                        s.setAttribute('data-resized', 'true');
                        selectboxContainer.style.setProperty('width', '100%', 'important');
                        var header = selectboxContainer.querySelector('.v4-selectbox-header');
                        var optionsList = selectboxContainer.querySelector('.v4-selectbox-options');
                        if (header) header.style.setProperty('width', '100%', 'important');
                        if (optionsList) optionsList.style.setProperty('width', '100%', 'important');
                    }
                }
            }
            if (d.style.height !== undefined) {
                var hVal = typeof d.style.height === 'number' ? d.style.height + 'px' : d.style.height;
                if (isInnerBox) {
                    t.style.height = hVal;
                } else {
                    s.style.height = hVal;
                    if (inputContainer) inputContainer.style.height = '100%';
                    if (alertContainer) alertContainer.style.height = '100%';
                    if (buttonContainer) buttonContainer.style.height = '100%';
                    if (stepperContainer) {
                        stepperContainer.style.height = '100%';
                        var sCtrl = stepperContainer.querySelector('.v4-stepper-control');
                        var sAct = stepperContainer.querySelector('.v4-stepper-action');
                        if (sCtrl) sCtrl.style.height = '100%';
                        if (sAct) sAct.style.height = '100%';
                    }
                    if (popupContainer) popupContainer.style.height = '100%';
                    if (webeditorContainer) webeditorContainer.style.height = '100%';
                    if (selectboxContainer) {
                        selectboxContainer.style.height = '100%';
                        var isDrop = selectboxContainer.getAttribute('data-dropdown-active') === 'true';
                        var headerH = selectboxContainer.querySelector('.v4-selectbox-header');
                        if (headerH) headerH.style.height = isDrop ? '30px' : '100%';
                    }
                }
            }

            var styleToAssign = Object.assign({}, d.style);
            delete styleToAssign.left;
            delete styleToAssign.top;
            if (!isInnerBox) {
                delete styleToAssign.width;
                delete styleToAssign.height;
            }
            if (styleToAssign.borderStyle !== undefined) {
                var normBsVal = (styleToAssign.borderStyle === 'dashed' || styleToAssign.borderStyle === 'dotted') ? styleToAssign.borderStyle : 'solid';
                s.setAttribute('data-border-style', normBsVal);
                t.setAttribute('data-border-style', normBsVal);
                t.style.setProperty('border-style', normBsVal, 'important');
                delete styleToAssign.borderStyle;
            }
            if (styleToAssign.borderWidth !== undefined) {
                var parsedBwVal = parseFloat(styleToAssign.borderWidth);
                var normBwVal = !isNaN(parsedBwVal) ? Math.max(0, parsedBwVal) : 1.6;
                s.setAttribute('data-border-width', String(normBwVal));
                t.setAttribute('data-border-width', String(normBwVal));
                t.style.setProperty('border-width', normBwVal + 'px', 'important');
                delete styleToAssign.borderWidth;
            }
            var cornerDirToAssign = null;
            if (styleToAssign.cornerDir !== undefined) {
                cornerDirToAssign = styleToAssign.cornerDir || 'all';
                delete styleToAssign.cornerDir;
            }
            
            var targets = d.selector ? [t] : [t, s.querySelector('.v4-shape-text-content'), s.querySelector('.v4-shape-text-overlay')].filter(Boolean);
            targets.forEach(function(target) {
                if (cornerDirToAssign !== null) {
                    target.setAttribute('data-corner-dir', cornerDirToAssign);
                }
                Object.assign(target.style, styleToAssign);
                for (var key in styleToAssign) {
                    if (styleToAssign.hasOwnProperty(key)) {
                        var val = styleToAssign[key];
                        if (key === 'textAlign' || key === 'alignItems' || key === 'justifyContent' || key === 'borderRadius' || key === 'vAlign') {
                            var cssKey = key === 'textAlign' ? 'text-align' : (key === 'alignItems' ? 'align-items' : ((key === 'justifyContent' || key === 'vAlign') ? 'justify-content' : 'border-radius'));
                            var cssVal = val;
                            if (key === 'justifyContent' || key === 'vAlign') {
                                var normV = (val === 'flex-start' || val === 'top') ? 'top' : ((val === 'flex-end' || val === 'bottom') ? 'bottom' : 'middle');
                                cssVal = normV === 'top' ? 'flex-start' : (normV === 'bottom' ? 'flex-end' : 'center');
                                s.setAttribute('data-valign', normV);
                                target.setAttribute('data-valign', normV);
                            } else if (key === 'textAlign') {
                                s.setAttribute('data-align', val);
                                target.setAttribute('data-align', val);
                            }
                            target.style.setProperty(cssKey, cssVal, 'important');
                        }
                    }
                }
            });
            if (styleToAssign.borderRadius !== undefined && window.SelectionAdorner && document.querySelector('.v4-selection-adorner')) {
                window.SelectionAdorner.update();
            }
        }
        
        if (d.subSelector && d.subStyle) {
            t.querySelectorAll(d.subSelector).forEach(function(sub) {
                Object.keys(d.subStyle).forEach(function(key) {
                    var cssKey = key.replace(/([A-Z])/g, "-$1").toLowerCase();
                    sub.style.setProperty(cssKey, d.subStyle[key], 'important');
                });
            });
        }
        if (typeof window.syncTableComponentSize === 'function') {
            var isGrid = s.classList.contains('v4-grid-container') || !!s.querySelector('.v4-grid-container');
            if (!isGrid) {
                window.syncTableComponentSize();
            }
        }
        window.updateHandles(s);
    }

    window.v4GlobalStyleHandler = function(d) {
        if (!d) return;

        // Route to modular helpers first
        if (window.v4ObjectText && typeof window.v4ObjectText.handleUpdateStyle === 'function') {
            if (window.v4ObjectText.handleUpdateStyle(d)) return;
        }
        if (window.v4ObjectShape && typeof window.v4ObjectShape.handleUpdateStyle === 'function') {
            if (window.v4ObjectShape.handleUpdateStyle(d)) return;
        }

        // Collect target elements (Multi targets if d.ids provided, else single)
        var targetEls = [];
        if (d.ids && Array.isArray(d.ids) && d.ids.length > 0) {
            d.ids.forEach(function(id) {
                var el = document.getElementById(id);
                if (el && el.classList.contains('bychoi-component')) targetEls.push(el);
            });
        }
        if (targetEls.length === 0) {
            var single = (d.id ? document.getElementById(d.id) : null) || document.querySelector('.bychoi-component.selected');
            if (single) targetEls.push(single);
        }
        if (targetEls.length === 0) return;

        // Atomic single Undo transaction: saveState ONCE before applying loop
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targetEls.forEach(function(compEl) {
            _applyStyleToSingleComponent(compEl, d);
        });

        markDirty();

        if (targetEls.length > 0 && typeof window._getCompStyles === 'function') {
            notifyParent({
                type: 'BYCHOI_COMP_RESIZED',
                ...window._getCompStyles(targetEls[0])
            });
        }
    };

    // --- Helper Handlers for Iframe Core Message Registry ---

    function handleDeselectAll(d) {
        if (window.V4ImageCropEngine && typeof window.V4ImageCropEngine.isActive === 'function' && window.V4ImageCropEngine.isActive()) {
            window.V4ImageCropEngine.apply(true);
        }
        if (document.activeElement && (document.activeElement.classList?.contains('v4-editable-cell') || document.activeElement.isContentEditable)) {
            try { document.activeElement.blur(); } catch (_) {}
        }
        if (typeof window.cleanupEmptyTextShapes === 'function') {
            window.cleanupEmptyTextShapes({ forceBlur: true, deselectIfRemoved: false });
        }
        document.querySelectorAll('.bychoi-component').forEach(x => x.classList.remove('selected'));
        window.activeEl = null;
        if (window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.clearGuides === 'function') {
            window.ResponsiveSmartGuide.clearGuides(true);
        }
        if (window.SelectionAdorner && typeof window.SelectionAdorner.clear === 'function') {
            window.SelectionAdorner.clear();
        }
    }

    // --- Iframe Core Message Handlers (Dispatcher Registry SSOT) ---
    const v4IframeCoreHandlers = {
        'BYCHOI_PARENT_MOUSEUP': function(d) {
            document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        },

        'BYCHOI_SNAP_RESPONSE': function(d) {
            if (!window.activeEl || !window.V4DragResizeEngine || !window.V4DragResizeEngine.isDragging) return;
            const activeEl = window.activeEl;
            const curLeft = parseInt(activeEl.style.left) || 0;
            const curTop = parseInt(activeEl.style.top) || 0;
            let snapDx = d.x - curLeft;
            let snapDy = d.y - curTop;

            // Responsive Shield: Suppress cross-frame snap jumps (> 350px) that cause elements to disappear off-screen
            const isInsideMobileContainer = activeEl.closest('.mobile-content-inner, .mobile-content');
            const isInsidePcContainer = activeEl.closest('.pc-content-inner, .pc-content-area');
            if ((isInsideMobileContainer || isInsidePcContainer) && Math.abs(snapDx) > 350) {
                snapDx = 0;
            }

            if (Math.abs(snapDx) > 0.1 || Math.abs(snapDy) > 0.1) {
                const comps = document.querySelectorAll('.bychoi-component.selected');
                let hasConnectorChanges = false;
                comps.forEach(c => {
                    const isConnector = c.classList.contains('connector-line');
                    const isGroup = c.classList.contains('bychoi-group');
                    if (isConnector) {
                        const conn = (window.parent && window.parent.state && window.parent.state.connectors)
                            ? window.parent.state.connectors.find(x => x.id === c.id)
                            : null;
                        if (conn) {
                            conn.start.x += snapDx;
                            conn.start.y += snapDy;
                            conn.end.x += snapDx;
                            conn.end.y += snapDy;
                            conn.start.targetId = null; conn.start.side = null;
                            conn.end.targetId = null; conn.end.side = null;
                            hasConnectorChanges = true;
                        }
                    } else {
                        c.style.left = (parseInt(c.style.left || 0) + snapDx) + 'px';
                        c.style.top = (parseInt(c.style.top || 0) + snapDy) + 'px';
                        window.updateHandles(c);
                        if (isGroup) {
                            const connIdsStr = c.getAttribute('data-connectors');
                            let connIds = [];
                            if (connIdsStr) {
                                try { connIds = JSON.parse(connIdsStr); } catch(e) { connIds = []; }
                            }
                            if (Array.isArray(connIds)) {
                                connIds.forEach(connId => {
                                    const conn = (window.parent && window.parent.state && Array.isArray(window.parent.state.connectors))
                                        ? window.parent.state.connectors.find(x => x && x.id === connId)
                                        : null;
                                    if (conn && conn.start && conn.end) {
                                        conn.start.x += snapDx;
                                        conn.start.y += snapDy;
                                        conn.end.x += snapDx;
                                        conn.end.y += snapDy;
                                        conn.start.targetId = null; conn.start.side = null;
                                        conn.end.targetId = null; conn.end.side = null;
                                        hasConnectorChanges = true;
                                    }
                                });
                            }
                        }
                        if (typeof window.updateAnchoredConnectorsLocal === 'function') {
                            window.updateAnchoredConnectorsLocal(c.id);
                        }
                    }
                });
                if (hasConnectorChanges) {
                    if (window.parent && window.parent.ConnectorEngine) {
                        window.parent.ConnectorEngine.redrawAll();
                    }
                    notifyParent({ type: 'BYCHOI_SYNC_CONNECTORS', connectors: window.parent?.state?.connectors });
                }
            }
        },

        'BYCHOI_REQUEST_SAVE_CONTENT': function(d) {
            var isSilent = Boolean(d && d.silent);
            if (!isSilent) {
                if (window.V4ImageCropEngine && typeof window.V4ImageCropEngine.isActive === 'function' && window.V4ImageCropEngine.isActive()) {
                    window.V4ImageCropEngine.apply(false);
                }
                // [Form Value SSOT Sync] Commit all live form input values to attributes before clone
                document.querySelectorAll('input').forEach(function(inp) {
                    if (inp.type === 'checkbox' || inp.type === 'radio') {
                        if (inp.checked) inp.setAttribute('checked', '');
                        else inp.removeAttribute('checked');
                    } else {
                        inp.setAttribute('value', inp.value);
                    }
                });
                document.querySelectorAll('textarea').forEach(function(ta) {
                    ta.textContent = ta.value;
                });
                document.querySelectorAll('select').forEach(function(sel) {
                    Array.from(sel.options).forEach(function(opt) {
                        if (opt.selected) opt.setAttribute('selected', '');
                        else opt.removeAttribute('selected');
                    });
                });

                if (typeof window.cleanupEmptyTextShapes === 'function') {
                    window.cleanupEmptyTextShapes({ forceBlur: true, deselectIfRemoved: true });
                }
            }

            const c = document.documentElement.cloneNode(true);
            if (isSilent) {
                // Zero-mutation clone form value sync for silent background auto-save
                var liveInputs = document.querySelectorAll('input');
                var cloneInputs = c.querySelectorAll('input');
                liveInputs.forEach(function(inp, idx) {
                    var cInp = cloneInputs[idx];
                    if (!cInp) return;
                    if (inp.type === 'checkbox' || inp.type === 'radio') {
                        if (inp.checked) cInp.setAttribute('checked', '');
                        else cInp.removeAttribute('checked');
                    } else {
                        cInp.setAttribute('value', inp.value);
                    }
                });
                var liveTas = document.querySelectorAll('textarea');
                var cloneTas = c.querySelectorAll('textarea');
                liveTas.forEach(function(ta, idx) {
                    if (cloneTas[idx]) cloneTas[idx].textContent = ta.value;
                });
                var liveSels = document.querySelectorAll('select');
                var cloneSels = c.querySelectorAll('select');
                liveSels.forEach(function(sel, idx) {
                    if (!cloneSels[idx]) return;
                    var cOpts = cloneSels[idx].options;
                    Array.from(sel.options).forEach(function(opt, oIdx) {
                        if (!cOpts[oIdx]) return;
                        if (opt.selected) cOpts[oIdx].setAttribute('selected', '');
                        else cOpts[oIdx].removeAttribute('selected');
                    });
                });
            }

            if (window.ScreenSanitizer && typeof window.ScreenSanitizer.cleanDOM === 'function') {
                window.ScreenSanitizer.cleanDOM(c);
            }
            
            // Clean dynamic runtime engine scripts & inlined styles before saving to disk
            c.querySelectorAll('#v4-inlined-style, #v4-responsive-frame-style, #v4-typography-rules, #v4-scroll-pin-style, #v4-cover-theme-fix, #v4-inlined-script').forEach(function(el) {
                el.remove();
            });

            notifyParent({
                type: 'BYCHOI_SAVE_CONTENT_RESPONSE',
                requestId: (d && d.requestId) ? d.requestId : null,
                html: "<!DOCTYPE html>\\n" + c.outerHTML
            });
        },

        'BYCHOI_INSERT_COMPONENT': function(d) {
            if (typeof window.handleInsertComponent === 'function') {
                return window.handleInsertComponent(d);
            }
        },
        'BYCHOI_INSERT_V4_COMP': function(d) {
            if (typeof window.handleInsertComponent === 'function') {
                return window.handleInsertComponent(d);
            }
        },

        'BYCHOI_INSERT_COMPONENTS': function(d) {
            let baseHost = document.querySelector('.pc-column.active-column .pc-content-inner, .mobile-column.active-column .mobile-content-inner') ||
                           document.querySelector('.pc-content-inner, .mobile-content-inner') ||
                           document.querySelector('.canvas, .page, #canvas-page, #canvas') ||
                           document.body;
            const host = (window.V4DimmedLayer && typeof window.V4DimmedLayer.resolveActiveMountHost === 'function')
                ? (window.V4DimmedLayer.resolveActiveMountHost(baseHost) || baseHost)
                : baseHost;
            const comps = d.components || [];
            document.querySelectorAll('.bychoi-component').forEach(x => x.classList.remove('selected'));
            
            if (window.V4UndoManager) window.V4UndoManager.saveState();
            let currentTopZ = (typeof window.getNextTopZIndex === 'function') ? window.getNextTopZIndex(host) : 1010;
            const trailingRef = Array.from(host.children).find(c => (c.classList && (c.classList.contains('v4-dimmed-overlay-layer') || c.classList.contains('v4-pin-layer') || c.classList.contains('v4-selection-adorner-layer') || c.classList.contains('v4-responsive-guide-layer'))) || (!c.classList.contains('bychoi-component') && (c.tagName === 'SCRIPT' || c.id === 'v4-inlined-script')));
            comps.forEach(c => {
                const v = document.createElement('div');
                v.id = c.id || ('v4-comp-' + Date.now() + Math.random());
                v.className = 'bychoi-component selected' + (c.isGroup ? ' bychoi-group' : '') + (c.className ? ' ' + c.className : '');
                
                v.style.position = 'absolute';
                v.style.left = (parseFloat(c.x) || 0) + 'px';
                v.style.top = (parseFloat(c.y) || 0) + 'px';
                v.style.width = c.width || '200px';
                v.style.height = c.height || '100px';
                v.style.zIndex = String(currentTopZ);
                v.style.transform = 'none !important';

                if (c.style) {
                    Object.assign(v.style, c.style);
                    if (!c.style.zIndex || parseInt(c.style.zIndex, 10) <= 1000) {
                        v.style.zIndex = String(currentTopZ);
                    }
                }
                currentTopZ += 10;

                v.innerHTML = (c.html || '') + '<div class="bychoi-delete-trigger">&times;</div>';
                if (trailingRef && trailingRef.parentNode === host) {
                    host.insertBefore(v, trailingRef);
                } else {
                    host.appendChild(v);
                }
                window.updateHandles(v);
            });
            markDirty();
        },

        'BYCHOI_SELECT_ID': function(d) {
            const el = document.getElementById(d.id);
            if (el) {
                document.querySelectorAll('.bychoi-component').forEach(x => x.classList.remove('selected'));
                el.classList.add('selected');
                window.updateHandles(el);
                notifyParent({
                    type: 'BYCHOI_COMP_SELECTED',
                    shiftKey: false,
                    ...window._getCompStyles(el)
                });
            }
        },

        'BYCHOI_UPDATE_STYLE': function(d) {
            if (typeof window.v4GlobalStyleHandler === 'function') {
                window.v4GlobalStyleHandler(d);
            }
        },

        'BYCHOI_UPDATE_ICON_FILL': function(d) {
            if (!d) return;
            var targetEls = [];
            if (d.ids && Array.isArray(d.ids) && d.ids.length > 0) {
                d.ids.forEach(function(id) {
                    var el = document.getElementById(id);
                    if (el && el.classList.contains('bychoi-component')) targetEls.push(el);
                });
            }
            if (targetEls.length === 0) {
                var single = (d.id ? document.getElementById(d.id) : null) || document.querySelector('.bychoi-component.selected');
                if (single) targetEls.push(single);
            }
            if (targetEls.length === 0) return;

            var nextMode = (d.fillStyle === 'filled') ? 'filled' : 'outline';
            if (window.V4UndoManager) window.V4UndoManager.saveState();

            targetEls.forEach(function(compEl) {
                var svg = compEl.querySelector('svg.bychoi-icon:not(.v4-logo-img)') || ((compEl.tagName && compEl.tagName.toLowerCase() === 'svg') ? compEl : null);
                if (!svg) return;
                svg.setAttribute('data-icon-fill', nextMode);
                if (nextMode === 'filled') {
                    svg.setAttribute('fill', 'currentColor');
                    svg.style.fill = 'currentColor';
                    svg.querySelectorAll('polygon, path, rect, circle').forEach(function(part) {
                        if (part.getAttribute('fill') === 'none') part.removeAttribute('fill');
                        if (part.style && part.style.fill === 'none') part.style.fill = '';
                    });
                    svg.querySelectorAll('polyline, line').forEach(function(openLine) {
                        openLine.setAttribute('fill', 'none');
                    });
                } else {
                    svg.setAttribute('fill', 'none');
                    svg.style.fill = 'none';
                    svg.querySelectorAll('polygon, path, rect, circle, polyline, line').forEach(function(part) {
                        if (part.getAttribute('fill') === 'currentColor') part.removeAttribute('fill');
                        if (part.style && part.style.fill === 'currentColor') part.style.fill = '';
                    });
                }
                if (typeof window.updateHandles === 'function') window.updateHandles(compEl);
            });

            markDirty();
            if (targetEls.length > 0 && typeof window._getCompStyles === 'function') {
                notifyParent(Object.assign({
                    type: 'BYCHOI_COMP_RESIZED'
                }, window._getCompStyles(targetEls[0])));
            }
        },

        'BYCHOI_DELETE_SELECTED': function(d) {
            const s = document.querySelector('.bychoi-component.selected'); 
            if (s && s.getAttribute('data-locked') !== 'true') { 
                if (window.V4UndoManager) window.V4UndoManager.saveState();
                s.remove(); 
                markDirty(); 
                notifyParent({ type: 'BYCHOI_DESELECT' });
                if (window.V4DimmedLayer && typeof window.V4DimmedLayer.syncStateToParent === 'function') {
                    window.V4DimmedLayer.syncStateToParent();
                }
            }
        },

        'BYCHOI_TOGGLE_LOCK': function(d) {
            var targets = [];
            if (d && d.ids && Array.isArray(d.ids) && d.ids.length > 0) {
                d.ids.forEach(function(id) {
                    var el = document.getElementById(id);
                    if (el && el.classList.contains('bychoi-component') && !el.classList.contains('connector-line')) {
                        targets.push(el);
                    }
                });
            }
            if (targets.length === 0) {
                targets = Array.from(document.querySelectorAll('.bychoi-component.selected:not(.connector-line)'));
            }
            if (targets.length === 0) return;

            if (window.V4UndoManager) window.V4UndoManager.saveState();

            var nextLockState = (d && typeof d.locked === 'boolean')
                ? d.locked
                : !targets.every(function(el) { return el.getAttribute('data-locked') === 'true'; });

            targets.forEach(function(el) {
                if (nextLockState) {
                    el.setAttribute('data-locked', 'true');
                } else {
                    el.removeAttribute('data-locked');
                }
                if (typeof window.updateHandles === 'function') {
                    window.updateHandles(el);
                }
            });

            if (window.SelectionAdorner && typeof window.SelectionAdorner.update === 'function') {
                window.SelectionAdorner.update();
            }
            markDirty();

            notifyParent({
                type: 'BYCHOI_SHOW_TOAST',
                message: nextLockState ? '오브젝트 위치가 잠겼습니다.' : '오브젝트 잠금이 해제되었습니다.'
            });

            if (targets.length === 1 && typeof window._getCompStyles === 'function') {
                var isResp = !!(window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive());
                notifyParent(Object.assign({
                    type: 'BYCHOI_COMP_SELECTED',
                    shiftKey: false,
                    isResponsive: isResp
                }, window._getCompStyles(targets[0])));
            } else {
                notifyParent({
                    type: 'BYCHOI_LOCK_STATE_CHANGED',
                    locked: nextLockState,
                    ids: targets.map(function(el) { return el.id; })
                });
            }
        },

        'BYCHOI_DESELECT_ALL': handleDeselectAll,
        'BYCHOI_DESELECT': handleDeselectAll,

        'BYCHOI_SET_RESPONSIVE_GRID': function(d) {
            const isResponsiveTemplate = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.isResponsive === 'function')
                ? window.ResponsiveFrameUtils.isResponsive(document)
                : !!(document.querySelector('.pc-content-inner') || document.querySelector('.mobile-content-inner') || document.querySelector('.pc-browser-frame'));
            if (isResponsiveTemplate) {
                if (d.visible === false) {
                    document.body.classList.add('hide-frame-grid');
                } else {
                    document.body.classList.remove('hide-frame-grid');
                }
            }
        },

        'BYCHOI_BRING_FRONT': function(d) {
            if (typeof window.handleBringFront === 'function') {
                return window.handleBringFront(d);
            }
        },
        'BYCHOI_SEND_BACK': function(d) {
            if (typeof window.handleSendBack === 'function') {
                return window.handleSendBack(d);
            }
        },
        'BYCHOI_BRING_FORWARD': function(d) {
            if (typeof window.handleBringForward === 'function') {
                return window.handleBringForward(d);
            }
        },
        'BYCHOI_SEND_BACKWARD': function(d) {
            if (typeof window.handleSendBackward === 'function') {
                return window.handleSendBackward(d);
            }
        },

        'BYCHOI_REQUEST_SNAP_TARGETS': function(d) {
            if (window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.collectSnapTargets === 'function') {
                const res = window.ResponsiveSmartGuide.collectSnapTargets();
                notifyParent({ type: 'BYCHOI_SNAP_TARGETS_RESPONSE', targets: res.targets, rects: res.rects });
            } else {
                notifyParent({ type: 'BYCHOI_SNAP_TARGETS_RESPONSE', targets: [], rects: [] });
            }
        },

        'BYCHOI_SET_ALT_KEY_STATE': function(d) {
            if (window.ResponsiveSmartGuide) {
                window.ResponsiveSmartGuide.isAltDown = !!d.isAltDown;
                if (!d.isAltDown) {
                    if (typeof window.ResponsiveSmartGuide.clearHoverInspect === 'function') {
                        window.ResponsiveSmartGuide.clearHoverInspect();
                    }
                } else if (window.ResponsiveSmartGuide.lastMousePos) {
                    if (typeof window.ResponsiveSmartGuide.renderAltInspect === 'function') {
                        window.ResponsiveSmartGuide.renderAltInspect(window.ResponsiveSmartGuide.lastMousePos.x, window.ResponsiveSmartGuide.lastMousePos.y);
                    }
                }
            }
        },

        'BYCHOI_SET_CANVAS_BACKGROUND': function(d) {
            if (window.V4UndoManager && typeof window.V4UndoManager.saveState === 'function') {
                window.V4UndoManager.saveState();
            }

            var isResponsive = false;
            try {
                if (typeof window.isResponsiveScreen === 'function') {
                    isResponsive = window.isResponsiveScreen(document);
                } else if (window.parent && typeof window.parent.isResponsiveDocument === 'function') {
                    isResponsive = window.parent.isResponsiveDocument(document);
                } else if (document.querySelector) {
                    isResponsive = !!(document.querySelector('.pc-content-inner, .mobile-content-inner, .pc-browser-frame, .mobile-frame, .full-pc-page, .mobile-compare-page'));
                }
            } catch(e) {
                isResponsive = !!(document.querySelector && document.querySelector('.pc-content-inner, .mobile-content-inner, .pc-browser-frame, .mobile-frame'));
            }

            var canvas = document.getElementById('canvas') || document.querySelector('.canvas, .page, #canvas-page') || document.body;
            var frameTargets = isResponsive ? document.querySelectorAll('.pc-content-inner, .mobile-content-inner, .pc-content-area, .mobile-content, .pc-browser-frame, .mobile-frame') : [];
            var existingLayer = document.getElementById('canvas_bg_layer');

            if (d.action === 'set_color' && d.color) {
                if (isResponsive && frameTargets.length > 0) {
                    frameTargets.forEach(function(el) {
                        el.style.backgroundColor = d.color;
                        el.dataset.canvasBgColor = d.color;
                    });
                    var pageEl = document.querySelector('.page');
                    if (pageEl) {
                        pageEl.dataset.canvasBgColor = d.color;
                    }
                } else {
                    canvas.style.backgroundColor = d.color;
                    canvas.style.backgroundImage = 'none';
                    canvas.dataset.canvasBgColor = d.color;
                }

                var curBgImg = existingLayer ? existingLayer.querySelector('img') : null;
                var hasImg = !!(curBgImg && curBgImg.getAttribute('src'));
                notifyParent({
                    type: 'BYCHOI_CANVAS_BACKGROUND_UPDATED',
                    hasBg: hasImg,
                    url: hasImg ? curBgImg.getAttribute('src') : '',
                    opacity: hasImg ? (parseFloat(curBgImg.style.opacity) || 1.0) : 1.0,
                    bgColor: d.color
                });
                return;
            }

            if (d.action === 'remove') {
                if (existingLayer) existingLayer.remove();
                if (isResponsive && frameTargets.length > 0) {
                    frameTargets.forEach(function(el) {
                        el.style.backgroundColor = '';
                        if (el.dataset) delete el.dataset.canvasBgColor;
                        else el.removeAttribute('data-canvas-bg-color');
                    });
                    var pageEl = document.querySelector('.page');
                    if (pageEl) {
                        if (pageEl.dataset) delete pageEl.dataset.canvasBgColor;
                        else pageEl.removeAttribute('data-canvas-bg-color');
                    }
                } else {
                    canvas.style.backgroundColor = '';
                    canvas.style.backgroundImage = '';
                    if (canvas.dataset) delete canvas.dataset.canvasBgColor;
                    else canvas.removeAttribute('data-canvas-bg-color');
                }
                var curBgColor = isResponsive ? '#ffffff' : (canvas.dataset.canvasBgColor || canvas.style.backgroundColor || '#f8fafc');
                notifyParent({ type: 'BYCHOI_CANVAS_BACKGROUND_UPDATED', hasBg: false, url: '', opacity: 1.0, bgColor: curBgColor });
                return;
            }

            if (d.action === 'update_opacity') {
                if (existingLayer) {
                    var curImg = existingLayer.querySelector('img');
                    if (curImg) {
                        curImg.style.opacity = d.opacity;
                    }
                }
                return;
            }

            if (d.action === 'set' && d.imageUrl) {
                var opVal = (d.opacity !== undefined) ? d.opacity : 1.0;
                var bgContainer = canvas;
                if (isResponsive) {
                    var innerTarget = document.querySelector('.pc-content-inner') || document.querySelector('.mobile-content-inner');
                    if (innerTarget) bgContainer = innerTarget;
                }

                if (!existingLayer) {
                    var layer = document.createElement('div');
                    layer.id = 'canvas_bg_layer';
                    layer.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none !important; user-select: none; overflow: hidden;';
                    
                    var img = document.createElement('img');
                    img.id = 'canvas_bg_img';
                    img.alt = 'Canvas Background';
                    img.src = d.imageUrl;
                    img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; pointer-events: none !important; user-select: none; display: block; opacity: ' + opVal + ';';
                    layer.appendChild(img);

                    if (bgContainer.firstChild) {
                        bgContainer.insertBefore(layer, bgContainer.firstChild);
                    } else {
                        bgContainer.appendChild(layer);
                    }
                } else {
                    var img = existingLayer.querySelector('img');
                    if (!img) {
                        img = document.createElement('img');
                        img.id = 'canvas_bg_img';
                        existingLayer.appendChild(img);
                    }
                    img.src = d.imageUrl;
                    img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; pointer-events: none !important; user-select: none; display: block; opacity: ' + opVal + ';';
                }

                var curBgColor = canvas.dataset.canvasBgColor || canvas.style.backgroundColor || (isResponsive ? '#ffffff' : '#f8fafc');
                notifyParent({ type: 'BYCHOI_CANVAS_BACKGROUND_UPDATED', hasBg: true, url: d.imageUrl, opacity: opVal, bgColor: curBgColor });
            }
        },
        'BYCHOI_SYNC_SHELL_THEME': function(d) {
            var shellTheme = (d && d.theme === 'light') ? 'light' : 'dark';
            if (document.documentElement) {
                document.documentElement.setAttribute('data-shell-theme', shellTheme);
            }
        },
        'BYCHOI_SYNC_READONLY_STATE': function(d) {
            window.__v4_is_readonly__ = !!(d && d.isReadOnly);
            if (typeof window.syncIframePresentationModeAttr === 'function') {
                window.syncIframePresentationModeAttr();
            }
        }
    };

    // Register Iframe Core Handlers to Global Registry SSOT
    window.v4MessageHandlers = window.v4MessageHandlers || {};
    for (const msgType in v4IframeCoreHandlers) {
        if (!window.v4MessageHandlers[msgType]) {
            window.v4MessageHandlers[msgType] = v4IframeCoreHandlers[msgType];
        }
    }

    // Universal Iframe Message Dispatcher (Concise & Modular)
    window.addEventListener('message', e => {
        const d = e.data; if (!d || !d.type) return;
        const msgType = d.type.toUpperCase();
        const handler = window.v4MessageHandlers ? window.v4MessageHandlers[msgType] : null;
        if (typeof handler === 'function') {
            try {
                handler(d);
            } catch(err) {
                console.error("[MessageDispatcher] Error running handler for " + d.type + ":", err);
            }
        }
    });

    // updateConnectorPathLocal delegated to vctrl_object_connector.js

    window.initHandles = () => {
        document.querySelectorAll('.bychoi-component').forEach(c => {
            // Clean up legacy handles if present from disk HTML
            c.querySelectorAll(':scope > .bychoi-drag-handle, :scope > .bychoi-resizer').forEach(el => el.remove());

            if (!c.querySelector(':scope > .bychoi-delete-trigger')) {
                const d = document.createElement('div');
                d.className = 'bychoi-delete-trigger';
                d.innerHTML = '&times;';
                c.appendChild(d);
            }
            if (!c.classList.contains('bychoi-group') && !c.classList.contains('connector-line')) {
                ['top', 'bottom', 'left', 'right'].forEach(side => {
                    if (!c.querySelector(':scope > .bychoi-connector-port.port-' + side)) {
                        const port = document.createElement('div');
                        port.className = 'bychoi-connector-port port-' + side;
                        port.setAttribute('data-side', side);
                        port.addEventListener('mousedown', (e) => {
                            if (window.isIframeReadOnly && window.isIframeReadOnly()) return;
                            e.stopPropagation();
                            e.preventDefault();
                            if (window.V4PortConnectorEngine) {
                                window.V4PortConnectorEngine.startConnectorDragFromPort(c, side, e);
                            }
                        });
                        c.appendChild(port);
                    }
                });
            }
        });
        
        // Initialize existing grid height and rendering details on load
        document.querySelectorAll('.v4-grid-container').forEach(function(container) {
            var currentCols = [];
            try {
                currentCols = JSON.parse(container.getAttribute('data-columns') || '[]');
            } catch(e) {}
            var rawRowCount = container.getAttribute('data-row-count');
            var rowCount = (rawRowCount !== null && rawRowCount !== '') ? parseInt(rawRowCount, 10) : 5;
            if (isNaN(rowCount)) rowCount = 5;
            var showPagination = container.getAttribute('data-pagination') === 'true';
            var rowHeight = parseInt(container.getAttribute('data-row-height'), 10) || 50;
            if (window.renderGrid) {
                window.renderGrid(container, currentCols, rowCount, showPagination, rowHeight);
            }
        });
    };
    window.initHandles();

    // Fullscreen presentation proxy listeners to notify parent window
    window.addEventListener('mousemove', (e) => {
        try {
            if (window.parent && typeof window.parent.__bychoi_proxy_mousemove__ === 'function') {
                window.parent.__bychoi_proxy_mousemove__(e, window.frameElement);
            }
        } catch(err) {}
    });

    window.addEventListener('keydown', (e) => {
        try {
            if (e.key === 'Shift' && window.parent && typeof window.parent.__bychoi_proxy_keydown__ === 'function') {
                window.parent.__bychoi_proxy_keydown__(e);
            }
        } catch(err) {}
    });

    window.addEventListener('keyup', (e) => {
        try {
            if (e.key === 'Shift' && window.parent && typeof window.parent.__bychoi_proxy_keyup__ === 'function') {
                window.parent.__bychoi_proxy_keyup__(e);
            }
        } catch(err) {}
    });
})();
`;
