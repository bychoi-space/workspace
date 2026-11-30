/**
 * vctrl_grouping.js - Orchestrator Layer
 * Responsibility: Multi-selection, Marquee (Drag-select), and Group Transformations.
 */

window.GroupingManager = (function() {
    console.log("%c [VCTRL GROUPING] Orchestrator Loaded ", "background: #8b5cf6; color: #fff; font-weight: bold; padding: 4px; border-radius: 4px;");

    let isSelecting = false;
    let startX = 0, startY = 0;
    let marqueeBox = null;
    let selectedIds = [];
    let currentTargets = [];
    let selectedIdsIsGroupMap = {};
    let cachedConnectors = [];
    let cachedSelectedConnectorIds = [];
    let initialSelectedIds = [];

    const init = () => {
        // Listen for marquee messages from Core (Iframe)
        if (window.MessageHub) {
            MessageHub.subscribe('BYCHOI_SHORTCUT_TRIGGERED', (data) => {
                if (data.shortcut === 'group') {
                    groupSelected();
                } else if (data.shortcut === 'ungroup') {
                    ungroupSelected();
                }
            });
            MessageHub.subscribe('BYCHOI_SHORTCUT_ALIGN', (data) => {
                alignSelected(data.alignType);
            });
            MessageHub.subscribe('BYCHOI_MARQUEE_START', (data) => {
                if (window.state.isReadOnly || window.state.tool !== 'select') return;
                startMarquee(data);
            });
            MessageHub.subscribe('BYCHOI_MARQUEE_MOVE', (data) => {
                updateMarquee(data);
            });
            MessageHub.subscribe('BYCHOI_MARQUEE_END', () => {
                endMarquee();
            });
            MessageHub.subscribe('BYCHOI_UNGROUPED_SYNC_SELECTION', (data) => {
                selectedIds = data.ids || [];
                selectedIdsIsGroupMap = {};
                syncWithCore();
                if (selectedIds.length > 1 && typeof window.updateProperties === 'function') {
                    window.updateProperties(null, true);
                }
            });
             MessageHub.subscribe('BYCHOI_DESELECT', () => {
                 selectedIds = [];
                 selectedIdsIsGroupMap = {};
                 updateSelectionUI();
                 if (typeof window.updateProperties === 'function') {
                     window.updateProperties();
                 }
             });
             MessageHub.subscribe('BYCHOI_MOLECULE_EXTRACTED', async (data) => {
                 const mol = data.moleculeData;
                 if (!window.state.globalComponents) window.state.globalComponents = [];
                 window.state.globalComponents.unshift(mol);
 
                 if (window.renderAtomicLibrary) window.renderAtomicLibrary();
 
                 const saveFn = window.saveGlobalComponents || (typeof saveGlobalComponents === 'function' ? saveGlobalComponents : null);
                 if (saveFn) {
                     const success = await saveFn(window.state.globalComponents);
                     if (success) {
                         if (typeof window.showToast === 'function') {
                             window.showToast(`'${mol.name}' 컴포넌트가 라이브러리에 등록되었습니다.`, 'success');
                         } else if (window.Notification && typeof window.Notification.alert === 'function') {
                             window.Notification.alert(`'${mol.name}' 컴포넌트가 라이브러리에 등록되었습니다.`, "등록 완료");
                         }
                     }
                 }
             });
             MessageHub.subscribe('BYCHOI_LOCK_STATE_CHANGED', (data) => {
                 const locked = !!(data && data.locked);
                 const btnLock = document.getElementById('btn-lock-object-action');
                 const txtLock = document.getElementById('txt-lock-object-action');
                 const iconLock = document.getElementById('icon-lock-object-action');
                 if (btnLock) {
                     btnLock.classList.toggle('active', locked);
                     btnLock.classList.toggle('is-locked-active', locked);
                 }
                 if (txtLock) txtLock.textContent = locked ? '잠금 해제' : '위치 잠금';
                 if (iconLock) {
                     iconLock.innerHTML = locked
                         ? '<rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>'
                         : '<rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 7.8-1.2"></path>';
                 }
             });
         }

         const triggerToggleLock = () => {
             let ids = getEffectiveSelectedIds();
             if ((!ids || ids.length === 0) && window.state && window.state.selectedComponent && window.state.selectedComponent.id) {
                 ids = [window.state.selectedComponent.id];
             }
             const compIds = (ids || []).filter(id => typeof id === 'string' && id.indexOf('conn_') !== 0);
             if (window.EditorBus && typeof window.EditorBus.sendToIframe === 'function') {
                 window.EditorBus.sendToIframe({ type: 'BYCHOI_TOGGLE_LOCK', ids: compIds });
             } else {
                 const iframe = document.getElementById('main-iframe') || document.getElementById('screen-iframe');
                 if (iframe && iframe.contentWindow) {
                     iframe.contentWindow.postMessage({ type: 'BYCHOI_TOGGLE_LOCK', ids: compIds }, '*');
                 }
             }
         };
 
         const triggerCopyFormat = () => {
             if (window.EditorBus && typeof window.EditorBus.sendToIframe === 'function') {
                 window.EditorBus.sendToIframe({ type: 'BYCHOI_TRIGGER_COPY_STYLE' });
             } else {
                 const iframe = document.getElementById('main-iframe') || document.getElementById('screen-iframe');
                 if (iframe && iframe.contentWindow) {
                     iframe.contentWindow.postMessage({ type: 'BYCHOI_TRIGGER_COPY_STYLE' }, '*');
                 }
             }
         };

         const triggerPasteFormat = () => {
             if (window.EditorBus && typeof window.EditorBus.sendToIframe === 'function') {
                 window.EditorBus.sendToIframe({ type: 'BYCHOI_TRIGGER_PASTE_STYLE' });
             } else {
                 const iframe = document.getElementById('main-iframe') || document.getElementById('screen-iframe');
                 if (iframe && iframe.contentWindow) {
                     iframe.contentWindow.postMessage({ type: 'BYCHOI_TRIGGER_PASTE_STYLE' }, '*');
                 }
             }
         };

         // Bind UI Buttons
         if (window.DOM) {
             if (DOM.btnGroup) DOM.btnGroup.onclick = groupSelected;
             if (DOM.btnUngroup) DOM.btnUngroup.onclick = ungroupSelected;
             if (DOM.btnAddToMolecules) DOM.btnAddToMolecules.onclick = addToMolecules;
             if (DOM.btnBringFront) DOM.btnBringFront.onclick = bringFrontSelected;
             if (DOM.btnSendBack) DOM.btnSendBack.onclick = sendBackSelected;
             if (DOM.btnCopyFormat) DOM.btnCopyFormat.onclick = triggerCopyFormat;
             if (DOM.btnPasteFormat) DOM.btnPasteFormat.onclick = triggerPasteFormat;
 
             // Alignment Listeners (RESTORED)
             if (DOM.btnAlignLeft) DOM.btnAlignLeft.onclick = () => alignSelected('left');
             if (DOM.btnAlignCenter) DOM.btnAlignCenter.onclick = () => alignSelected('center');
             if (DOM.btnAlignRight) DOM.btnAlignRight.onclick = () => alignSelected('right');
             if (DOM.btnAlignTop) DOM.btnAlignTop.onclick = () => alignSelected('top');
             if (DOM.btnAlignMiddle) DOM.btnAlignMiddle.onclick = () => alignSelected('middle');
             if (DOM.btnAlignBottom) DOM.btnAlignBottom.onclick = () => alignSelected('bottom');
             if (DOM.btnAlignDistributeH) DOM.btnAlignDistributeH.onclick = () => alignSelected('distribute_h');
             if (DOM.btnAlignDistributeV) DOM.btnAlignDistributeV.onclick = () => alignSelected('distribute_v');
         }

         // Direct fallback binding to ensure buttons are wired even if window.DOM was delayed
         const btnBringFrontDirect = document.getElementById('btn-bring-front-action');
         if (btnBringFrontDirect) btnBringFrontDirect.onclick = bringFrontSelected;
         const btnSendBackDirect = document.getElementById('btn-send-back-action');
         if (btnSendBackDirect) btnSendBackDirect.onclick = sendBackSelected;
         const btnCopyFormatDirect = document.getElementById('btn-copy-format-action');
         if (btnCopyFormatDirect) btnCopyFormatDirect.onclick = triggerCopyFormat;
         const btnPasteFormatDirect = document.getElementById('btn-paste-format-action');
         if (btnPasteFormatDirect) btnPasteFormatDirect.onclick = triggerPasteFormat;
         const btnLockDirect = document.getElementById('btn-lock-object-action');
         if (btnLockDirect) btnLockDirect.onclick = triggerToggleLock;
 
         // Keyboard Shortcuts
         window.addEventListener('keydown', (e) => {
             if (window.state && window.state.isReadOnly) return;
             if (typeof window.isBlockingOverlayOpen === 'function' && window.isBlockingOverlayOpen()) return;
             const keyChar = (e.key || '').toLowerCase();
             const inInputEarly = e.target && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || (e.target.closest && e.target.closest('.ql-editor, [contenteditable="true"]')));
             if ((e.ctrlKey || e.metaKey) && e.shiftKey && (keyChar === 'l' || e.code === 'KeyL') && !inInputEarly) {
                 e.preventDefault();
                 triggerToggleLock();
                 return;
             }
             if ((e.ctrlKey || e.metaKey) && keyChar === 'g' && !inInputEarly) {
                 e.preventDefault();
                 if (e.shiftKey) ungroupSelected();
                 else groupSelected();
             }
             const isAlignKey = ['1','2','3','4','5','6'].includes(e.key) || ['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Numpad1','Numpad2','Numpad3','Numpad4','Numpad5','Numpad6'].includes(e.code);
            const inInput = e.target && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || (e.target.closest && e.target.closest('.ql-editor, [contenteditable="true"]')));
            if ((e.altKey || e.ctrlKey || e.metaKey) && isAlignKey && !inInput) {
                e.preventDefault();
                const keyChar = (e.key && ['1','2','3','4','5','6'].includes(e.key)) ? e.key : (e.code ? e.code.replace('Digit', '').replace('Numpad', '') : '1');
                const typeMap = {
                    '1': 'left',
                    '2': 'center',
                    '3': 'right',
                    '4': 'top',
                    '5': 'middle',
                    '6': 'bottom'
                };
                if (typeMap[keyChar]) {
                    alignSelected(typeMap[keyChar]);
                }
            }

            // Layer Ordering Shortcuts
            // Ctrl+Shift+] : 맨 앞으로 (Bring to Front)
            // Ctrl+]       : 한 단계 앞으로 (Bring Forward)
            // Ctrl+Shift+[ : 맨 뒤로 (Send to Back)
            // Ctrl+[       : 한 단계 뒤로 (Send Backward)
            if ((e.ctrlKey || e.metaKey) && !inInput) {
                if (e.key === ']' || e.code === 'BracketRight') {
                    e.preventDefault();
                    if (e.shiftKey) {
                        bringFrontSelected();
                    } else {
                        bringForwardSelected();
                    }
                } else if (e.key === '[' || e.code === 'BracketLeft') {
                    e.preventDefault();
                    if (e.shiftKey) {
                        sendBackSelected();
                    } else {
                        sendBackwardSelected();
                    }
                }
            }
         });
     };
 
     const startMarquee = (data) => {
         const overlay = document.getElementById('pins-layer');
         if (!overlay) return;

         // Wipes out any prior orphaned marquee boxes from the DOM
         document.querySelectorAll('.v4-marquee-box').forEach(el => el.remove());

         isSelecting = true;
         startX = data.x;
         startY = data.y;
         currentTargets = data.targets || [];
         initialSelectedIds = (data.shiftKey && Array.isArray(selectedIds)) ? [...selectedIds] : [];

         if (!data.shiftKey) {
             clearSelection();
         }

         // Pre-cache connector bounding coordinates once to eliminate layout reflows during drag
         cachedConnectors = [];
         if (window.state && window.state.connectors && window.ConnectorEngine) {
             const iframe = document.getElementById('main-iframe');
             const iframeDoc = iframe ? (iframe.contentDocument || iframe.contentWindow.document) : null;
             const host = iframeDoc ? (iframeDoc.querySelector('.mobile-content') || iframeDoc.querySelector('.page') || iframeDoc.body) : null;
             const hostRect = host ? host.getBoundingClientRect() : { left: 0, top: 0 };
             const scale = (window.state && window.state.transform && window.state.transform.scale) || 1;

             window.state.connectors.forEach(conn => {
                 if (!conn || !conn.start || !conn.end) return;

                 let x1 = conn.start.x || 0;
                 let y1 = conn.start.y || 0;
                 let x2 = conn.end.x || 0;
                 let y2 = conn.end.y || 0;

                 if (conn.start.targetId && iframeDoc) {
                     const targetEl = iframeDoc.getElementById(conn.start.targetId);
                     if (targetEl) {
                         const r = targetEl.getBoundingClientRect();
                         if (conn.start.side === 'left') { x1 = (r.left - hostRect.left) / scale; y1 = (r.top + r.height/2 - hostRect.top) / scale; }
                         else if (conn.start.side === 'right') { x1 = (r.right - hostRect.left) / scale; y1 = (r.top + r.height/2 - hostRect.top) / scale; }
                         else if (conn.start.side === 'top') { x1 = (r.left + r.width/2 - hostRect.left) / scale; y1 = (r.top - hostRect.top) / scale; }
                         else if (conn.start.side === 'bottom') { x1 = (r.left + r.width/2 - hostRect.left) / scale; y1 = (r.bottom - hostRect.top) / scale; }
                     }
                 }

                 if (conn.end.targetId && iframeDoc) {
                     const targetEl = iframeDoc.getElementById(conn.end.targetId);
                     if (targetEl) {
                         const r = targetEl.getBoundingClientRect();
                         if (conn.end.side === 'left') { x2 = (r.left - hostRect.left) / scale; y2 = (r.top + r.height/2 - hostRect.top) / scale; }
                         else if (conn.end.side === 'right') { x2 = (r.right - hostRect.left) / scale; y2 = (r.top + r.height/2 - hostRect.top) / scale; }
                         else if (conn.end.side === 'top') { x2 = (r.left + r.width/2 - hostRect.left) / scale; y2 = (r.top - hostRect.top) / scale; }
                         else if (conn.end.side === 'bottom') { x2 = (r.left + r.width/2 - hostRect.left) / scale; y2 = (r.bottom - hostRect.top) / scale; }
                     }
                 }

                 cachedConnectors.push({
                     id: conn.id,
                     p1: { x: x1, y: y1 },
                     p2: { x: x2, y: y2 }
                 });
             });
         }

         marqueeBox = document.createElement('div');
         marqueeBox.className = 'v4-marquee-box';
         marqueeBox.style.position = 'absolute';
         marqueeBox.style.border = '1.6px solid #6366f1';
         marqueeBox.style.background = 'rgba(99, 102, 241, 0.15)';
         marqueeBox.style.zIndex = '99999';
         marqueeBox.style.pointerEvents = 'none';
         marqueeBox.style.left = startX + 'px';
         marqueeBox.style.top = startY + 'px';
         overlay.appendChild(marqueeBox);
     };

     const updateMarquee = (data) => {
         if (!isSelecting || !marqueeBox) return;

         const x = Math.min(startX, data.x);
         const y = Math.min(startY, data.y);
         const w = Math.abs(startX - data.x);
         const h = Math.abs(startY - data.y);

         marqueeBox.style.left = x + 'px';
         marqueeBox.style.top = y + 'px';
         marqueeBox.style.width = w + 'px';
         marqueeBox.style.height = h + 'px';

         checkIntersections({ x, y, w, h });
     };

     const checkIntersections = (box) => {
         const newSelectedSet = new Set(initialSelectedIds);
         for (let i = 0; i < currentTargets.length; i++) {
             const comp = currentTargets[i];
             if (comp.isGroupChild) continue;
             if (isFullyContained(box, comp)) {
                 newSelectedSet.add(comp.id);
             }
         }

         const connectorIdsToSelect = [];
         if (cachedConnectors.length > 0) {
             const isIn = (pt) => pt.x >= box.x && pt.x <= box.x + box.w && pt.y >= box.y && pt.y <= box.y + box.h;
             cachedConnectors.forEach(c => {
                 if (isIn(c.p1) && isIn(c.p2)) {
                     newSelectedSet.add(c.id);
                     connectorIdsToSelect.push(c.id);
                 }
             });
         }

         // Connector Diffing Guard: Only invoke ConnectorEngine if connector selection actually changed
         let isConnectorChanged = false;
         if (connectorIdsToSelect.length !== cachedSelectedConnectorIds.length) {
             isConnectorChanged = true;
         } else {
             for (let i = 0; i < connectorIdsToSelect.length; i++) {
                 if (connectorIdsToSelect[i] !== cachedSelectedConnectorIds[i]) {
                     isConnectorChanged = true;
                     break;
                 }
             }
         }
         if (isConnectorChanged) {
             cachedSelectedConnectorIds = [...connectorIdsToSelect];
             if (window.ConnectorEngine && typeof window.ConnectorEngine.setSelectedIds === 'function') {
                 window.ConnectorEngine.setSelectedIds(connectorIdsToSelect);
             }
         }

         const newSelectedIds = Array.from(newSelectedSet);

         // Diffing Guard: Check if selection changed
         let isChanged = false;
         if (newSelectedIds.length !== selectedIds.length) {
             isChanged = true;
         } else {
             for (let i = 0; i < newSelectedIds.length; i++) {
                 if (newSelectedIds[i] !== selectedIds[i]) {
                     isChanged = true;
                     break;
                 }
             }
         }

         if (!isChanged) {
             // Selection set has not changed! Skip IPC message & DOM sync completely!
             return;
         }

         selectedIds = newSelectedIds;

         // Sync visual selection inside iframe via MessageHub (Live Dragging)
         const iframe = document.getElementById('main-iframe');
         if (iframe && iframe.contentWindow && window.MessageHub) {
             window.MessageHub.send(iframe.contentWindow, 'BYCHOI_UPDATE_MARQUEE_SELECTION', { 
                 ids: selectedIds, 
                 isDragging: true 
             });
         }

         syncWithCore();
     };

     const isFullyContained = (r1, r2) => {
        return (r2.x >= r1.x &&
                r2.x + r2.w <= r1.x + r1.w &&
                r2.y >= r1.y &&
                r2.y + r2.h <= r1.y + r1.h);
    };

     const endMarquee = () => {
         isSelecting = false;
         cachedConnectors = [];
         cachedSelectedConnectorIds = [];
         initialSelectedIds = [];
         if (marqueeBox) {
             marqueeBox.remove();
             marqueeBox = null;
         }

         if (selectedIds.length > 0) {
             const iframe = document.getElementById('main-iframe') || document.getElementById('screen-iframe');
             if (selectedIds.length === 1 && iframe && iframe.contentWindow) {
                 window.MessageHub.send(iframe.contentWindow, 'BYCHOI_SELECT_ID', { id: selectedIds[0] });
             } else if (selectedIds.length > 1) {
                 if (iframe && iframe.contentWindow) {
                     window.MessageHub.send(iframe.contentWindow, 'BYCHOI_UPDATE_MARQUEE_SELECTION', { 
                         ids: selectedIds, 
                         isDragging: false 
                     });
                 }
                 if (window.state) {
                     window.state.selectedIds = [...selectedIds];
                 }
                 updateSelectionUI();
                 if (typeof window.updateProperties === 'function') {
                     window.updateProperties(null, true);
                 }
             }
         }
         document.querySelectorAll('.v4-marquee-box').forEach(el => el.remove());
     };

    const getEffectiveSelectedIds = () => {
        let coreSelected = (window.state && window.state.selectedIds) ? window.state.selectedIds : selectedIds;
        const connSelected = (window.ConnectorEngine && typeof window.ConnectorEngine.getSelectedIds === 'function')
            ? window.ConnectorEngine.getSelectedIds()
            : [];
        if (connSelected && connSelected.length > 0) {
            const merged = new Set([...coreSelected, ...connSelected]);
            return Array.from(merged);
        }
        return coreSelected;
    };

    const setSelectedIds = (ids) => {
        selectedIds = Array.isArray(ids) ? [...ids] : [];
        if (window.state) window.state.selectedIds = [...selectedIds];
        const connIds = selectedIds.filter(id => typeof id === 'string' && id.startsWith('conn_'));
        if (window.ConnectorEngine && typeof window.ConnectorEngine.setSelectedIds === 'function') {
            window.ConnectorEngine.setSelectedIds(connIds);
        }
        updateSelectionUI();
    };

    const clearSelection = () => {
        selectedIds = [];
        if (window.state) window.state.selectedIds = [];
        selectedIdsIsGroupMap = {};
        if (window.ConnectorEngine && typeof window.ConnectorEngine.clearSelection === 'function') {
            window.ConnectorEngine.clearSelection();
        }
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_DESELECT_ALL');
        }
        syncWithCore();
    };

    const syncWithCore = () => {
        if (window.state) {
            window.state.selectedIds = [...selectedIds];
        }
        updateSelectionUI();
    };

    const updateSelectionUI = () => {
        const selectionBar = document.getElementById('selection-actions-bar');
        if (!selectionBar) return;

        const btnGroup = document.getElementById('btn-group-action');
        const btnUngroup = document.getElementById('btn-ungroup-action');
        const btnAddToMolecules = document.getElementById('btn-add-molecules-action');
        const selectionNumber = document.getElementById('selection-number');
        const selectionLabel = document.getElementById('selection-label');
        const alignBar = document.getElementById('selection-align-bar');

        const activeIds = getEffectiveSelectedIds();

        if (activeIds.length > 0) {
            // Show Group button if 2+ selected
            if (btnGroup) {
                if (activeIds.length > 1) {
                    btnGroup.style.setProperty('display', 'flex', 'important');
                } else {
                    btnGroup.style.setProperty('display', 'none', 'important');
                }
            }
            
            // Show Ungroup button if 1 group is selected
            let showUngroup = false;
            if (activeIds.length === 1) {
                if (selectedIdsIsGroupMap[activeIds[0]]) {
                    showUngroup = true;
                }
            }
            if (btnUngroup) {
                if (showUngroup) {
                    btnUngroup.style.setProperty('display', 'flex', 'important');
                } else {
                    btnUngroup.style.setProperty('display', 'none', 'important');
                }
            }
            if (btnAddToMolecules) {
                if (showUngroup) {
                    btnAddToMolecules.style.setProperty('display', 'flex', 'important');
                } else {
                    btnAddToMolecules.style.setProperty('display', 'none', 'important');
                }
            }

            if (selectionBar) {
                selectionBar.style.setProperty('display', 'flex', 'important');
            }

            if (selectionNumber) selectionNumber.innerText = activeIds.length;
            if (selectionLabel) selectionLabel.innerText = activeIds.length > 1 ? 'OBJECTS' : 'OBJECT';
            const selectionCountGroup = document.querySelector('#selection-actions-bar .selection-count-group');
            if (selectionCountGroup) {
                selectionCountGroup.style.setProperty('display', activeIds.length >= 2 ? 'flex' : 'none', 'important');
            }
            if (activeIds.length >= 2 && typeof window.syncInspectorContextHeader === 'function') {
                window.syncInspectorContextHeader(window.state && window.state.selectedComponentStyles, 'multi');
            }

            // Show Align Bar if at least 1 object selected (unless single group component)
            if (alignBar) {
                const isSingleGroup = activeIds.length === 1 && !!selectedIdsIsGroupMap[activeIds[0]];
                alignBar.style.display = (!isSingleGroup && activeIds.length >= 1) ? 'block' : 'none';
                const distRow = document.getElementById('selection-distribute-row');
                const btnDistH = document.getElementById('btn-align-distribute-h');
                const btnDistV = document.getElementById('btn-align-distribute-v');
                const showDistribute = activeIds.length >= 2;
                const canDistribute = activeIds.length >= 3;
                if (distRow) {
                    distRow.style.setProperty('display', showDistribute ? 'grid' : 'none', 'important');
                }
                if (btnDistH) {
                    btnDistH.style.opacity = canDistribute ? '1' : '0.35';
                    btnDistH.style.pointerEvents = canDistribute ? 'auto' : 'none';
                    btnDistH.title = canDistribute ? '가로 간격 균등 배분' : '가로 간격 균등 배분 (3개 이상 선택 시 사용 가능)';
                }
                if (btnDistV) {
                    btnDistV.style.opacity = canDistribute ? '1' : '0.35';
                    btnDistV.style.pointerEvents = canDistribute ? 'auto' : 'none';
                    btnDistV.title = canDistribute ? '세로 간격 균등 배분' : '세로 간격 균등 배분 (3개 이상 선택 시 사용 가능)';
                }
            }

            // Line Editor Trigger
            if (activeIds.length === 1 && activeIds[0].startsWith('conn_')) {
                const linePropSection = document.getElementById('line-editor-section');
                const shapePropSection = document.getElementById('shape-inspector-section');
                const textPropSection = document.getElementById('text-editor-section');
                if (linePropSection) linePropSection.style.display = 'block';
                if (shapePropSection) shapePropSection.style.display = 'none';
                if (textPropSection) textPropSection.style.display = 'none';
            }
        } else {
            selectionBar.style.display = 'none';
            if (alignBar) alignBar.style.display = 'none';
        }
    };

    const alignSelected = (type) => {
        let activeIds = getEffectiveSelectedIds();
        if ((!activeIds || activeIds.length === 0) && window.state && window.state.selectedComponent && window.state.selectedComponent.id) {
            activeIds = [window.state.selectedComponent.id];
        }
        if (!activeIds || activeIds.length < 1) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_ALIGN_SELECTED', { ids: activeIds, alignType: type });
        }
    };

    const groupSelected = () => {
        const activeIds = getEffectiveSelectedIds();
        if (activeIds.length < 2) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_GROUP_SELECTED', { ids: activeIds });
        }
    };

    const ungroupSelected = () => {
        const activeIds = getEffectiveSelectedIds();
        if (activeIds.length < 1) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_UNGROUP_SELECTED', { ids: activeIds });
        }
    };

    const bringFrontSelected = () => {
        let activeIds = getEffectiveSelectedIds();
        if ((!activeIds || activeIds.length === 0) && window.state && window.state.selectedComponent && window.state.selectedComponent.id) {
            activeIds = [window.state.selectedComponent.id];
        }
        if (!activeIds || activeIds.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_BRING_FRONT', { ids: activeIds, id: activeIds[0] });
        }
    };

    const sendBackSelected = () => {
        let activeIds = getEffectiveSelectedIds();
        if ((!activeIds || activeIds.length === 0) && window.state && window.state.selectedComponent && window.state.selectedComponent.id) {
            activeIds = [window.state.selectedComponent.id];
        }
        if (!activeIds || activeIds.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_SEND_BACK', { ids: activeIds, id: activeIds[0] });
        }
    };

    const bringForwardSelected = () => {
        let activeIds = getEffectiveSelectedIds();
        if ((!activeIds || activeIds.length === 0) && window.state && window.state.selectedComponent && window.state.selectedComponent.id) {
            activeIds = [window.state.selectedComponent.id];
        }
        if (!activeIds || activeIds.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_BRING_FORWARD', { ids: activeIds, id: activeIds[0] });
        }
    };

    const sendBackwardSelected = () => {
        let activeIds = getEffectiveSelectedIds();
        if ((!activeIds || activeIds.length === 0) && window.state && window.state.selectedComponent && window.state.selectedComponent.id) {
            activeIds = [window.state.selectedComponent.id];
        }
        if (!activeIds || activeIds.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_SEND_BACKWARD', { ids: activeIds, id: activeIds[0] });
        }
    };

    const addToMolecules = async () => {
        if (window.state && window.state.isReadOnly) return window.showAuthModal?.();
        let activeIds = getEffectiveSelectedIds();
        if ((!activeIds || activeIds.length === 0) && window.state && window.state.selectedComponent && window.state.selectedComponent.id) {
            activeIds = [window.state.selectedComponent.id];
        }
        if ((!activeIds || activeIds.length === 0) && window.activeCompId) {
            activeIds = [window.activeCompId];
        }
        if (!activeIds || activeIds.length !== 1) return;

        let rawName = null;
        if (window.Notification && typeof window.Notification.prompt === 'function') {
            rawName = await window.Notification.prompt("등록할 공용 컴포넌트 명칭을 입력하세요.", "Custom Component", "공용 컴포넌트 등록", false);
        }
        const name = rawName ? rawName.trim() : '';
        if (!name) return;
        
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            window.MessageHub.send(iframe.contentWindow, 'BYCHOI_EXTRACT_MOLECULE', { id: activeIds[0], name: name });
        }
    };

    const deleteMolecule = async (id, e) => {
        if (e) e.stopPropagation();
        if (window.state && window.state.isReadOnly) return window.showAuthModal?.();

        const targetComp = (window.state?.globalComponents || []).find(m => m && m.id === id);
        const compLabel = (targetComp && targetComp.name) ? `'${targetComp.name}'` : '선택한';
        let confirmed = false;
        if (window.Notification && typeof window.Notification.confirm === 'function') {
            confirmed = await window.Notification.confirm(
                `${compLabel} 공용 컴포넌트를 삭제하시겠습니까?\n삭제 후에는 라이브러리에서 제거됩니다.`,
                "컴포넌트 삭제",
                "warning"
            );
        }
        if (!confirmed) return;

        if (window.state.globalComponents) {
            window.state.globalComponents = window.state.globalComponents.filter(m => m.id !== id);
            
            // Update UI immediately
            if (window.renderAtomicLibrary) window.renderAtomicLibrary();

            // Persist
            const saveFn = window.saveGlobalComponents || (typeof saveGlobalComponents === 'function' ? saveGlobalComponents : null);
            if (saveFn) {
                await saveFn(window.state.globalComponents);
            }
            if (typeof window.showToast === 'function') {
                window.showToast('컴포넌트가 삭제되었습니다.', 'info');
            }
        }
    };

    const renameMolecule = async (id, e) => {
        if (e) e.stopPropagation();
        if (window.state && window.state.isReadOnly) return window.showAuthModal?.();

        const molecules = window.state.globalComponents || [];
        const mol = molecules.find(m => m.id === id);
        if (!mol) return;

        let newName = null;
        if (window.Notification && typeof window.Notification.prompt === 'function') {
            newName = await window.Notification.prompt("변경할 컴포넌트 이름을 입력하세요.", mol.name, "컴포넌트 이름 수정", false);
        }
        if (newName && newName.trim() && newName.trim() !== mol.name) {
            mol.name = newName.trim();
            const safeName = typeof window.escapeHtml === 'function' ? window.escapeHtml(mol.name) : mol.name;
            mol.previewHtml = `<div style="font-size: 10px; font-weight: 700; color: #6366f1;">${safeName}</div>`;
            
            // Update UI
            if (window.renderAtomicLibrary) window.renderAtomicLibrary();

            // Persist
            const saveFn = window.saveGlobalComponents || (typeof saveGlobalComponents === 'function' ? saveGlobalComponents : null);
            if (saveFn) {
                await saveFn(window.state.globalComponents);
            }
            if (typeof window.showToast === 'function') {
                window.showToast('컴포넌트 이름이 수정되었습니다.', 'success');
            }
        }
    };

    return {
        init,
        getSelectedIds: () => selectedIds,
        getSelectedIdsIsGroupMap: () => selectedIdsIsGroupMap,
        setSelectedIds,
        clearSelection,
        groupSelected,
        ungroupSelected,
        alignSelected,
        bringFrontSelected,
        sendBackSelected,
        bringForwardSelected,
        sendBackwardSelected,
        addToMolecules,
        deleteMolecule,
        renameMolecule,
        setSelectedIdsIsGroupMap: (map) => { selectedIdsIsGroupMap = map; },
        updateSelectionUI
    };
})();

window.deleteMolecule = (id, e) => window.GroupingManager.deleteMolecule(id, e);
window.renameComponent = (id, e) => window.GroupingManager.renameMolecule(id, e);
window.bringFrontSelected = () => window.GroupingManager.bringFrontSelected();
window.sendBackSelected = () => window.GroupingManager.sendBackSelected();
window.bringForwardSelected = () => window.GroupingManager.bringForwardSelected();
window.sendBackwardSelected = () => window.GroupingManager.sendBackwardSelected();

// Auto-init when ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => window.GroupingManager.init(), 100);
    });
} else {
    setTimeout(() => window.GroupingManager.init(), 100);
}
