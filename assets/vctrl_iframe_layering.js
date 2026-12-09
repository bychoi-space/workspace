// --- Iframe Layering & Z-Index Module ---
if (!window.v4IframeLayeringScript) {
    window.v4IframeLayeringScript = `
(function() {
    var V4_Z_TIERS = {
        BASE_MIN: 0,
        BASE_MAX: 999,
        CONTENT_MIN: 1000,
        CONTENT_MAX: 69999,
        ACTIVE_MIN: 70000,
        ACTIVE_MAX: 79999,
        POPUP_MIN: 80000,
        POPUP_MAX: 99999,
        FIXED_HUD_MIN: 100000,
        FIXED_HUD_MAX: 179999,
        FIXED_PIN_MIN: 180000,
        DIMMED_OVERLAY: 185000,
        FIXED_PIN_MAX: 199999,
        PIN_MIN: 200000,
        PIN_MAX: 249999,
        PIN_LAYER: 250000,
        GIZMO_MIN: 300000,
        GIZMO_MAX: 499999,
        MODAL_MIN: 500000,
        MODAL_MAX: 999999
    };
    window.V4_Z_TIERS = V4_Z_TIERS;

    function isTrailingLayerNode(c) {
        if (!c) return false;
        if (c.classList && (c.classList.contains('v4-dimmed-overlay-layer') || c.classList.contains('v4-pin-layer') || c.classList.contains('v4-selection-adorner-layer') || c.classList.contains('v4-responsive-guide-layer'))) {
            return true;
        }
        return (!c.classList || !c.classList.contains('bychoi-component')) && (c.tagName === 'SCRIPT' || c.id === 'v4-inlined-script');
    }

    function insertBeforeTrailingRef(hostEl, el) {
        if (!hostEl || !el) return;
        var trailingRef = Array.from(hostEl.children || []).find(isTrailingLayerNode);
        if (trailingRef && trailingRef.parentNode === hostEl) {
            hostEl.insertBefore(el, trailingRef);
        } else {
            hostEl.appendChild(el);
        }
    }

    function resolveActiveInnerMountHost(inn) {
        if (!inn) return inn;
        if (window.V4DimmedLayer && typeof window.V4DimmedLayer.resolveActiveMountHost === 'function') {
            return window.V4DimmedLayer.resolveActiveMountHost(inn) || inn;
        }
        return inn;
    }

    function healLeakedComponentsForInner(inn) {
        if (!inn || !inn.classList) return false;
        if (!inn.classList.contains('pc-content-inner') && !inn.classList.contains('mobile-content-inner')) return false;
        var healed = false;
        var mountHost = resolveActiveInnerMountHost(inn);
        var anc = inn.parentElement;
        while (anc && anc !== document.body) {
            var isWrapper = anc.classList && (
                anc.classList.contains('pc-content-area') ||
                anc.classList.contains('mobile-content-area') ||
                anc.classList.contains('pc-content') ||
                anc.classList.contains('mobile-content') ||
                anc.classList.contains('pc-browser-frame') ||
                anc.classList.contains('mobile-frame') ||
                anc.classList.contains('mobile-browser-frame') ||
                anc.classList.contains('frame-column')
            );
            if (!isWrapper) break;
            var leakedInAnc = Array.from(anc.children || []).filter(function(c) {
                return c !== inn && c.classList && c.classList.contains('bychoi-component') && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker') && !c.classList.contains('frame-column');
            });
            if (leakedInAnc.length > 0) {
                leakedInAnc.forEach(function(lc) {
                    insertBeforeTrailingRef(mountHost, lc);
                });
                healed = true;
            }
            if (anc.classList.contains('frame-column')) break;
            anc = anc.parentElement;
        }

        // [Self-Healing Defense] Check for components trapped inside .v4-pin-layer
        var pinLayers = inn.querySelectorAll ? inn.querySelectorAll('.v4-pin-layer') : [];
        pinLayers.forEach(function(pinLayer) {
            var trappedComps = Array.from(pinLayer.children || []).filter(function(c) {
                return c.classList && c.classList.contains('bychoi-component') && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker') && (!c.id || !c.id.startsWith('v4-pin-'));
            });
            if (trappedComps.length > 0) {
                trappedComps.forEach(function(tc) {
                    var nestedPins = Array.from(tc.querySelectorAll('.pin-marker, .text-marker, [id^="v4-pin-"]'));
                    nestedPins.forEach(function(np) {
                        var grpL = parseFloat(tc.style.left) || 0;
                        var grpT = parseFloat(tc.style.top) || 0;
                        var pinRelL = parseFloat(np.style.left) || 0;
                        var pinRelT = parseFloat(np.style.top) || 0;
                        np.style.left = (grpL + pinRelL) + 'px';
                        np.style.top = (grpT + pinRelT) + 'px';
                        pinLayer.appendChild(np);
                    });
                    var curZ = parseInt(tc.style.zIndex, 10);
                    if (isNaN(curZ) || curZ <= V4_Z_TIERS.CONTENT_MIN + 20) {
                        tc.style.zIndex = String(typeof window.getNextTopZIndex === 'function' ? window.getNextTopZIndex(mountHost) : (V4_Z_TIERS.CONTENT_MIN + 100));
                    }
                    insertBeforeTrailingRef(mountHost, tc);
                });
                healed = true;
            }
        });

        return healed;
    }

    function normalizeZIndices(container, force) {
        var host = container || document.body;
        if (!host) return;

        // If host is not a direct inner container, but contains responsive inners, delegate to each inner
        if (host.querySelectorAll && (!host.classList || (!host.classList.contains('mobile-content-inner') && !host.classList.contains('pc-content-inner') && !host.classList.contains('v4-dimmed-overlay-layer')))) {
            var inners = host.querySelectorAll('.mobile-content-inner, .pc-content-inner');
            if (inners.length > 0) {
                var isDualMobilePage = !!(host.classList && host.classList.contains('mobile-compare-page')) || !!(host.querySelector && host.querySelector('.mobile-compare-page'));
                // [Self-Healing Defense] Reparent any normal .bychoi-component mistakenly placed directly on .page/body into the appropriate inner frame/overlay
                var leakedComps = isDualMobilePage ? [] : Array.from(host.children || []).filter(function(c) {
                    return c.classList && c.classList.contains('bychoi-component') && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker') && !c.classList.contains('frame-column');
                });
                var healedRoot = false;
                if (leakedComps.length > 0) {
                    var pcInnerCandidate = host.querySelector('.pc-content-inner');
                    var mobInnerCandidate = host.querySelector('.mobile-content-inner');
                    var mobFrameCandidate = host.querySelector('.mobile-frame, .mobile-browser-frame');
                    var mobFrameRect = (mobFrameCandidate && typeof mobFrameCandidate.getBoundingClientRect === 'function') ? mobFrameCandidate.getBoundingClientRect() : null;

                    leakedComps.forEach(function(lc) {
                        var targetFrame = pcInnerCandidate || mobInnerCandidate;
                        var lcRect = (typeof lc.getBoundingClientRect === 'function') ? lc.getBoundingClientRect() : null;
                        if (pcInnerCandidate && mobInnerCandidate && mobFrameRect && lcRect && lcRect.width > 0) {
                            var lcCenterX = lcRect.left + lcRect.width / 2;
                            if (lcCenterX >= mobFrameRect.left) {
                                targetFrame = mobInnerCandidate;
                            }
                        }
                        if (!targetFrame) return;
                        if (lcRect && lcRect.width > 0 && typeof targetFrame.getBoundingClientRect === 'function') {
                            var tfRect = targetFrame.getBoundingClientRect();
                            var tfW = targetFrame.offsetWidth || (targetFrame === mobInnerCandidate ? 360 : 1160);
                            var maxLeft = Math.max(0, tfW - (lc.offsetWidth || lcRect.width || 100));
                            var relL = Math.max(0, Math.min(maxLeft, Math.round(lcRect.left - tfRect.left)));
                            var relT = Math.max(0, Math.round(lcRect.top - tfRect.top));
                            lc.style.left = relL + 'px';
                            lc.style.top = relT + 'px';
                        }
                        var targetMount = resolveActiveInnerMountHost(targetFrame);
                        var isFixedComp = !!(lc.hasAttribute && lc.hasAttribute('data-scroll-fixed') && lc.getAttribute('data-scroll-fixed') !== 'none');
                        if (typeof window.getNextTopZIndex === 'function') {
                            lc.style.zIndex = String(window.getNextTopZIndex(targetMount, isFixedComp));
                        }
                        insertBeforeTrailingRef(targetMount, lc);
                        healedRoot = true;
                    });
                    if (healedRoot) {
                        if (window.V4DimmedLayer && typeof window.V4DimmedLayer.syncStateToParent === 'function') {
                            window.V4DimmedLayer.syncStateToParent();
                        }
                        if (typeof markDirty === 'function') markDirty();
                    }
                }

                inners.forEach(function(inn) {
                    var healedInner = healLeakedComponentsForInner(inn);
                    if (healedInner && typeof markDirty === 'function') markDirty();
                    normalizeZIndices(inn, force || healedRoot || healedInner);
                });
                return;
            }
        }

        if (host.classList && (host.classList.contains('pc-content-inner') || host.classList.contains('mobile-content-inner'))) {
            if (healLeakedComponentsForInner(host)) {
                force = true;
                if (typeof markDirty === 'function') markDirty();
            }
        }

        // Clean up any nested elements inside groups with legacy inflated z-indices while preserving relative order
        var healedNestedGroups = false;
        if (host.querySelectorAll) {
            var groups = host.querySelectorAll('.bychoi-group');
            groups.forEach(function(grp) {
                var childComps = Array.from(grp.children || []).filter(function(nc) {
                    return nc.classList && nc.classList.contains('bychoi-component') && !nc.classList.contains('pin-marker') && !nc.classList.contains('text-marker');
                });
                if (childComps.length === 0) return;
                var maxChildZ = V4_Z_TIERS.CONTENT_MIN;
                var minChildZ = Infinity;
                var childItems = childComps.map(function(nc) {
                    var pz = parseInt(nc.style.zIndex, 10);
                    if (isNaN(pz)) pz = V4_Z_TIERS.CONTENT_MIN;
                    if (pz > maxChildZ) maxChildZ = pz;
                    if (pz < minChildZ) minChildZ = pz;
                    return { el: nc, z: pz };
                });
                if (force || maxChildZ >= 50000 || (maxChildZ - minChildZ) > childComps.length * 100) {
                    childItems.sort(function(a, b) {
                        if (a.z !== b.z) return a.z - b.z;
                        if (a.el.compareDocumentPosition && typeof a.el.compareDocumentPosition === 'function') {
                            var pos = a.el.compareDocumentPosition(b.el);
                            var followingFlag = (typeof Node !== 'undefined' && Node.DOCUMENT_POSITION_FOLLOWING) || 4;
                            return (pos & followingFlag) ? -1 : 1;
                        }
                        return 0;
                    });
                    var cZ = V4_Z_TIERS.CONTENT_MIN;
                    childItems.forEach(function(item) {
                        item.el.style.zIndex = String(cZ);
                        cZ += 10;
                    });
                    healedNestedGroups = true;
                }
            });
        }

        // Recursively normalize isolated Dimmed Overlay Layer children independently
        if (!host.classList || !host.classList.contains('v4-dimmed-overlay-layer')) {
            Array.from(host.children || []).forEach(function(ch) {
                if (ch.classList && ch.classList.contains('v4-dimmed-overlay-layer')) {
                    ch.style.zIndex = String(V4_Z_TIERS.DIMMED_OVERLAY);
                    normalizeZIndices(ch, force);
                }
            });
        }

        var comps = Array.from(host.children).filter(function(c) {
            return c.classList && c.classList.contains('bychoi-component');
        });
        if (comps.length === 0) return;

        var normalComps = [];
        var fixedComps = [];
        var maxNormalVal = V4_Z_TIERS.CONTENT_MIN;
        var fixedOutOfBounds = false;

        comps.forEach(function(c) {
            if (c.classList.contains('pin-marker') || c.classList.contains('text-marker') || (c.id && c.id.indexOf('v4-pin-') === 0)) return;
            var isFixed = c.hasAttribute('data-scroll-fixed');
            var rawZ = parseInt(c.style.zIndex, 10);
            if (isNaN(rawZ)) {
                var compZ = parseInt(window.getComputedStyle(c).zIndex, 10);
                rawZ = isNaN(compZ) ? V4_Z_TIERS.CONTENT_MIN : compZ;
            }

            if (isFixed) {
                fixedComps.push({ el: c, z: rawZ });
                if (rawZ < V4_Z_TIERS.FIXED_HUD_MIN || rawZ > V4_Z_TIERS.FIXED_HUD_MAX) {
                    fixedOutOfBounds = true;
                }
            } else {
                normalComps.push({ el: c, z: rawZ });
                if (rawZ > maxNormalVal) maxNormalVal = rawZ;
            }
        });

        // Trigger compaction if forced or if maxNormalVal >= 69000 (approaching Tier 2 limit) or fixed HUD out of bounds
        var needsCompaction = force || (maxNormalVal >= 69000) || fixedOutOfBounds || healedNestedGroups;
        if (!needsCompaction) return;

        // Sort normal elements by existing z-index, preserving document order on ties
        normalComps.sort(function(a, b) {
            if (a.z !== b.z) return a.z - b.z;
            if (a.el.compareDocumentPosition && typeof a.el.compareDocumentPosition === 'function') {
                var pos = a.el.compareDocumentPosition(b.el);
                var followingFlag = (typeof Node !== 'undefined' && Node.DOCUMENT_POSITION_FOLLOWING) || 4;
                return (pos & followingFlag) ? -1 : 1;
            }
            return 0;
        });

        var curZ = V4_Z_TIERS.CONTENT_MIN;
        normalComps.forEach(function(item) {
            item.el.style.zIndex = String(curZ);
            curZ += 10;
        });

        if (fixedComps.length > 0) {
            fixedComps.sort(function(a, b) {
                if (a.z !== b.z) return a.z - b.z;
                if (a.el.compareDocumentPosition && typeof a.el.compareDocumentPosition === 'function') {
                    var pos = a.el.compareDocumentPosition(b.el);
                    var followingFlag = (typeof Node !== 'undefined' && Node.DOCUMENT_POSITION_FOLLOWING) || 4;
                    return (pos & followingFlag) ? -1 : 1;
                }
                return 0;
            });
            var curFixedZ = V4_Z_TIERS.FIXED_HUD_MIN;
            fixedComps.forEach(function(item) {
                item.el.style.zIndex = String(curFixedZ);
                curFixedZ += 10;
            });
        }

        if (force && typeof markDirty === 'function') markDirty();
        console.log("%c [Z-INDEX COMPACTION] Auto-normalized " + normalComps.length + " normal & " + fixedComps.length + " fixed elements in container. ", "color: #10b981; font-weight: bold;");
    }

    window.getNextTopZIndex = function(container, isFixed) {
        var targetParent = container || document.body;

        // If targetParent is a wrapper or scroll area, resolve to the appropriate inner container
        if (targetParent.querySelector && (!targetParent.classList || (!targetParent.classList.contains('mobile-content-inner') && !targetParent.classList.contains('pc-content-inner') && !targetParent.classList.contains('v4-dimmed-overlay-layer')))) {
            var activeInner = targetParent.querySelector('.mobile-column.active-column .mobile-content-inner, .pc-column.active-column .pc-content-inner')
                || targetParent.querySelector('.mobile-content-inner, .pc-content-inner');
            if (activeInner) targetParent = activeInner;
        }

        if (targetParent && targetParent.classList && (targetParent.classList.contains('pc-content-inner') || targetParent.classList.contains('mobile-content-inner'))) {
            healLeakedComponentsForInner(targetParent);
        }

        var isHostDimmedLayer = !!(targetParent && targetParent.classList && targetParent.classList.contains('v4-dimmed-overlay-layer'));
        var maxZ = isFixed ? V4_Z_TIERS.FIXED_HUD_MIN : V4_Z_TIERS.CONTENT_MIN;
        var comps = (targetParent && targetParent.querySelectorAll) 
            ? targetParent.querySelectorAll('.bychoi-component') 
            : (document.querySelectorAll ? document.querySelectorAll('.bychoi-component') : []);

        comps.forEach(function(c) {
            // Isolate z-index scanning between base container and .v4-dimmed-overlay-layer
            if (!isHostDimmedLayer && c.closest && c.closest('.v4-dimmed-overlay-layer')) return;
            // Ignore nested components inside groups from defining top-level stacking order
            if (c.parentElement && c.parentElement.classList && c.parentElement.classList.contains('bychoi-group')) return;
            if (c.classList && c.classList.contains('bychoi-in-group')) return;
            if (c.classList && (c.classList.contains('pin-marker') || c.classList.contains('text-marker'))) return;
            if (c.id && c.id.indexOf('v4-pin-') === 0) return;

            var rawZ = parseInt(c.style.zIndex, 10);
            if (isNaN(rawZ)) {
                var compZ = parseInt(window.getComputedStyle(c).zIndex, 10);
                rawZ = isNaN(compZ) ? V4_Z_TIERS.CONTENT_MIN : compZ;
            }
            var cIsFixed = !!(c.hasAttribute && c.hasAttribute('data-scroll-fixed'));
            if (isFixed) {
                if (cIsFixed && rawZ > maxZ) {
                    maxZ = rawZ;
                }
            } else {
                if (cIsFixed) return;
                if (rawZ > maxZ) {
                    maxZ = rawZ;
                }
            }
        });

        if (isFixed && maxZ >= V4_Z_TIERS.FIXED_HUD_MAX - 100) {
            normalizeZIndices(targetParent, true);
            var topFixedComps = Array.from(targetParent.children || []).filter(function(c) {
                return c.classList && c.classList.contains('bychoi-component') && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker') && c.hasAttribute('data-scroll-fixed');
            });
            return V4_Z_TIERS.FIXED_HUD_MIN + (topFixedComps.length * 10);
        }

        // Trigger compaction if normal tier approaches 69,000 threshold (Zero recursion!)
        if (!isFixed && maxZ >= 69000) {
            normalizeZIndices(targetParent, true);
            var topNormalComps = Array.from(targetParent.children || []).filter(function(c) {
                return c.classList && c.classList.contains('bychoi-component') && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker') && !c.hasAttribute('data-scroll-fixed');
            });
            return V4_Z_TIERS.CONTENT_MIN + (topNormalComps.length * 10);
        }

        return maxZ + 10;
    };

    function resolveAndHealParent(el, realCanvasHost) {
        var p = el.parentElement;
        if (!p) return null;
        if (p.classList && p.classList.contains('v4-pin-layer')) {
            var corrected = p.closest ? p.closest('.pc-content-inner, .mobile-content-inner, .canvas, .page, #canvas-page, #canvas') : null;
            if (!el.classList.contains('pin-marker') && !el.classList.contains('text-marker') && (!el.id || !el.id.startsWith('v4-pin-'))) {
                p = corrected || realCanvasHost || document.body;
                insertBeforeTrailingRef(p, el);
            }
        }
        if (p === document.body && realCanvasHost && realCanvasHost !== document.body) {
            realCanvasHost.appendChild(el);
            p = realCanvasHost;
        }
        return p;
    }

    function handleBringFront(d) {
        var selected = Array.from(document.querySelectorAll('.bychoi-component.selected'));
        if (selected.length === 0) {
            if (d.ids && Array.isArray(d.ids)) {
                d.ids.forEach(function(id) {
                    var el = document.getElementById(id);
                    if (el && el.classList.contains('bychoi-component') && !selected.includes(el)) {
                        selected.push(el);
                    }
                });
            } else if (d.id) {
                var singleTarget = document.getElementById(d.id);
                if (singleTarget && singleTarget.classList.contains('bychoi-component')) {
                    selected.push(singleTarget);
                }
            }
        }
        var topLevelSelected = selected.filter(function(el) {
            var parent = el.parentElement;
            while (parent && parent !== document.body) {
                if (parent.classList.contains('bychoi-component') && parent.classList.contains('selected')) return false;
                parent = parent.parentElement;
            }
            return true;
        });
        if (topLevelSelected.length > 0) {
            if (window.V4UndoManager) window.V4UndoManager.saveState();
            
            var realCanvasHost = document.querySelector('.canvas, .page, #canvas-page, #canvas');
            var parentMap = new Map();
            topLevelSelected.forEach(function(el) {
                var p = resolveAndHealParent(el, realCanvasHost);
                if (!p) return;
                if (!parentMap.has(p)) {
                    parentMap.set(p, []);
                }
                parentMap.get(p).push(el);
            });

            parentMap.forEach(function(items, parent) {
                items.sort(function(a, b) {
                    if (a.compareDocumentPosition && typeof a.compareDocumentPosition === 'function') {
                        var pos = a.compareDocumentPosition(b);
                        var followingFlag = (typeof Node !== 'undefined' && Node.DOCUMENT_POSITION_FOLLOWING) || 4;
                        return (pos & followingFlag) ? -1 : 1;
                    }
                    return 0;
                });

                normalizeZIndices(parent, false);

                var maxNormalZ = V4_Z_TIERS.CONTENT_MIN;
                var maxFixedZ = V4_Z_TIERS.FIXED_HUD_MIN;
                var allComps = Array.from(parent.children || []).filter(function(c) {
                    return c.classList && c.classList.contains('bychoi-component');
                });

                allComps.forEach(function(c) {
                    if (c.classList.contains('pin-marker') || c.classList.contains('text-marker')) return;
                    if (c.id && c.id.indexOf('v4-pin-') === 0) return;
                    var z = parseInt(c.style.zIndex, 10);
                    if (isNaN(z)) {
                        var compZ = parseInt(window.getComputedStyle(c).zIndex, 10);
                        z = isNaN(compZ) ? V4_Z_TIERS.CONTENT_MIN : compZ;
                    }
                    if (c.hasAttribute('data-scroll-fixed')) {
                        if (z > maxFixedZ && z <= V4_Z_TIERS.FIXED_HUD_MAX) maxFixedZ = z;
                    } else {
                        if (z > maxNormalZ && z <= V4_Z_TIERS.CONTENT_MAX) maxNormalZ = z;
                    }
                });

                var trailingRef = Array.from(parent.children).find(isTrailingLayerNode);

                items.forEach(function(el) {
                    var isPin = el.classList.contains('pin-marker') || el.classList.contains('text-marker');
                    if (isPin) {
                        var isFixed = el.hasAttribute('data-scroll-fixed');
                        el.style.setProperty('z-index', isFixed ? '200050' : '200000', 'important');
                        if (trailingRef && trailingRef.parentNode === parent) {
                            parent.insertBefore(el, trailingRef);
                        } else {
                            parent.appendChild(el);
                        }
                        return;
                    }

                    var isFixed = el.hasAttribute('data-scroll-fixed');
                    var targetZ;

                    if (isFixed) {
                        maxFixedZ = Math.min(V4_Z_TIERS.FIXED_HUD_MAX, maxFixedZ + 10);
                        targetZ = maxFixedZ;
                    } else {
                        maxNormalZ = Math.min(V4_Z_TIERS.CONTENT_MAX, maxNormalZ + 10);
                        targetZ = maxNormalZ;
                        if (targetZ >= V4_Z_TIERS.CONTENT_MAX) {
                            normalizeZIndices(parent, true);
                        }
                    }
                    el.style.zIndex = String(targetZ);
                    if (trailingRef && trailingRef.parentNode === parent) {
                        parent.insertBefore(el, trailingRef);
                    } else {
                        parent.appendChild(el);
                    }
                });
            });

            markDirty();
            var hasPinSelected = topLevelSelected.some(function(el) {
                return el.classList.contains('pin-marker') || el.classList.contains('text-marker');
            });
            if (hasPinSelected && typeof window.reorderAllPins === 'function') {
                window.reorderAllPins();
            }
        }
    }

    function handleSendBack(d) {
        var selected = Array.from(document.querySelectorAll('.bychoi-component.selected'));
        if (selected.length === 0) {
            if (d.ids && Array.isArray(d.ids)) {
                d.ids.forEach(function(id) {
                    var el = document.getElementById(id);
                    if (el && el.classList.contains('bychoi-component') && !selected.includes(el)) {
                        selected.push(el);
                    }
                });
            } else if (d.id) {
                var singleTarget = document.getElementById(d.id);
                if (singleTarget && singleTarget.classList.contains('bychoi-component')) {
                    selected.push(singleTarget);
                }
            }
        }
        var topLevelSelected = selected.filter(function(el) {
            var parent = el.parentElement;
            while (parent && parent !== document.body) {
                if (parent.classList.contains('bychoi-component') && parent.classList.contains('selected')) return false;
                parent = parent.parentElement;
            }
            return true;
        });
        if (topLevelSelected.length > 0) {
            if (window.V4UndoManager) window.V4UndoManager.saveState();

            var realCanvasHost = document.querySelector('.canvas, .page, #canvas-page, #canvas');
            var parentMap = new Map();
            topLevelSelected.forEach(function(el) {
                var p = resolveAndHealParent(el, realCanvasHost);
                if (!p) return;
                if (!parentMap.has(p)) {
                    parentMap.set(p, []);
                }
                parentMap.get(p).push(el);
            });

            parentMap.forEach(function(items, parent) {
                items.sort(function(a, b) {
                    if (a.compareDocumentPosition && typeof a.compareDocumentPosition === 'function') {
                        var pos = a.compareDocumentPosition(b);
                        var followingFlag = (typeof Node !== 'undefined' && Node.DOCUMENT_POSITION_FOLLOWING) || 4;
                        return (pos & followingFlag) ? -1 : 1;
                    }
                    return 0;
                });

                normalizeZIndices(parent, false);

                var siblingComps = Array.from(parent.children).filter(function(c) {
                    return c.classList.contains('bychoi-component');
                });

                var minNormalZ = V4_Z_TIERS.CONTENT_MIN;
                var minFixedZ = V4_Z_TIERS.FIXED_HUD_MIN;
                var hasNormalZ = false;
                var hasFixedZ = false;

                siblingComps.forEach(function(c) {
                    if (c.classList.contains('pin-marker') || c.classList.contains('text-marker')) return;
                    if (c.id && c.id.indexOf('v4-pin-') === 0) return;
                    var z = parseInt(c.style.zIndex, 10);
                    if (isNaN(z)) {
                        var compZ = parseInt(window.getComputedStyle(c).zIndex, 10);
                        z = isNaN(compZ) ? V4_Z_TIERS.CONTENT_MIN : compZ;
                    }
                    if (c.hasAttribute('data-scroll-fixed')) {
                        if (!hasFixedZ || z < minFixedZ) {
                            minFixedZ = z;
                            hasFixedZ = true;
                        }
                    } else {
                        if (!hasNormalZ || z < minNormalZ) {
                            minNormalZ = z;
                            hasNormalZ = true;
                        }
                    }
                });

                items.forEach(function(el) {
                    var isPin = el.classList.contains('pin-marker') || el.classList.contains('text-marker');
                    if (isPin) {
                        var isFixed = el.hasAttribute('data-scroll-fixed');
                        el.style.setProperty('z-index', isFixed ? '200050' : '200000', 'important');
                        return;
                    }

                    var isFixed = el.hasAttribute('data-scroll-fixed');
                    var targetZ;
                    if (isFixed) {
                        targetZ = Math.max(V4_Z_TIERS.FIXED_HUD_MIN, minFixedZ - 10);
                        minFixedZ = targetZ;
                    } else {
                        targetZ = minNormalZ - 10;
                        if (targetZ < V4_Z_TIERS.CONTENT_MIN) {
                            var shift = Math.abs(V4_Z_TIERS.CONTENT_MIN - targetZ) + 10;
                            siblingComps.forEach(function(c) {
                                if (c.classList.contains('pin-marker') || c.classList.contains('text-marker')) return;
                                if (c.hasAttribute('data-scroll-fixed')) return;
                                var curZ = parseInt(c.style.zIndex, 10);
                                if (isNaN(curZ)) curZ = V4_Z_TIERS.CONTENT_MIN;
                                c.style.zIndex = String(curZ + shift);
                            });
                            targetZ = V4_Z_TIERS.CONTENT_MIN;
                        }
                        minNormalZ = targetZ;
                    }
                    el.style.zIndex = String(targetZ);

                    var firstUnselectedComp = siblingComps.find(function(c) {
                        return !items.includes(c);
                    });

                    if (firstUnselectedComp && firstUnselectedComp.parentNode === parent) {
                        parent.insertBefore(el, firstUnselectedComp);
                    } else {
                        var nonCompAnchor = Array.from(parent.children).find(function(c) {
                            if (c.classList.contains('bychoi-component')) return false;
                            if (c.id === 'canvas' || c.classList.contains('canvas') || c.classList.contains('page') || c.id === 'canvas-page') return false;
                            return true;
                        });
                        if (nonCompAnchor && nonCompAnchor.parentNode === parent) {
                            parent.insertBefore(el, nonCompAnchor);
                        } else {
                            parent.appendChild(el);
                        }
                    }
                });
            });

            markDirty();
            var hasPinSelected = topLevelSelected.some(function(el) {
                return el.classList.contains('pin-marker') || el.classList.contains('text-marker');
            });
            if (hasPinSelected && typeof window.reorderAllPins === 'function') {
                window.reorderAllPins();
            }
        }
    }

    function handleBringForward(d) {
        var selected = Array.from(document.querySelectorAll('.bychoi-component.selected'));
        if (selected.length === 0) {
            if (d && d.ids && Array.isArray(d.ids)) {
                d.ids.forEach(function(id) {
                    var el = document.getElementById(id);
                    if (el && el.classList.contains('bychoi-component') && !selected.includes(el)) {
                        selected.push(el);
                    }
                });
            } else if (d && d.id) {
                var singleTarget = document.getElementById(d.id);
                if (singleTarget && singleTarget.classList.contains('bychoi-component')) {
                    selected.push(singleTarget);
                }
            }
        }
        var topLevelSelected = selected.filter(function(el) {
            var parent = el.parentElement;
            while (parent && parent !== document.body) {
                if (parent.classList.contains('bychoi-component') && parent.classList.contains('selected')) return false;
                parent = parent.parentElement;
            }
            return true;
        });
        if (topLevelSelected.length > 0) {
            if (window.V4UndoManager) window.V4UndoManager.saveState();

            var realCanvasHost = document.querySelector('.canvas, .page, #canvas-page, #canvas');
            var parentMap = new Map();
            topLevelSelected.forEach(function(el) {
                var p = resolveAndHealParent(el, realCanvasHost);
                if (!p) return;
                if (!parentMap.has(p)) {
                    parentMap.set(p, []);
                }
                parentMap.get(p).push(el);
            });

            parentMap.forEach(function(items, parent) {
                normalizeZIndices(parent, false);
                items.sort(function(a, b) {
                    var za = parseInt(a.style.zIndex, 10) || 1000;
                    var zb = parseInt(b.style.zIndex, 10) || 1000;
                    return zb - za;
                });

                var siblingComps = Array.from(parent.children).filter(function(c) {
                    return c.classList.contains('bychoi-component') && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker');
                });

                var trailingRef = Array.from(parent.children).find(isTrailingLayerNode);

                items.forEach(function(el) {
                    if (el.classList.contains('pin-marker') || el.classList.contains('text-marker')) return;

                    var isFixed = el.hasAttribute('data-scroll-fixed');
                    var curZ = parseInt(el.style.zIndex, 10) || (isFixed ? V4_Z_TIERS.FIXED_HUD_MIN : V4_Z_TIERS.CONTENT_MIN);

                    var tierSiblings = siblingComps.filter(function(c) {
                        if (c === el) return false;
                        var cIsFixed = c.hasAttribute('data-scroll-fixed');
                        return isFixed ? cIsFixed : !cIsFixed;
                    });

                    var nextHigher = null;
                    var nextHigherZ = Infinity;

                    tierSiblings.forEach(function(c) {
                        var cz = parseInt(c.style.zIndex, 10) || (isFixed ? V4_Z_TIERS.FIXED_HUD_MIN : V4_Z_TIERS.CONTENT_MIN);
                        if (cz > curZ && cz < nextHigherZ) {
                            nextHigherZ = cz;
                            nextHigher = c;
                        }
                    });

                    if (nextHigher) {
                        var newZ = nextHigherZ;
                        nextHigher.style.zIndex = String(curZ);
                        el.style.zIndex = String(newZ);

                        if (nextHigher.nextSibling) {
                            parent.insertBefore(el, nextHigher.nextSibling);
                        } else if (trailingRef && trailingRef.parentNode === parent) {
                            parent.insertBefore(el, trailingRef);
                        } else {
                            parent.appendChild(el);
                        }
                    } else {
                        var maxCap = isFixed ? V4_Z_TIERS.FIXED_HUD_MAX : V4_Z_TIERS.CONTENT_MAX;
                        var newZ = Math.min(maxCap, curZ + 10);
                        el.style.zIndex = String(newZ);
                        if (trailingRef && trailingRef.parentNode === parent) {
                            parent.insertBefore(el, trailingRef);
                        } else {
                            parent.appendChild(el);
                        }
                    }
                });
            });

            if (typeof markDirty === 'function') markDirty();
        }
    }

    function handleSendBackward(d) {
        var selected = Array.from(document.querySelectorAll('.bychoi-component.selected'));
        if (selected.length === 0) {
            if (d && d.ids && Array.isArray(d.ids)) {
                d.ids.forEach(function(id) {
                    var el = document.getElementById(id);
                    if (el && el.classList.contains('bychoi-component') && !selected.includes(el)) {
                        selected.push(el);
                    }
                });
            } else if (d && d.id) {
                var singleTarget = document.getElementById(d.id);
                if (singleTarget && singleTarget.classList.contains('bychoi-component')) {
                    selected.push(singleTarget);
                }
            }
        }
        var topLevelSelected = selected.filter(function(el) {
            var parent = el.parentElement;
            while (parent && parent !== document.body) {
                if (parent.classList.contains('bychoi-component') && parent.classList.contains('selected')) return false;
                parent = parent.parentElement;
            }
            return true;
        });
        if (topLevelSelected.length > 0) {
            if (window.V4UndoManager) window.V4UndoManager.saveState();

            var realCanvasHost = document.querySelector('.canvas, .page, #canvas-page, #canvas');
            var parentMap = new Map();
            topLevelSelected.forEach(function(el) {
                var p = resolveAndHealParent(el, realCanvasHost);
                if (!p) return;
                if (!parentMap.has(p)) {
                    parentMap.set(p, []);
                }
                parentMap.get(p).push(el);
            });

            parentMap.forEach(function(items, parent) {
                normalizeZIndices(parent, false);
                items.sort(function(a, b) {
                    var za = parseInt(a.style.zIndex, 10) || 1000;
                    var zb = parseInt(b.style.zIndex, 10) || 1000;
                    return za - zb;
                });

                var siblingComps = Array.from(parent.children).filter(function(c) {
                    return c.classList.contains('bychoi-component') && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker');
                });

                items.forEach(function(el) {
                    if (el.classList.contains('pin-marker') || el.classList.contains('text-marker')) return;

                    var isFixed = el.hasAttribute('data-scroll-fixed');
                    var curZ = parseInt(el.style.zIndex, 10) || (isFixed ? V4_Z_TIERS.FIXED_HUD_MIN : V4_Z_TIERS.CONTENT_MIN);

                    var tierSiblings = siblingComps.filter(function(c) {
                        if (c === el) return false;
                        var cIsFixed = c.hasAttribute('data-scroll-fixed');
                        return isFixed ? cIsFixed : !cIsFixed;
                    });

                    var prevLower = null;
                    var prevLowerZ = -Infinity;

                    tierSiblings.forEach(function(c) {
                        var cz = parseInt(c.style.zIndex, 10) || (isFixed ? V4_Z_TIERS.FIXED_HUD_MIN : V4_Z_TIERS.CONTENT_MIN);
                        if (cz < curZ && cz > prevLowerZ) {
                            prevLowerZ = cz;
                            prevLower = c;
                        }
                    });

                    if (prevLower) {
                        var newZ = prevLowerZ;
                        prevLower.style.zIndex = String(curZ);
                        el.style.zIndex = String(newZ);

                        parent.insertBefore(el, prevLower);
                    } else {
                        var minFloor = isFixed ? V4_Z_TIERS.FIXED_HUD_MIN : V4_Z_TIERS.CONTENT_MIN;
                        var newZ = curZ - 10;
                        if (newZ < minFloor) {
                            tierSiblings.forEach(function(c) {
                                var cz = parseInt(c.style.zIndex, 10) || minFloor;
                                c.style.zIndex = String(cz + 10);
                            });
                            newZ = minFloor;
                        }
                        el.style.zIndex = String(newZ);

                        var firstSibling = tierSiblings[0];
                        if (firstSibling && firstSibling.parentNode === parent) {
                            parent.insertBefore(el, firstSibling);
                        }
                    }
                });
            });

            if (typeof markDirty === 'function') markDirty();
        }
    }

    if (!window.v4MessageHandlers) window.v4MessageHandlers = {};
    window.v4MessageHandlers['BYCHOI_NORMALIZE_Z_INDEX'] = function(d) {
        var targetEl = (d && d.containerId) ? document.getElementById(d.containerId) : null;
        normalizeZIndices(targetEl, true);
    };
    window.v4MessageHandlers['BYCHOI_BRING_FRONT'] = function(d) {
        handleBringFront(d || {});
    };
    window.v4MessageHandlers['BYCHOI_SEND_BACK'] = function(d) {
        handleSendBack(d || {});
    };
    window.v4MessageHandlers['BYCHOI_BRING_FORWARD'] = function(d) {
        handleBringForward(d || {});
    };
    window.v4MessageHandlers['BYCHOI_SEND_BACKWARD'] = function(d) {
        handleSendBackward(d || {});
    };

    window.normalizeZIndices = normalizeZIndices;
    window.handleBringFront = handleBringFront;
    window.handleSendBack = handleSendBack;
    window.handleBringForward = handleBringForward;
    window.handleSendBackward = handleSendBackward;

    // Auto-normalize upon module load if legacy inflated z-indices exist
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function() {
                if (typeof setTimeout === 'function') setTimeout(function() { normalizeZIndices(null, false); }, 100);
            });
        } else {
            if (typeof setTimeout === 'function') setTimeout(function() { normalizeZIndices(null, false); }, 100);
        }
    }
})();
`;
}