/**
 * assets/vctrl_iframe_drag.js
 * Mouse drag and element resizing engine logic for bychoi workspace Studio (Iframe Side).
 */

window.v4DragResizeScript = `
(function() {
    let isDragging = false;
    let isResizing = false;
    let isPendingDrag = false;
    const DRAG_THRESHOLD = 4;
    let startX = 0, startY = 0, startW = 0, startH = 0, startTop = 0, startLeft = 0;
    let startRect = null;
    let groupChildrenStart = null;
    let attachedPinsStart = null;
    

    function _parseTransformY(el) {
        if (!el || !el.style || !el.style.transform) return 0;
        var tr = String(el.style.transform);
        var idx3d = tr.indexOf('translate3d(');
        if (idx3d !== -1) {
            var inner3d = tr.slice(idx3d + 12);
            var close3d = inner3d.indexOf(')');
            if (close3d !== -1) inner3d = inner3d.slice(0, close3d);
            var parts3d = inner3d.split(',');
            if (parts3d.length >= 2) return parseFloat(parts3d[1]) || 0;
        }
        var idxY = tr.indexOf('translateY(');
        if (idxY !== -1) {
            var innerY = tr.slice(idxY + 11);
            var closeY = innerY.indexOf(')');
            if (closeY !== -1) innerY = innerY.slice(0, closeY);
            return parseFloat(innerY) || 0;
        }
        var idx2d = tr.indexOf('translate(');
        if (idx2d !== -1) {
            var inner2d = tr.slice(idx2d + 10);
            var close2d = inner2d.indexOf(')');
            if (close2d !== -1) inner2d = inner2d.slice(0, close2d);
            var parts2d = inner2d.split(',');
            if (parts2d.length >= 2) return parseFloat(parts2d[1]) || 0;
        }
        return 0;
    }

    function _resolveFrameMountHost(innerEl) {
        if (!innerEl) return innerEl;
        if (window.V4DimmedLayer && typeof window.V4DimmedLayer.resolveActiveMountHost === 'function') {
            return window.V4DimmedLayer.resolveActiveMountHost(innerEl) || innerEl;
        }
        return innerEl;
    }

    function _appendBeforeTrailingLayers(hostEl, el) {
        if (!hostEl || !el) return;
        var trailingRef = Array.from(hostEl.children || []).find(function(c) {
            if (!c) return false;
            if (c.classList && (
                c.classList.contains('v4-dimmed-overlay-layer') ||
                c.classList.contains('v4-pin-layer') ||
                c.classList.contains('v4-selection-adorner-layer') ||
                c.classList.contains('v4-responsive-guide-layer')
            )) {
                return true;
            }
            return (!c.classList || !c.classList.contains('bychoi-component')) && (c.tagName === 'SCRIPT' || c.id === 'v4-inlined-script');
        });
        if (trailingRef && trailingRef.parentNode === hostEl) {
            hostEl.insertBefore(el, trailingRef);
        } else {
            hostEl.appendChild(el);
        }
    }

    function _promoteToMountHostTopZ(hostEl, el) {
        if (!hostEl || !el) return;
        var isTargetFixed = !!(el.hasAttribute && el.hasAttribute('data-scroll-fixed') && el.getAttribute('data-scroll-fixed') !== 'none');
        var nextZ = (typeof window.getNextTopZIndex === 'function')
            ? window.getNextTopZIndex(hostEl, isTargetFixed)
            : (isTargetFixed ? 100010 : 1010);
        el.style.zIndex = String(nextZ);
    }

    function _handleResponsiveCrossFrameDrop(activeEl, isResp) {
        if (!activeEl || activeEl.classList.contains('pin-marker') || activeEl.classList.contains('text-marker')) return;
        var pcFrame = document.querySelector('.pc-browser-frame, .pc-frame');
        var mobileFrame = document.querySelector('.mobile-frame, .mobile-browser-frame');
        var pcInner = document.querySelector('.pc-content-inner');
        var mobileInner = document.querySelector('.mobile-content-inner');

        var isInsideGroup = !!(activeEl.parentElement && activeEl.parentElement.closest('.bychoi-group'));
        var isPcMobilePair = !!(pcFrame && mobileFrame && pcInner && mobileInner);
        var isSinglePcOnly = !!(pcFrame && pcInner && !mobileFrame && !mobileInner);

        if (isResp && (isPcMobilePair || isSinglePcOnly) && !isInsideGroup) {
            var compRect = activeEl.getBoundingClientRect();
            var compCenterX = compRect.left + compRect.width / 2;
            var mobileRect = mobileFrame ? mobileFrame.getBoundingClientRect() : null;
            var compW = activeEl.offsetWidth || 100;

            var isCurrentlyInMobile = mobileInner ? mobileInner.contains(activeEl) : false;
            var isCurrentlyInPc = pcInner.contains(activeEl);
            var isDroppedOnMobile = !!(isPcMobilePair && mobileRect && compCenterX >= mobileRect.left);
            var didReparent = false;

            if (isDroppedOnMobile && mobileInner) {
                var mobileMaxW = Math.max(0, (mobileInner.offsetWidth || 360) - compW);
                if (!isCurrentlyInMobile) {
                    var targetMobileHost = _resolveFrameMountHost(mobileInner);
                    var mobileInnerRect = mobileInner.getBoundingClientRect();
                    var relTop = compRect.top - mobileInnerRect.top;
                    var relLeft = compRect.left - mobileInnerRect.left;
                    var clampedLeft = Math.max(0, Math.min(mobileMaxW, relLeft));
                    var clampedTop = Math.max(0, relTop);

                    activeEl.style.top = clampedTop + 'px';
                    activeEl.style.left = clampedLeft + 'px';
                    _promoteToMountHostTopZ(targetMobileHost, activeEl);
                    _appendBeforeTrailingLayers(targetMobileHost, activeEl);
                    didReparent = true;
                } else {
                    var curL = parseFloat(activeEl.style.left) || 0;
                    var curT = parseFloat(activeEl.style.top) || 0;
                    activeEl.style.left = Math.max(0, Math.min(mobileMaxW, curL)) + 'px';
                    activeEl.style.top = Math.max(0, curT) + 'px';
                }
                window.lastActiveFrame = 'mobile';
                if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI('mobile');
            } else {
                var pcFrameWidth = pcInner.offsetWidth || 1160;
                var pcMaxW = Math.max(0, pcFrameWidth - compW);
                if (!isCurrentlyInPc) {
                    var targetPcHost = _resolveFrameMountHost(pcInner);
                    var pcInnerRect = pcInner.getBoundingClientRect();
                    var relTop = compRect.top - pcInnerRect.top;
                    var relLeft = compRect.left - pcInnerRect.left;
                    var clampedLeft = Math.max(0, Math.min(pcMaxW, relLeft));
                    var clampedTop = Math.max(0, relTop);

                    activeEl.style.top = clampedTop + 'px';
                    activeEl.style.left = clampedLeft + 'px';
                    _promoteToMountHostTopZ(targetPcHost, activeEl);
                    _appendBeforeTrailingLayers(targetPcHost, activeEl);
                    didReparent = true;
                } else {
                    var curL = parseFloat(activeEl.style.left) || 0;
                    var curT = parseFloat(activeEl.style.top) || 0;
                    activeEl.style.left = Math.max(0, Math.min(pcMaxW, curL)) + 'px';
                    activeEl.style.top = Math.max(0, curT) + 'px';
                }
                window.lastActiveFrame = 'pc';
                if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI('pc');
            }

            if (didReparent && window.V4DimmedLayer && typeof window.V4DimmedLayer.syncStateToParent === 'function') {
                window.V4DimmedLayer.syncStateToParent();
            }

            if (activeEl && activeEl.getAttribute) {
                var curFixed = activeEl.getAttribute('data-scroll-fixed');
                if (curFixed === 'custom' || curFixed === 'floating') {
                    var newTop = parseFloat(activeEl.style.top) || 0;
                    activeEl.setAttribute('data-scroll-target-y', String(Math.round(newTop)));
                }
            }
        }
    }

    function _handlePinMarkerDropAnchoring(pin) {
        if (!pin || (!pin.classList.contains('text-marker') && !pin.classList.contains('pin-marker'))) return;
        var parent = pin.parentElement;
        var pinContainer = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.getContainer === 'function')
            ? window.ResponsiveFrameUtils.getContainer(pin)
            : (pin.closest ? pin.closest('.pc-content-inner, .mobile-content-inner, .pc-content-area, .mobile-content-area, .mobile-content, .pc-content') : null);
        var scrollArea = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.getScrollArea === 'function')
            ? window.ResponsiveFrameUtils.getScrollArea(pin)
            : (pin.closest ? pin.closest('.mobile-content-area, .mobile-content, .pc-content-area, .pc-content') : null);

        var pinFrame = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.getFrameType === 'function')
            ? window.ResponsiveFrameUtils.getFrameType(pin)
            : (pin.getAttribute('data-frame') || '');

        var allPinnedHosts = Array.from(document.querySelectorAll('[data-scroll-fixed]:not([data-scroll-fixed="none"])')).filter(function(el) {
            if (!el || el === pin || el === parent) return false;
            if (el.classList.contains('pin-marker') || el.classList.contains('text-marker')) return false;
            if (el.parentElement && el.parentElement.closest && el.parentElement.closest('.bychoi-group')) return false;
            return true;
        });

        var pinnedHosts = allPinnedHosts.filter(function(host) {
            if (pinContainer && !pinContainer.contains(host)) return false;
            if (pinFrame) {
                var hostFrame = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.getFrameType === 'function')
                    ? window.ResponsiveFrameUtils.getFrameType(host)
                    : (host.getAttribute('data-frame') || '');
                if (hostFrame && hostFrame !== pinFrame) return false;
            }
            if (scrollArea && host.closest) {
                var hostScrollArea = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.getScrollArea === 'function')
                    ? window.ResponsiveFrameUtils.getScrollArea(host)
                    : host.closest('.mobile-content-area, .mobile-content, .pc-content-area, .pc-content');
                if (hostScrollArea && hostScrollArea !== scrollArea) return false;
            }
            return true;
        });

        var pinRect = pin.getBoundingClientRect();
        var pCenterX = pinRect.left + pinRect.width / 2;
        var pCenterY = pinRect.top + pinRect.height / 2;

        var coordOriginEl = parent || pinContainer || scrollArea || document.body;
        var originRect = coordOriginEl ? coordOriginEl.getBoundingClientRect() : { top: 0, left: 0 };
        var visualDropTop = pinRect.top - originRect.top;
        var visualDropLeft = pinRect.left - originRect.left;

        var matchedHost = null;
        for (var i = 0; i < pinnedHosts.length; i++) {
            var hRect = pinnedHosts[i].getBoundingClientRect();
            if (pCenterX >= hRect.left && pCenterX <= hRect.right &&
                pCenterY >= hRect.top && pCenterY <= hRect.bottom) {
                matchedHost = pinnedHosts[i];
                break;
            }
        }

        if (matchedHost) {
            var hostMode = matchedHost.getAttribute('data-scroll-fixed');
            pin.setAttribute('data-scroll-fixed', hostMode);
            if (matchedHost.id) pin.setAttribute('data-fixed-host', matchedHost.id);
            pin.style.setProperty('z-index', '200050', 'important');
            pin.style.willChange = 'transform';

            var hostDy = _parseTransformY(matchedHost);
            pin.style.top = Math.max(0, Math.round(visualDropTop - hostDy)) + 'px';
            pin.style.left = Math.max(0, Math.round(visualDropLeft)) + 'px';

            if (matchedHost.style.transform) {
                pin.style.setProperty('transform', matchedHost.style.transform, 'important');
            } else {
                pin.style.removeProperty('transform');
            }

            if (parent) {
                var trailingRef = Array.from(parent.children).find(function(c) {
                    return !c.classList.contains('bychoi-component') && (c.tagName === 'SCRIPT' || c.id === 'v4-inlined-script');
                });
                if (trailingRef && trailingRef.parentNode === parent) {
                    parent.insertBefore(pin, trailingRef);
                } else {
                    parent.appendChild(pin);
                }
            }
        } else if (pin.hasAttribute('data-scroll-fixed')) {
            var curFixedMode = pin.getAttribute('data-scroll-fixed');
            var isIndependentViewport = (curFixedMode === 'viewport' && !pin.hasAttribute('data-fixed-host'));

            if (isIndependentViewport) {
                pin.style.setProperty('z-index', '200050', 'important');
                pin.style.willChange = 'transform';
            } else {
                pin.removeAttribute('data-scroll-fixed');
                pin.removeAttribute('data-fixed-host');
                pin.style.removeProperty('transform');
                pin.style.removeProperty('will-change');
                pin.style.setProperty('z-index', '200000', 'important');
                pin.style.top = Math.max(0, Math.round(visualDropTop)) + 'px';
                pin.style.left = Math.max(0, Math.round(visualDropLeft)) + 'px';
            }
        }
    }

    function _dispatchPinPositionUpdates(activeEl) {
        if (!activeEl) return;
        if (activeEl.classList.contains('text-marker') || activeEl.classList.contains('pin-marker')) {
            var frameType = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.getFrameType === 'function')
                ? window.ResponsiveFrameUtils.getFrameType(activeEl)
                : (activeEl.getAttribute('data-frame') || (activeEl.closest && activeEl.closest('.pc-content-inner, .pc-content-area') ? 'pc' : (activeEl.closest && activeEl.closest('.mobile-content-inner, .mobile-content-area') ? 'mobile' : '')));
            var idx = parseInt(activeEl.getAttribute('data-index'));
            if (isNaN(idx)) {
                idx = parseInt(activeEl.id.replace('v4-pin-pc-', '').replace('v4-pin-mobile-', '').replace('v4-pin-left-', '').replace('v4-pin-right-', '').replace('v4-pin-canvas-', '').replace('v4-pin-', ''));
            }
            var fixedHostAttr = activeEl.getAttribute('data-fixed-host') || null;
            var scrollFixedAttr = activeEl.getAttribute('data-scroll-fixed') || 'none';
            notifyParent({
                type: 'BYCHOI_UPDATE_PIN_POS',
                index: idx,
                frame: frameType,
                x: parseFloat(activeEl.style.left) || 0,
                y: parseFloat(activeEl.style.top) || 0,
                standardized: true,
                fixedHost: fixedHostAttr,
                scrollFixed: scrollFixedAttr
            });
        }
        if (activeEl.classList.contains('bychoi-group')) {
            var hostRect = document.body.getBoundingClientRect();
            activeEl.querySelectorAll('.text-marker, .pin-marker').forEach(function(child) {
                var childIdx = parseInt(child.id.replace('v4-pin-', ''));
                if (!isNaN(childIdx)) {
                    var childRect = child.getBoundingClientRect();
                    var absX = childRect.left - hostRect.left;
                    var absY = childRect.top - hostRect.top;
                    var childFixedHost = child.getAttribute('data-fixed-host') || null;
                    var childScrollFixed = child.getAttribute('data-scroll-fixed') || 'none';
                    notifyParent({
                        type: 'BYCHOI_UPDATE_PIN_POS',
                        index: childIdx,
                        x: absX,
                        y: absY,
                        standardized: true,
                        fixedHost: childFixedHost,
                        scrollFixed: childScrollFixed
                    });
                }
            });
        }
    }


    window.V4DragResizeEngine = {
        get isDragging() { return isDragging; },
        set isDragging(v) { isDragging = v; },
        get isResizing() { return isResizing; },
        set isResizing(v) { isResizing = v; },
        get isPendingDrag() { return isPendingDrag; },
        set isPendingDrag(v) { isPendingDrag = v; },
        
        handleMouseDown: function(e, h, r, d, c) {
            if (!c) return;
            if (c.getAttribute('data-locked') === 'true') {
                isPendingDrag = false;
                isDragging = false;
                return;
            }
            isPendingDrag = true;
            isDragging = false;
            window.activeEl = c;
            startX = e.clientX;
            startY = e.clientY;
            
            let l = parseFloat(window.activeEl.style.left);
            if (isNaN(l)) l = window.activeEl.offsetLeft || 0;
            let t = parseFloat(window.activeEl.style.top);
            if (isNaN(t)) t = window.activeEl.offsetTop || 0;
            startLeft = l;
            startTop = t;
            startRect = window.activeEl.getBoundingClientRect();

            if (window.activeEl && window.activeEl.id) {
                var hostId = window.activeEl.id;
                var attachedPins = Array.from(document.querySelectorAll('.pin-marker[data-fixed-host="' + hostId + '"], .text-marker[data-fixed-host="' + hostId + '"]'));
                if (attachedPins.length > 0) {
                    attachedPinsStart = attachedPins.map(function(pinEl) {
                        return {
                            el: pinEl,
                            startLeft: parseFloat(pinEl.style.left) || pinEl.offsetLeft || 0,
                            startTop: parseFloat(pinEl.style.top) || pinEl.offsetTop || 0
                        };
                    });
                } else {
                    attachedPinsStart = null;
                }
            } else {
                attachedPinsStart = null;
            }

            if (h || e.target.tagName === 'IMG' || e.target.closest('img') || e.target.closest('.v4-editable-cell') || e.target.tagName === 'BUTTON' || e.target.closest('button')) {
                e.preventDefault();
            }
        },
        
        handleMouseMove: function(e) {
            if (isPendingDrag && window.activeEl) {
                const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
                if (dist >= DRAG_THRESHOLD) {
                    isPendingDrag = false;
                    isDragging = true;
                    if (window.TableSelection) {
                        window.TableSelection.isDragging = false;
                    }
                    if (window.getSelection) {
                        try { window.getSelection().removeAllRanges(); } catch(selErr) {}
                    }
                    if (window.V4UndoManager) window.V4UndoManager.saveState();
                    const isResp = window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive();
                    if (!isResp) {
                        notifyParent({ type: 'BYCHOI_SNAP_START' });
                    }
                    document.querySelectorAll('.bychoi-component.selected').forEach(s => s.classList.add('dragging-now'));

                    if (window.activeEl) {
                        if (isResp) {
                            const ctx = window.ResponsiveSmartGuide.getContainerContext(window.activeEl);
                            if (ctx) window.ResponsiveSmartGuide.findSnapTargets(ctx, window.activeEl);
                        }
                    }
                }
            }

            if (isDragging && window.activeEl) {
                let dx = e.clientX - startX;
                let dy = e.clientY - startY;

                if (e.shiftKey) {
                    if (Math.abs(dx) >= Math.abs(dy)) dy = 0;
                    else dx = 0;
                }

                // Note: e.clientX/Y inside the iframe are already unscaled by the browser's coordinate mapping.
                const logicalX = startLeft + dx;
                const logicalY = startTop + dy;

                window.activeEl.style.left = logicalX + 'px';
                window.activeEl.style.top = logicalY + 'px';

                const isResp = window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive();
                if (isResp) {
                    const ctx = window.ResponsiveSmartGuide.getContainerContext(window.activeEl);
                    if (ctx) {
                        const w = window.activeEl.offsetWidth || 100;
                        const h = window.activeEl.offsetHeight || 40;

                        const snap = window.ResponsiveSmartGuide.calculateSnap(logicalX, logicalY, w, h, false, window.activeEl.id);
                        window.ResponsiveSmartGuide.drawGuides(ctx, snap);

                        if (snap.snapXData) {
                            window.activeEl.style.left = snap.x + 'px';
                        }
                        if (snap.snapYData) {
                            window.activeEl.style.top = snap.y + 'px';
                        }
                    }
                    notifyParent({
                        type: 'BYCHOI_POS_CHANGED',
                        id: window.activeEl.id,
                        x: parseFloat(window.activeEl.style.left) || 0,
                        y: parseFloat(window.activeEl.style.top) || 0
                    });
                } else {
                    notifyParent({ type: 'BYCHOI_SNAP_REQUEST', x: logicalX, y: logicalY, w: window.activeEl.offsetWidth, h: window.activeEl.offsetHeight, activeId: window.activeEl.id });
                }

                // Update attached pins if any (Co-drag Anchor)
                if (attachedPinsStart && attachedPinsStart.length > 0) {
                    var actualDx = (parseFloat(window.activeEl.style.left) || logicalX) - startLeft;
                    var actualDy = (parseFloat(window.activeEl.style.top) || logicalY) - startTop;
                    attachedPinsStart.forEach(function(item) {
                        item.el.style.left = Math.round(item.startLeft + actualDx) + 'px';
                        item.el.style.top = Math.round(item.startTop + actualDy) + 'px';
                    });
                }

                if (typeof window.updateHandles === 'function') {
                    window.updateHandles(window.activeEl);
                } else if (window.SelectionAdorner && typeof window.SelectionAdorner.update === 'function') {
                    window.SelectionAdorner.update();
                }

                markDirty();
            }

            else if (isResizing && window.activeEl) {
                const shapeLine = window.activeEl.querySelector('.v4-shape-line');
                const shapeImage = window.activeEl.querySelector('.v4-shape-image');
                const isImage = !!shapeImage || window.activeEl.classList.contains('v4-shape-image') || !!window.activeEl.getAttribute('data-aspect-ratio');
                
                let nw = Math.max(10, startW + (e.clientX - startX));
                let nh = Math.max(10, startH + (e.clientY - startY));
                
                if (shapeLine) {
                    const isVert = shapeLine.getAttribute('data-line-dir') === 'vertical';
                    const th = parseFloat(shapeLine.getAttribute('data-line-width')) || 1;
                    if (isVert) {
                        nw = Math.max(th, 2);
                    } else {
                        nh = Math.max(th, 2);
                    }
                } else if (isImage || e.shiftKey) {
                    let ratio = null;
                    const attrRatio = window.activeEl.getAttribute('data-aspect-ratio') || (shapeImage && shapeImage.getAttribute('data-aspect-ratio'));
                    if (attrRatio && !isNaN(parseFloat(attrRatio))) {
                        ratio = parseFloat(attrRatio);
                    } else if (startW > 0 && startH > 0) {
                        ratio = startW / startH;
                    }
                    
                    if (ratio && ratio > 0) {
                        const deltaW = Math.abs(nw - startW);
                        const deltaH = Math.abs(nh - startH);
                        if (deltaW >= deltaH) {
                            nh = Math.max(10, Math.round(nw / ratio));
                        } else {
                            nw = Math.max(10, Math.round(nh * ratio));
                        }
                    }
                }
                
                const scaleX = nw / startW;
                const scaleY = nh / startH;
                
                window.activeEl.style.width = nw + 'px';
                window.activeEl.style.height = nh + 'px';
                
                if (groupChildrenStart) {
                    groupChildrenStart.forEach(child => {
                        const newL = child.left * scaleX;
                        const newT = child.top * scaleY;
                        const newW = child.width * scaleX;
                        const newH = child.height * scaleY;
                        
                        child.el.style.left = newL + 'px';
                        child.el.style.top = newT + 'px';
                        child.el.style.width = newW + 'px';
                        child.el.style.height = newH + 'px';
                        child.el.setAttribute('data-resized', 'true');
                        
                        // Rescale inner elements inside grouped atoms
                        const innerBox = child.el.querySelector('.v4-checkbox, .v4-radio');
                        if (innerBox) {
                            const choiceContainer = child.el.querySelector('.v4-checkbox-container, .v4-radio-container');
                            const isTextEnabled = choiceContainer?.getAttribute('data-text-enabled') !== 'false';
                            const choiceItemCount = parseInt(choiceContainer?.getAttribute('data-item-count'), 10) || (choiceContainer ? choiceContainer.querySelectorAll(':scope > .v4-choice-item').length : 0) || 1;
                            if (!isTextEnabled && choiceItemCount <= 1) {
                                innerBox.style.width = newW + 'px';
                                innerBox.style.height = newH + 'px';
                            }
                        }
                        const selectbox = child.el.querySelector('.v4-selectbox-container');
                        if (selectbox) {
                            selectbox.style.width = '100%';
                            selectbox.style.height = '100%';
                            const sbHeader = selectbox.querySelector('.v4-selectbox-header');
                            const sbOptions = selectbox.querySelector('.v4-selectbox-options');
                            const isDropActive = selectbox.getAttribute('data-dropdown-active') === 'true';
                            if (sbHeader) {
                                sbHeader.style.width = '100%';
                                sbHeader.style.height = isDropActive ? '30px' : '100%';
                            }
                            if (sbOptions) sbOptions.style.width = '100%';
                        }
                        const inputWrap = child.el.querySelector('.v4-textbox-container, .v4-textarea-container');
                        if (inputWrap) {
                            inputWrap.style.width = '100%';
                            inputWrap.style.height = '100%';
                        }
                        const btn = child.el.querySelector('.v4-custom-btn, .v4-btn-container');
                        if (btn) {
                            btn.style.width = '100%';
                            btn.style.height = '100%';
                        }
                        const webeditor = child.el.querySelector('.v4-webeditor-container');
                        if (webeditor) {
                            webeditor.style.width = '100%';
                            webeditor.style.height = '100%';
                        }
                        
                        window.updateHandles(child.el);
                    });
                }
                
                window.updateHandles(window.activeEl);
                markDirty();
                notifyParent({ type: 'BYCHOI_COMP_RESIZED', id: (window.activeEl && window.activeEl.id) || null, w: nw, h: nh });
            }
        },
        
        handleMouseUp: function() {
            if (isDragging && window.activeEl) {
                var isResp = window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive();
                if (isResp) {
                    window.ResponsiveSmartGuide.onSelect(window.activeEl, 7000);
                } else {
                    var compW = window.activeEl.offsetWidth || 100;
                    var compH = window.activeEl.offsetHeight || 40;
                    var compL = parseFloat(window.activeEl.style.left) || 0;
                    var compT = parseFloat(window.activeEl.style.top) || 0;
                    notifyParent({
                        type: 'BYCHOI_SNAP_END',
                        id: window.activeEl.id,
                        x: compL,
                        y: compT,
                        w: compW,
                        h: compH
                    });
                }

                _handleResponsiveCrossFrameDrop(window.activeEl, isResp);
                _handlePinMarkerDropAnchoring(window.activeEl);
                _dispatchPinPositionUpdates(window.activeEl);
                notifyParent({
                    type: 'BYCHOI_POS_CHANGED',
                    id: window.activeEl.id,
                    x: parseFloat(window.activeEl.style.left) || 0,
                    y: parseFloat(window.activeEl.style.top) || 0
                });

                if (typeof window.updateHandles === 'function') {
                    window.updateHandles(window.activeEl);
                } else if (window.SelectionAdorner && typeof window.SelectionAdorner.update === 'function') {
                    window.SelectionAdorner.update();
                }

                if (attachedPinsStart && attachedPinsStart.length > 0) {
                    attachedPinsStart.forEach(function(item) {
                        _dispatchPinPositionUpdates(item.el);
                    });
                    attachedPinsStart = null;
                }
            }
            if (isResizing && window.activeEl) {
                window.activeEl.setAttribute('data-resized', 'true');
                if (typeof window.enforceDesignSystem === 'function') window.enforceDesignSystem();
            }
            document.querySelectorAll('.bychoi-component').forEach(function(s) { s.classList.remove('dragging-now'); });
            isPendingDrag = false;
            isDragging = false;
            isResizing = false;
            if (window.ScrollPinEngine && typeof window.ScrollPinEngine.scheduleUpdate === 'function') {
                window.ScrollPinEngine.scheduleUpdate();
            }
            if (!document.querySelector('.bychoi-component.selected')) {
                window.activeEl = null;
            }
            groupChildrenStart = null;
            attachedPinsStart = null;
        },
        
        startResize: function(e, r) {
            if (r && r.parentElement && r.parentElement.getAttribute('data-locked') === 'true') {
                isResizing = false;
                return;
            }
            if (window.V4UndoManager) window.V4UndoManager.saveState();
            isResizing = true;
            window.activeEl = r.parentElement;
            startX = e.clientX;
            startY = e.clientY;
            startW = window.activeEl.offsetWidth;
            startH = window.activeEl.offsetHeight;
            
            if (window.activeEl.classList.contains('bychoi-group')) {
                groupChildrenStart = Array.from(window.activeEl.querySelectorAll('.bychoi-component'))
                    .map(child => ({
                        el: child,
                        left: parseFloat(child.style.left) || 0,
                        top: parseFloat(child.style.top) || 0,
                        width: parseFloat(child.style.width) || child.offsetWidth || 0,
                        height: parseFloat(child.style.height) || child.offsetHeight || 0
                    }));
            } else {
                groupChildrenStart = null;
            }
            e.preventDefault();
        }
    };
})();
`;
