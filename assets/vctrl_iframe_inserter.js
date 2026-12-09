// --- Iframe Component Inserter Module ---
if (!window.v4IframeInserterScript) {
    window.v4IframeInserterScript = `
(function() {
    function handleInsertComponent(d) {
        const pcScrollArea = document.querySelector('.pc-content-area');
        const pcInner = document.querySelector('.pc-content-inner');
        const mobileScrollArea = document.querySelector('.mobile-content-area, .mobile-content');
        const mobileInner = document.querySelector('.mobile-content-inner');
        const isResponsiveTemplate = (window.ResponsiveFrameUtils && typeof window.ResponsiveFrameUtils.isResponsive === 'function')
            ? window.ResponsiveFrameUtils.isResponsive(document)
            : !!(pcInner || mobileInner);

        const isPinMarker = d.className && d.className.includes('pin-marker');
        const isImageComp = !!((d.dataset && d.dataset.aspectRatio) || (d.html && d.html.indexOf('v4-shape-image') !== -1));
        let compW = isPinMarker ? 28 : ((d.style && d.style.width) ? parseInt(d.style.width) || 200 : 200);
        let compH = isPinMarker ? 28 : ((d.style && d.style.height) ? parseInt(d.style.height) || 100 : 100);

        function clampImageToMobileHost(hostW) {
            if (isImageComp && hostW && hostW <= 420 && compW > (hostW - 24)) {
                const imgRatio = parseFloat(d.dataset && d.dataset.aspectRatio) || (compW / compH) || 1;
                compW = Math.max(40, hostW - 24);
                compH = Math.max(20, Math.round(compW / imgRatio));
                if (d.style) {
                    d.style.width = compW + 'px';
                    d.style.height = compH + 'px';
                }
            }
        }

        let host = document.querySelector('.canvas, .page, #canvas-page, #canvas') || document.body;
        let centerTop = Math.round((window.innerHeight - compH) / 2);
        let centerLeft = Math.round((window.innerWidth - compW) / 2);

        const fixedType = (d.html && d.html.indexOf('data-scroll-fixed="bottom"') !== -1) ? 'bottom' :
                          ((d.html && d.html.indexOf('data-scroll-fixed="top"') !== -1) ? 'top' : (d.scrollFixed || null));

        if (isResponsiveTemplate) {
            const currentlySelected = document.querySelector('.bychoi-component.selected');
            const mobileInnerCount = document.querySelectorAll('.mobile-content-inner').length;
            const allowCanvasMount = !pcInner && mobileInnerCount !== 1;
            const isCanvasTarget = allowCanvasMount && (
                (window.lastActiveFrame === 'canvas') ||
                (currentlySelected && !currentlySelected.closest('.frame-column, .pc-browser-frame, .mobile-browser-frame, .pc-content-inner, .mobile-content-inner'))
            );

            if (isCanvasTarget) {
                host = document.querySelector('.page, .canvas, #canvas-page, #canvas') || document.body;
                centerLeft = Math.max(15, Math.round((1600 - compW) / 2));
                centerTop = Math.max(15, Math.round((900 - compH) / 2));
                if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI('canvas');
            } else {
                // Multi-column responsive targeting: prioritize currently active column
                const targetCol = (currentlySelected ? currentlySelected.closest('.frame-column') : null) ||
                                  document.querySelector('.frame-column.active-column') ||
                                  document.querySelector('.mobile-column.active-column') ||
                                  document.querySelector('.pc-column.active-column');

                if (targetCol) {
                    const inner = targetCol.querySelector('.mobile-content-inner, .pc-content-inner');
                    const scrollContainer = targetCol.querySelector('.mobile-content-area, .mobile-content, .pc-content-area');
                    if (inner && scrollContainer) {
                        host = inner;
                        const sTop = scrollContainer.scrollTop || 0;
                        const vHeight = scrollContainer.clientHeight || 810;
                        const hostW = host.offsetWidth || (targetCol.classList.contains('mobile-column') ? 360 : 1160);
                        clampImageToMobileHost(hostW);
                        if (fixedType === 'top') {
                            centerLeft = 0;
                            centerTop = 0;
                        } else if (fixedType === 'bottom') {
                            centerLeft = 0;
                            centerTop = Math.max(0, sTop + vHeight - compH);
                        } else {
                            centerLeft = Math.max(15, Math.round((hostW - compW) / 2));
                            centerTop = Math.max(15, Math.round(sTop + (vHeight / 2) - (compH / 2)));
                        }
                        if (typeof window.detectFrameType === 'function') {
                            window.lastActiveFrame = window.detectFrameType(targetCol);
                        }
                        if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI(targetCol);
                    }
                } else {
                    let activeFrame = (!allowCanvasMount && window.lastActiveFrame === 'canvas') ? null : window.lastActiveFrame;
                    if (!mobileScrollArea && pcScrollArea) activeFrame = 'pc';
                    if (!pcScrollArea && mobileScrollArea) activeFrame = 'mobile';
                    if (!activeFrame) {
                        if (currentlySelected) {
                            if (currentlySelected.closest('.mobile-content-inner, .mobile-content-area, .mobile-content, .mobile-frame, .mobile-browser-frame')) {
                                activeFrame = 'mobile';
                            } else if (currentlySelected.closest('.pc-content-inner, .pc-content-area, .pc-frame, .pc-browser-frame')) {
                                activeFrame = 'pc';
                            }
                        }
                    }
                    if (!activeFrame) {
                        if (document.querySelector('.mobile-column.active-column')) activeFrame = 'mobile';
                        else if (document.querySelector('.pc-column.active-column')) activeFrame = 'pc';
                    }
                    if (!activeFrame) {
                        activeFrame = (pcScrollArea || pcInner) ? 'pc' : 'mobile';
                    }

                    if (activeFrame === 'mobile' && (mobileScrollArea || mobileInner)) {
                        host = mobileInner || mobileScrollArea;
                        const scrollContainer = mobileScrollArea || mobileInner;
                        const sTop = scrollContainer ? scrollContainer.scrollTop : 0;
                        const vHeight = scrollContainer ? (scrollContainer.clientHeight || 810) : 810;
                        const hostW = host ? (host.offsetWidth || 360) : 360;
                        clampImageToMobileHost(hostW);
                        if (fixedType === 'top') {
                            centerLeft = 0;
                            centerTop = 0;
                        } else if (fixedType === 'bottom') {
                            centerLeft = 0;
                            centerTop = Math.max(0, sTop + vHeight - compH);
                        } else {
                            centerLeft = Math.max(15, Math.round((hostW - compW) / 2));
                            centerTop = Math.max(15, Math.round(sTop + (vHeight / 2) - (compH / 2)));
                        }
                        window.lastActiveFrame = 'mobile';
                        if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI('mobile');
                    } else if (pcScrollArea || pcInner) {
                        host = pcInner || pcScrollArea;
                        const scrollContainer = pcScrollArea || pcInner;
                        const sTop = scrollContainer ? scrollContainer.scrollTop : 0;
                        const vHeight = scrollContainer ? (scrollContainer.clientHeight || 810) : 810;
                        const hostW = host ? (host.offsetWidth || 1160) : 1160;
                        if (fixedType === 'top') {
                            centerLeft = 0;
                            centerTop = 0;
                        } else if (fixedType === 'bottom') {
                            centerLeft = 0;
                            centerTop = Math.max(0, sTop + vHeight - compH);
                        } else {
                            centerLeft = Math.max(15, Math.round((hostW - compW) / 2));
                            centerTop = Math.max(15, Math.round(sTop + (vHeight / 2) - (compH / 2)));
                        }
                        window.lastActiveFrame = 'pc';
                        if (typeof window.updateActiveFrameUI === 'function') window.updateActiveFrameUI('pc');
                    }
                }
            }
        } else {
            try {
                const parentState = window.parent && window.parent.state;
                const parentDOM = window.parent && window.parent.DOM;
                if (parentState && parentState.transform && parentDOM && parentDOM.canvas) {
                    const t = parentState.transform;
                    const cw = parentDOM.canvas.clientWidth || 1600;
                    const ch = parentDOM.canvas.clientHeight || 900;
                    const s = t.scale || 1;
                    const viewCenterX = Math.round(((cw / 2) - t.x) / s);
                    const viewCenterY = Math.round(((ch / 2) - t.y) / s);
                    centerLeft = Math.round(viewCenterX - (compW / 2));
                    centerTop = Math.round(viewCenterY - (compH / 2));
                    const maxW = Math.max(1600, document.body.scrollWidth, document.documentElement.scrollWidth);
                    const maxH = Math.max(900, document.body.scrollHeight, document.documentElement.scrollHeight);
                    centerLeft = Math.max(15, Math.min(centerLeft, maxW - compW - 15));
                    centerTop = Math.max(15, Math.min(centerTop, maxH - compH - 15));
                }
            } catch(e) {}
        }
        
        if (!isPinMarker && window.V4DimmedLayer && typeof window.V4DimmedLayer.resolveActiveMountHost === 'function') {
            host = window.V4DimmedLayer.resolveActiveMountHost(host);
        }

        if (window.V4UndoManager) window.V4UndoManager.saveState();

        // Phase 3: Detect if insertion falls within an existing Fixed HUD element
        let isInsideFixedHUD = false;
        let matchedFixedMode = null;
        const actualLeft = (d.style && d.style.left !== undefined) ? (parseFloat(d.style.left) || 0) : centerLeft;
        const actualTop = (d.style && d.style.top !== undefined) ? (parseFloat(d.style.top) || 0) : centerTop;
        if (host) {
            const existingFixedEls = Array.from(host.children).filter(function(c) {
                return c.hasAttribute && c.hasAttribute('data-scroll-fixed');
            });
            for (let i = 0; i < existingFixedEls.length; i++) {
                const fEl = existingFixedEls[i];
                const fLeft = parseFloat(fEl.style.left) || 0;
                const fTop = parseFloat(fEl.style.top) || 0;
                const fWidth = fEl.offsetWidth || parseFloat(fEl.style.width) || 360;
                const fHeight = fEl.offsetHeight || parseFloat(fEl.style.height) || 60;

                if (actualLeft < (fLeft + fWidth) && (actualLeft + compW) > fLeft &&
                    actualTop < (fTop + fHeight) && (actualTop + compH) > fTop) {
                    isInsideFixedHUD = true;
                    matchedFixedMode = fEl.getAttribute('data-scroll-fixed') || 'top';
                    break;
                }
            }
        }

        const effectiveFixed = fixedType || (isInsideFixedHUD ? matchedFixedMode : null);
        const isTargetFixed = !!effectiveFixed;

        const v = document.createElement('div'); 
        v.id = d.id || ('v4-comp-' + Date.now()); 
        v.style.position = 'absolute'; 
        v.style.top = centerTop + 'px'; 
        v.style.left = centerLeft + 'px'; 
        const nextZ = (typeof window.getNextTopZIndex === 'function') 
            ? window.getNextTopZIndex(host, isTargetFixed) 
            : (isTargetFixed ? 100010 : 1010);
        v.style.zIndex = String(nextZ);

        if (isPinMarker) {
            const idx = parseInt(d.id.replace('v4-pin-', '')) || 0;
            v.className = 'bychoi-component pin-marker';
            v.setAttribute('data-index', String(idx));
            v.setAttribute('data-pin-num', String(idx + 1));
            v.style.width = '20px';
            v.style.height = '20px';
            v.style.zIndex = isInsideFixedHUD ? '200050' : '200000';
            if (isInsideFixedHUD && matchedFixedMode) {
                v.setAttribute('data-scroll-fixed', matchedFixedMode);
                v.style.willChange = 'transform';
            }
            v.innerHTML = '<div class="pin-number-badge" style="pointer-events:none; font-weight:500; font-size:12px; font-family:inherit; line-height:1; color:#ffffff;">' + (idx + 1) + '</div>' +
                          '<div class="bychoi-delete-trigger" style="right:-10px; top:-10px;">&times;</div>';
            if (typeof window.updateHandles === 'function') window.updateHandles(v);
        } else {
            v.className = 'bychoi-component' + (d.isGroup ? ' bychoi-group' : '') + (d.className ? ' ' + d.className : ''); 
            if (!d.preserveLegacyStyle) {
                v.setAttribute('data-v4-std', '2');
            }
            v.style.transform = 'none';
            if (d.style) {
                Object.assign(v.style, d.style);
                if (!d.style.zIndex || parseInt(d.style.zIndex, 10) <= 1000) {
                    v.style.zIndex = String(nextZ);
                }
            }
            v.innerHTML = d.html + '<div class="bychoi-delete-trigger">&times;</div>';
            if (d.dataset) {
                for (let k in d.dataset) {
                    v.setAttribute('data-' + k.replace(/([A-Z])/g, '-$1').toLowerCase(), d.dataset[k]);
                }
            }
            if (effectiveFixed) {
                v.setAttribute('data-scroll-fixed', effectiveFixed);
                v.style.zIndex = String(nextZ);
                v.style.willChange = 'transform';
            }
        }
        
        try {
            if (!isResponsiveTemplate && window.parent && window.parent.state && window.parent.state.transform) {
                const s = window.parent.state.transform.scale || 1;
                if (s < 1) {
                    const bw = parseInt(v.style.width) || 200;
                    const bh = parseInt(v.style.height) || 100;
                    if (s < 0.8 && !d.isGroup) {
                        const isImg = v.querySelector('.v4-shape-image') || v.getAttribute('data-aspect-ratio');
                        if (isImg) {
                            const natRatio = parseFloat(v.getAttribute('data-aspect-ratio')) || (bw / bh);
                            const newW = Math.round(bw / s);
                            v.style.width = newW + 'px';
                            v.style.height = Math.round(newW / natRatio) + 'px';
                        } else {
                            v.style.width = Math.round(bw / s) + 'px';
                            v.style.height = Math.round(bh / s) + 'px';
                        }
                    }
                }
            }
        } catch(scaleErr) {}
        
        const children = Array.from(v.children).filter(c => c.classList.contains('bychoi-component') || c.classList.contains('bychoi-group'));
        if (children.length === 1) {
            const inner = children[0];
            const l = parseInt(inner.style.left) || 0;
            const t = parseInt(inner.style.top) || 0;
            if (l !== 0 || t !== 0) {
                inner.style.left = '0px';
                inner.style.top = '0px';
                if (inner.style.width) v.style.width = inner.style.width;
                if (inner.style.height) v.style.height = inner.style.height;
            }
        }
        
        const trailingRef = Array.from(host.children).find(c => (c.classList && (c.classList.contains('v4-dimmed-overlay-layer') || c.classList.contains('v4-pin-layer') || c.classList.contains('v4-selection-adorner-layer') || c.classList.contains('v4-responsive-guide-layer'))) || (!c.classList.contains('bychoi-component') && (c.tagName === 'SCRIPT' || c.id === 'v4-inlined-script')));
        if (trailingRef && trailingRef.parentNode === host) {
            host.insertBefore(v, trailingRef);
        } else {
            host.appendChild(v);
        }
        document.querySelectorAll('.bychoi-component').forEach(c => c.classList.remove('selected'));
        v.classList.add('selected');
        window.activeEl = v;
        if (typeof window.updateHandles === 'function') {
            try { window.updateHandles(v); } catch(uhErr) {}
        }
        if (v.classList.contains('v4-text-shape') && typeof window.resizeToFitText === 'function') {
            window.resizeToFitText(v);
        }
        if (window.ResponsiveSmartGuide && typeof window.ResponsiveSmartGuide.isResponsive === 'function' && window.ResponsiveSmartGuide.isResponsive()) {
            window.ResponsiveSmartGuide.onSelect(v, 7000);
        }
        if (window.ScrollPinEngine && typeof window.ScrollPinEngine.scheduleUpdate === 'function') {
            window.ScrollPinEngine.scheduleUpdate();
        }
        const styles = window._getCompStyles(v);
        notifyParent({ 
            type: 'BYCHOI_COMP_SELECTED', 
            ...styles
        });
        if (window.V4DimmedLayer && typeof window.V4DimmedLayer.syncStateToParent === 'function') {
            window.V4DimmedLayer.syncStateToParent();
        }
        markDirty();
    }


    window.handleInsertComponent = handleInsertComponent;
})();
`;
}