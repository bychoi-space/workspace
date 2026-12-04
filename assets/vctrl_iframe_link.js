/**
 * Workspace Editor - Iframe External Link Runtime Engine
 * Responsibility: Manages external URL links (data-link-url) on Shapes, Buttons, Images, Illustrations, Icons & Groups.
 * - Viewer / Presentation (Fullscreen) Mode: Single click opens external URL in a new tab (_blank).
 * - Edit Mode: Ctrl+Click (or Cmd+Click) opens external URL in a new tab without dragging jitter.
 * - Syncs link hotspots to Parent for Mobile/Tablet Read-Only tap support (100% Gateway 7 MessageHub compliant).
 *
 * [WARNING] Wrapped in an outer template literal (window.v4IframeLinkScript = '...').
 * Never use backticks or template interpolation inside this script body.
 */
window.v4IframeLinkScript = `
(function() {
    'use strict';

    function normalizeExternalLinkUrl(raw) {
        if (raw === null || raw === undefined) return '';
        var str = String(raw).trim();
        if (!str) return '';
        var lower = str.toLowerCase();
        if (lower.indexOf('javascript:') === 0 || lower.indexOf('vbscript:') === 0 || lower.indexOf('data:') === 0) {
            return '';
        }
        if (
            lower.indexOf('https://') === 0 ||
            lower.indexOf('http://') === 0 ||
            lower.indexOf('mailto:') === 0 ||
            lower.indexOf('tel:') === 0
        ) {
            return str;
        }
        if (str.indexOf('//') === 0) {
            return 'https:' + str;
        }
        if (str.indexOf('.') > 0 && str.indexOf(' ') === -1 && str.indexOf(':') === -1) {
            return 'https://' + str;
        }
        return str;
    }

    function sanitizeDraftLinkUrl(raw) {
        if (raw === null || raw === undefined) return '';
        var str = String(raw).trim();
        if (!str) return '';
        var lower = str.toLowerCase();
        if (lower.indexOf('javascript:') === 0 || lower.indexOf('vbscript:') === 0 || lower.indexOf('data:') === 0) {
            return '';
        }
        return str;
    }

    function isPresentationOrReadOnlyMode() {
        if (window.isIframeReadOnly && window.isIframeReadOnly()) return true;
        if (window.__v4_is_fullscreen_mode__ === true) return true;
        try {
            if (window.parent && typeof window.parent.isFullscreenModeActive === 'function' && window.parent.isFullscreenModeActive()) {
                return true;
            }
            if (window.parent && window.parent.document && window.parent.document.body && window.parent.document.body.classList.contains('fullscreen-mode')) {
                return true;
            }
        } catch (e) {}
        return false;
    }

    window.normalizeExternalLinkUrl = normalizeExternalLinkUrl;
    window.isIframePresentationOrReadOnly = isPresentationOrReadOnlyMode;

    function syncPresentationModeAttr() {
        var root = document.documentElement;
        if (!root) return;
        if (isPresentationOrReadOnlyMode()) {
            if (root.getAttribute('data-v4-present-mode') !== 'true') {
                root.setAttribute('data-v4-present-mode', 'true');
            }
        } else {
            if (root.hasAttribute('data-v4-present-mode')) {
                root.removeAttribute('data-v4-present-mode');
            }
        }
    }
    window.syncIframePresentationModeAttr = syncPresentationModeAttr;

    function setCtrlKeyAttr(isDown) {
        var root = document.documentElement;
        if (!root) return;
        if (isDown && !isPresentationOrReadOnlyMode()) {
            if (root.getAttribute('data-ctrl-down') !== 'true') {
                root.setAttribute('data-ctrl-down', 'true');
            }
        } else if (root.hasAttribute('data-ctrl-down')) {
            root.removeAttribute('data-ctrl-down');
        }
    }

    function findLinkedComponent(startNode) {
        if (!startNode || typeof startNode.closest !== 'function') return null;
        if (startNode.closest('.pin-marker, .bychoi-delete-trigger, .bychoi-connector-port')) return null;

        var curr = startNode.closest('.bychoi-component');
        while (curr && curr !== document.body) {
            if (window.V4DimmedLayer && typeof window.V4DimmedLayer.isComponentSelectable === 'function') {
                if (!isPresentationOrReadOnlyMode() && !window.V4DimmedLayer.isComponentSelectable(curr)) {
                    return null;
                }
            }
            var rawUrl = curr.getAttribute('data-link-url');
            if (rawUrl && normalizeExternalLinkUrl(rawUrl)) {
                return curr;
            }
            curr = curr.parentElement ? curr.parentElement.closest('.bychoi-component') : null;
        }
        return null;
    }
    window.findLinkedComponent = findLinkedComponent;

    function openExternalUrlInNewTab(rawUrl) {
        var finalUrl = normalizeExternalLinkUrl(rawUrl);
        if (!finalUrl) return false;
        var lower = finalUrl.toLowerCase();
        if (
            lower.indexOf('https://') !== 0 &&
            lower.indexOf('http://') !== 0 &&
            lower.indexOf('mailto:') !== 0 &&
            lower.indexOf('tel:') !== 0
        ) {
            return false;
        }
        try {
            var hostDoc = document;
            try {
                if (window.top && window.top.document && window.top.document.body) {
                    hostDoc = window.top.document;
                }
            } catch (crossErr) {
                hostDoc = document;
            }
            var a = hostDoc.createElement('a');
            a.href = finalUrl;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.style.display = 'none';
            (hostDoc.body || hostDoc.documentElement).appendChild(a);
            a.click();
            setTimeout(function() {
                if (a && a.parentNode) a.parentNode.removeChild(a);
            }, 120);
            return true;
        } catch (err) {
            try {
                window.open(finalUrl, '_blank', 'noopener,noreferrer');
                return true;
            } catch (err2) {}
        }
        return false;
    }
    window.openExternalUrlInNewTab = openExternalUrlInNewTab;

    var _hotspotRaf = null;
    function syncLinkHotspotsToParent() {
        if (_hotspotRaf) cancelAnimationFrame(_hotspotRaf);
        _hotspotRaf = requestAnimationFrame(function() {
            _hotspotRaf = null;
            var hotspots = [];
            var nodes = document.querySelectorAll('.bychoi-component[data-link-url]');
            for (var i = 0; i < nodes.length; i++) {
                var el = nodes[i];
                var url = normalizeExternalLinkUrl(el.getAttribute('data-link-url'));
                if (!url) continue;
                var cs = window.getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
                var dimmedParent = el.closest ? el.closest('.v4-dimmed-overlay-layer') : null;
                if (dimmedParent && dimmedParent.getAttribute('data-dimmed-enabled') !== 'true') continue;
                var r = el.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) continue;
                hotspots.push({
                    id: el.id || '',
                    url: url,
                    x: Math.round(r.left),
                    y: Math.round(r.top),
                    w: Math.round(r.width),
                    h: Math.round(r.height),
                    z: parseInt(cs.zIndex, 10) || 100
                });
            }
            var payload = {
                type: 'BYCHOI_SYNC_LINK_HOTSPOTS',
                hotspots: hotspots
            };
            if (window.EditorBus && typeof window.EditorBus.sendToParent === 'function') {
                window.EditorBus.sendToParent(payload);
            } else if (window.parent && window.parent !== window) {
                window.parent.postMessage(payload, '*');
            }
        });
    }
    window.syncLinkHotspotsToParent = syncLinkHotspotsToParent;

    // Track mousedown origin to distinguish crisp click vs drag
    var _linkDownState = { x: 0, y: 0, ctrl: false, active: false };

    document.addEventListener('mousedown', function(e) {
        syncPresentationModeAttr();
        if (e.button !== 0) {
            _linkDownState.active = false;
            return;
        }
        _linkDownState.x = e.clientX;
        _linkDownState.y = e.clientY;
        _linkDownState.ctrl = !!(e.ctrlKey || e.metaKey);
        _linkDownState.active = true;

        var isPresentOrRO = isPresentationOrReadOnlyMode();
        if (!isPresentOrRO && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
            var linkedComp = findLinkedComponent(e.target);
            if (linkedComp) {
                window.__v4_suppress_drag_for_ctrl_link__ = true;
                if (e.target && (e.target.isContentEditable || (e.target.closest && e.target.closest('[contenteditable="true"]')))) {
                    e.preventDefault();
                }
            }
        }
    }, true);

    document.addEventListener('mouseup', function() {
        if (window.__v4_suppress_drag_for_ctrl_link__) {
            setTimeout(function() {
                window.__v4_suppress_drag_for_ctrl_link__ = false;
            }, 0);
        }
    }, true);

    document.addEventListener('click', function(e) {
        syncPresentationModeAttr();
        var isPresentOrRO = isPresentationOrReadOnlyMode();

        // In Presentation Mode, Shift+Drag is reserved for Highlighter Pen
        if (isPresentOrRO && e.shiftKey) return;

        // Ignore pin markers & editor chrome triggers
        if (e.target && e.target.closest && e.target.closest('.pin-marker, .bychoi-delete-trigger, .bychoi-connector-port')) {
            return;
        }

        // Guard against mouse drag (> 6px movement)
        if (_linkDownState.active) {
            var dx = Math.abs(e.clientX - _linkDownState.x);
            var dy = Math.abs(e.clientY - _linkDownState.y);
            if (dx > 6 || dy > 6) {
                return;
            }
        }

        var linkedComp = findLinkedComponent(e.target);
        var isCtrlClick = !!(e.ctrlKey || e.metaKey || _linkDownState.ctrl);

        if (linkedComp) {
            var targetUrl = linkedComp.getAttribute('data-link-url') || '';
            if (isPresentOrRO || isCtrlClick) {
                e.preventDefault();
                e.stopPropagation();
                setCtrlKeyAttr(false);
                var opened = openExternalUrlInNewTab(targetUrl);
                if (opened && !isPresentOrRO) {
                    var toastPayload = {
                        type: 'BYCHOI_SHOW_TOAST',
                        message: '\uC678\uBD80 \uB9C1\uD06C\uB97C \uC0C8 \uD0ED\uC5D0\uC11C \uC5F4\uC5C8\uC2B5\uB2C8\uB2E4.',
                        toastType: 'info'
                    };
                    if (window.EditorBus && typeof window.EditorBus.sendToParent === 'function') {
                        window.EditorBus.sendToParent(toastPayload);
                    } else if (window.parent && window.parent !== window) {
                        window.parent.postMessage(toastPayload, '*');
                    }
                }
                return;
            }
        }

        // Fallback & Safety Guard for inline <a href="..."> inside editable cells
        var inlineAnchor = (e.target && e.target.closest) ? e.target.closest('a[href]') : null;
        if (inlineAnchor) {
            var anchorHref = inlineAnchor.getAttribute('href') || '';
            e.preventDefault();
            if (isPresentOrRO || isCtrlClick) {
                e.stopPropagation();
                setCtrlKeyAttr(false);
                openExternalUrlInNewTab(anchorHref);
            }
        }
    }, true);

    // Track Ctrl / Meta key state for pointer cursor feedback in Edit Mode
    window.addEventListener('keydown', function(e) {
        if (e.key === 'Control' || e.key === 'Meta') {
            setCtrlKeyAttr(true);
        }
    });
    window.addEventListener('keyup', function(e) {
        if (e.key === 'Control' || e.key === 'Meta' || (!e.ctrlKey && !e.metaKey)) {
            setCtrlKeyAttr(false);
        }
    });
    window.addEventListener('blur', function() {
        setCtrlKeyAttr(false);
        window.__v4_suppress_drag_for_ctrl_link__ = false;
    });

    // Sync hotspots when internal scroll containers move
    document.addEventListener('scroll', function() {
        syncLinkHotspotsToParent();
    }, true);

    // Register Iframe Message Handler for updating data-link-url (Single & Multi-Selection Batch SSOT)
    window.v4MessageHandlers = window.v4MessageHandlers || {};
    var _lastUndoTargetKey = '';

    window.v4MessageHandlers['BYCHOI_UPDATE_OBJECT_LINK'] = function(d) {
        if (!d) return;
        var targets = (typeof window._getTargetComponents === 'function') ? window._getTargetComponents(d) : [];
        if (targets.length === 0 && d.id) {
            var single = document.getElementById(d.id);
            if (single) targets = [single];
        }
        if (targets.length === 0) return;

        var targetKey = targets.map(function(el) { return el.id; }).join(',') + ':' + (d.commit ? '1' : '0');
        if (!d.skipUndo && window.V4UndoManager) {
            if (d.commit || _lastUndoTargetKey !== targetKey) {
                window.V4UndoManager.saveState();
                _lastUndoTargetKey = d.commit ? '' : targetKey;
            }
        }

        var nextUrl = d.commit ? normalizeExternalLinkUrl(d.url) : sanitizeDraftLinkUrl(d.url);

        targets.forEach(function(el) {
            if (!el || el.classList.contains('pin-marker') || el.classList.contains('connector-line')) return;
            if (nextUrl) {
                el.setAttribute('data-link-url', nextUrl);
            } else {
                el.removeAttribute('data-link-url');
            }
            if (typeof window.updateHandles === 'function') {
                window.updateHandles(el);
            }
        });

        if (window.SelectionAdorner && typeof window.SelectionAdorner.update === 'function') {
            window.SelectionAdorner.update();
        }
        if (typeof window.markDirty === 'function') {
            window.markDirty();
        } else if (window.EditorBus && typeof window.EditorBus.sendToParent === 'function') {
            window.EditorBus.sendToParent({ type: 'BYCHOI_DIRTY' });
        }

        syncLinkHotspotsToParent();

        if (d.commit && targets.length === 1 && typeof window._getCompStyles === 'function') {
            var isResp = !!(window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive());
            var selPayload = Object.assign({
                type: 'BYCHOI_COMP_SELECTED',
                shiftKey: false,
                isResponsive: isResp
            }, window._getCompStyles(targets[0]));
            if (window.EditorBus && typeof window.EditorBus.sendToParent === 'function') {
                window.EditorBus.sendToParent(selPayload);
            } else if (window.parent && window.parent !== window) {
                window.parent.postMessage(selPayload, '*');
            }
        }
    };

    // Initial sync on load
    syncPresentationModeAttr();
    setTimeout(syncLinkHotspotsToParent, 120);
})();
`;
