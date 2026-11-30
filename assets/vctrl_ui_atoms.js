window.v4UIAtomsScript = `
(function() {
    console.log("[V4 UI Atoms] Module initialized.");

    const notifyParent = (data) => {
        if (typeof window.notifyParent === "function") {
            window.notifyParent(data);
        } else if (window.parent) {
            window.parent.postMessage(data, "*");
        }
    };

    // [Phase 6 Decoupling] Stepper, Fileupload, and Toggle event binders moved to vctrl_ui_atoms_inputs.js

    const bindAccordionEvents = () => {
        // Canvas click toggle removed: expansion is controlled strictly via Inspector Properties
        document.querySelectorAll('.v4-accordion-container').forEach(container => {
            const header = container.querySelector('.v4-accordion-header');
            if (header) {
                header.onclick = null;
                header.style.cursor = 'default';
            }
        });
    };


    const bindAdminSettingsEvents = () => {
        document.querySelectorAll('.v4-admin-settings-container').forEach(container => {
            const comp = container.closest('.bychoi-component');
            const headerEl = container.querySelector('.v4-admin-group-header');
            if (headerEl && !headerEl.dataset.focusBound) {
                headerEl.dataset.focusBound = 'true';
                headerEl.addEventListener('focus', function() {
                    notifyParent({
                        type: 'BYCHOI_QUERY_ITEM_FOCUSED',
                        compId: comp ? comp.id : null,
                        isGroupHeader: true,
                        activeRowIndex: null,
                        activeColIndex: null
                    });
                });
            }
            const rows = container.querySelectorAll('.v4-admin-row');
            rows.forEach((rowEl, rIdx) => {
                const labelCells = rowEl.querySelectorAll('.v4-admin-label-cell');
                labelCells.forEach((labelCell, cIdx) => {
                    if (!labelCell.dataset.focusBound) {
                        labelCell.dataset.focusBound = 'true';
                        labelCell.addEventListener('focus', function() {
                            notifyParent({
                                type: 'BYCHOI_QUERY_ITEM_FOCUSED',
                                compId: comp ? comp.id : null,
                                isGroupHeader: false,
                                activeRowIndex: rIdx + 1,
                                activeColIndex: cIdx
                            });
                        });
                    }
                });
            });
        });
    };

    // Attach to global window object
    window.bindAccordionEvents = bindAccordionEvents;
    window.bindAdminSettingsEvents = bindAdminSettingsEvents;
    window.bindCursorEvents = function() { if (window.fitCursorWidth && typeof window.bindCursorEvents === "function") window.bindCursorEvents(); };

    // --- Registered Modular Message Handlers for UI Atoms & Widgets ---
    window.v4MessageHandlers = window.v4MessageHandlers || {};

    // --- Multi-Option Checkbox & Radio SSOT Helpers ---
    const _readChoiceContainerMeta = function(s, container) {
        const isStdV2 = !!(s.getAttribute('data-v4-std') === '2' || (s.closest && s.closest('[data-v4-std="2"]')) || container.getAttribute('data-v4-std') === '2' || s.querySelector('[data-v4-std="2"]'));
        const isRadio = container.classList.contains('v4-radio-container') || !!container.querySelector('.v4-radio');
        const itemEls = Array.from(container.querySelectorAll(':scope > .v4-choice-item'));
        let items = [];
        if (itemEls.length > 0) {
            items = itemEls.map(function(el, idx) {
                const tEl = el.querySelector('.v4-checkbox-text, .v4-radio-text');
                return {
                    text: tEl ? (tEl.innerText || tEl.textContent || '').replace(/[\\r\\n]+/g, ' ') : ('\uD56D\uBAA9 ' + (idx + 1)),
                    checked: el.getAttribute('data-checked') !== 'false'
                };
            });
        } else {
            const singleTextEl = container.querySelector('.v4-checkbox-text, .v4-radio-text');
            items = [{
                text: singleTextEl ? (singleTextEl.innerText || singleTextEl.textContent || 'TEXT').replace(/[\\r\\n]+/g, ' ') : 'TEXT',
                checked: container.getAttribute('data-checked') !== 'false'
            }];
        }

        const anyBox = container.querySelector('.v4-choice-item[data-checked="true"] .v4-checkbox, .v4-choice-item[data-checked="true"] .v4-radio') || container.querySelector('.v4-checkbox, .v4-radio');
        const boxW = anyBox ? (parseFloat(anyBox.style.width) || 20) : 20;
        const boxH = anyBox ? (parseFloat(anyBox.style.height) || 20) : 20;

        let activeBg = container.getAttribute('data-active-bg') || '';
        let activeBorder = container.getAttribute('data-active-border') || '';
        const checkedBox = container.querySelector('.v4-choice-item[data-checked="true"] .v4-checkbox, .v4-choice-item[data-checked="true"] .v4-radio') ||
            ((itemEls.length === 0 && container.getAttribute('data-checked') !== 'false') ? container.querySelector('.v4-checkbox, .v4-radio') : null);
        if (!activeBg && checkedBox && checkedBox.style.backgroundColor) {
            activeBg = checkedBox.style.backgroundColor;
        }
        if (!activeBorder && checkedBox && checkedBox.style.borderColor) {
            activeBorder = checkedBox.style.borderColor;
        }
        if (!activeBg) activeBg = '#323232';
        if (!activeBorder) activeBorder = isStdV2 ? '#323232' : '#ffffff';

        let iconColor = container.getAttribute('data-icon-color') || '';
        if (!iconColor) {
            const poly = container.querySelector('svg polyline, svg path');
            const dot = container.querySelector('.v4-radio-dot');
            if (poly) iconColor = poly.style.stroke || poly.getAttribute('stroke') || '#ffffff';
            else if (dot) iconColor = dot.style.backgroundColor || '#ffffff';
            else iconColor = '#ffffff';
        }

        const firstTextEl = container.querySelector('.v4-checkbox-text, .v4-radio-text');
        const textColor = firstTextEl && firstTextEl.style.color ? firstTextEl.style.color : (isStdV2 ? '#050505' : '#0f172a');
        const fontSize = firstTextEl && firstTextEl.style.fontSize ? firstTextEl.style.fontSize : (isStdV2 ? '13px' : '12px');
        const fontWeight = firstTextEl && firstTextEl.style.fontWeight ? firstTextEl.style.fontWeight : '400';
        const fontFamily = firstTextEl && firstTextEl.style.fontFamily ? firstTextEl.style.fontFamily : 'inherit';
        const itemGap = parseInt(container.getAttribute('data-item-gap'), 10) || 10;

        return {
            isStdV2: isStdV2,
            isRadio: isRadio,
            items: items,
            boxW: boxW,
            boxH: boxH,
            activeBg: activeBg,
            activeBorder: activeBorder,
            iconColor: iconColor,
            textColor: textColor,
            fontSize: fontSize,
            fontWeight: fontWeight,
            fontFamily: fontFamily,
            itemGap: itemGap
        };
    };

    const _renderChoiceContainerItems = function(s, container, items, gapPx) {
        if (!s || !container || !Array.isArray(items) || items.length === 0) return;
        const meta = _readChoiceContainerMeta(s, container);
        const finalGap = (gapPx !== undefined && !isNaN(parseInt(gapPx, 10))) ? parseInt(gapPx, 10) : (meta.itemGap || 10);
        const normItems = items.map(function(it, idx) {
            return {
                text: (it && it.text !== undefined) ? String(it.text) : ('\uD56D\uBAA9 ' + (idx + 1)),
                checked: !!(it && it.checked !== false)
            };
        });

        container.setAttribute('data-item-count', String(normItems.length));
        container.setAttribute('data-item-gap', String(finalGap));
        container.setAttribute('data-items', JSON.stringify(normItems));
        // Keep outer data-checked='true' when multi-item so legacy embedded template CSS never hides inner checked marks
        if (normItems.length > 1) {
            container.setAttribute('data-checked', 'true');
        } else {
            container.setAttribute('data-checked', normItems[0].checked ? 'true' : 'false');
        }

        container.style.display = 'inline-flex';
        container.style.alignItems = 'center';
        container.style.gap = finalGap + 'px';
        container.style.width = '100%';
        container.style.height = '100%';
        container.style.boxSizing = 'border-box';

        const offBg = meta.isStdV2 ? '#ffffff' : 'rgb(250, 250, 250)';
        const offBorder = meta.isStdV2 ? '#c8c8c8' : 'rgb(150, 150, 150)';

        container.innerHTML = '';
        normItems.forEach(function(it, idx) {
            const itemWrap = document.createElement('div');
            itemWrap.className = 'v4-choice-item';
            itemWrap.setAttribute('data-index', String(idx));
            itemWrap.setAttribute('data-checked', it.checked ? 'true' : 'false');
            itemWrap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;flex-shrink:0;';

            const bgCol = it.checked ? meta.activeBg : offBg;
            const bdCol = it.checked ? meta.activeBorder : offBorder;

            const boxDiv = document.createElement('div');
            boxDiv.className = (meta.isRadio ? 'v4-radio' : 'v4-checkbox') + ' bychoi-icon';
            boxDiv.style.cssText = 'width:' + meta.boxW + 'px;height:' + meta.boxH + 'px;background:' + bgCol + ';border:1.6px solid ' + bdCol + ';border-radius:' + (meta.isRadio ? '50%' : '6px') + ';display:flex;align-items:center;justify-content:center;box-sizing:border-box;flex-shrink:0;';

            if (meta.isRadio) {
                const dot = document.createElement('div');
                dot.className = 'v4-radio-dot';
                dot.style.cssText = 'width:45%;height:45%;background:' + meta.iconColor + ';border-radius:50%;pointer-events:none;' + (it.checked ? '' : 'display:none;');
                boxDiv.appendChild(dot);
            } else {
                boxDiv.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="' + meta.iconColor + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="width:70%;height:70%;pointer-events:none;' + (it.checked ? '' : 'display:none;') + '"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            }

            const textDiv = document.createElement('div');
            textDiv.className = (meta.isRadio ? 'v4-radio-text' : 'v4-checkbox-text') + ' v4-editable-cell';
            textDiv.setAttribute('contenteditable', 'true');
            textDiv.setAttribute('data-choice-index', String(idx));
            textDiv.style.cssText = 'color:' + meta.textColor + ';font-size:' + meta.fontSize + ';font-weight:' + meta.fontWeight + ';font-family:' + meta.fontFamily + ';white-space:nowrap;outline:none;-webkit-user-select:text;user-select:text;';
            textDiv.textContent = it.text;

            itemWrap.appendChild(boxDiv);
            itemWrap.appendChild(textDiv);
            container.appendChild(itemWrap);
        });

        s.removeAttribute('data-resized');
        if (typeof window.resizeAtomToFitText === 'function') {
            window.resizeAtomToFitText(s);
        }
        if (typeof window.updateHandles === 'function') {
            window.updateHandles(s);
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_CHOICE_ITEMS'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (!d.skipUndo && window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(function(s) {
            const container = s.querySelector('.v4-checkbox-container, .v4-radio-container') || (s.classList.contains('v4-checkbox-container') || s.classList.contains('v4-radio-container') ? s : null);
            if (!container) return;
            const meta = _readChoiceContainerMeta(s, container);
            let nextItems = meta.items.map(function(it) { return { text: it.text, checked: it.checked }; });

            if (Array.isArray(d.items) && d.items.length > 0) {
                nextItems = d.items.slice(0, 20).map(function(it, idx) {
                    return {
                        text: (it && it.text !== undefined) ? String(it.text) : ('\uD56D\uBAA9 ' + (idx + 1)),
                        checked: !!(it && it.checked !== false)
                    };
                });
            } else if (d.itemCount !== undefined) {
                const targetCount = Math.max(1, Math.min(20, parseInt(d.itemCount, 10) || 1));
                if (targetCount > 1 && nextItems.length === 1 && nextItems[0].text === 'TEXT') {
                    nextItems[0].text = '\uD56D\uBAA9 1';
                }
                while (nextItems.length < targetCount) {
                    nextItems.push({
                        text: '\uD56D\uBAA9 ' + (nextItems.length + 1),
                        checked: false
                    });
                }
                if (nextItems.length > targetCount) {
                    nextItems.length = targetCount;
                }
                if (meta.isRadio) {
                    let foundChecked = false;
                    nextItems.forEach(function(it) {
                        if (it.checked) {
                            if (!foundChecked) foundChecked = true;
                            else it.checked = false;
                        }
                    });
                }
            }

            const gapVal = (d.itemGap !== undefined) ? d.itemGap : 10;
            _renderChoiceContainerItems(s, container, nextItems, gapVal);
        });

        markDirty();

        if (typeof window._getCompStyles === 'function' && window.parent) {
            const first = targets[0];
            const compStyles = window._getCompStyles(first);
            if (!d.silentSelection) {
                window.parent.postMessage(Object.assign({
                    type: 'BYCHOI_COMP_SELECTED'
                }, compStyles), '*');
            }
            window.parent.postMessage({
                type: 'BYCHOI_COMP_RESIZED',
                id: first.id,
                w: compStyles.w,
                h: compStyles.h,
                boxW: compStyles.boxW,
                boxH: compStyles.boxH
            }, '*');
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_ATOM_STATE'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            const isStdV2 = !!(s.getAttribute('data-v4-std') === '2' || (s.closest && s.closest('[data-v4-std="2"]')) || s.querySelector('[data-v4-std="2"]'));
            const container = s.querySelector('.v4-checkbox-container, .v4-radio-container') || (s.classList.contains('v4-checkbox-container') || s.classList.contains('v4-radio-container') ? s : null);
            if (container) {
                const choiceItems = Array.from(container.querySelectorAll(':scope > .v4-choice-item'));
                if (choiceItems.length > 0) {
                    const meta = _readChoiceContainerMeta(s, container);
                    const updated = meta.items.map(function(it, idx) {
                        if (meta.isRadio) {
                            return { text: it.text, checked: d.checked ? (idx === 0) : false };
                        }
                        return { text: it.text, checked: !!d.checked };
                    });
                    _renderChoiceContainerItems(s, container, updated, meta.itemGap);
                } else {
                    container.setAttribute('data-checked', d.checked ? 'true' : 'false');
                    const inner = container.querySelector('.v4-checkbox, .v4-radio');
                    if (inner) {
                        if (d.checked) {
                            const customBg = container.getAttribute('data-active-bg');
                            const customBd = container.getAttribute('data-active-border');
                            inner.style.backgroundColor = customBg || 'rgb(50, 50, 50)';
                            inner.style.borderColor = customBd || (isStdV2 ? 'rgb(50, 50, 50)' : 'rgb(255, 255, 255)');
                        } else {
                            inner.style.backgroundColor = isStdV2 ? 'rgb(255, 255, 255)' : 'rgb(250, 250, 250)';
                            inner.style.borderColor = isStdV2 ? 'rgb(200, 200, 200)' : 'rgb(150, 150, 150)';
                        }
                    }
                }
            }
        });
        markDirty();

        if (typeof window._getCompStyles === 'function') {
            window.parent.postMessage({
                type: 'BYCHOI_COMP_SELECTED',
                ...window._getCompStyles(targets[0])
            }, '*');
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_ATOM_ICON_SIZE'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            const container = s.querySelector('.v4-checkbox-container, .v4-radio-container') || (s.classList.contains('v4-checkbox-container') || s.classList.contains('v4-radio-container') ? s : null);
            const boxes = container ? Array.from(container.querySelectorAll('.v4-checkbox, .v4-radio')) : Array.from(s.querySelectorAll('.v4-checkbox, .v4-radio'));
            if (boxes.length > 0) {
                boxes.forEach(function(boxEl) {
                    if (d.width !== undefined && d.width !== null) {
                        const wPx = typeof d.width === 'number' ? d.width + 'px' : d.width;
                        boxEl.style.width = wPx;
                    }
                    if (d.height !== undefined && d.height !== null) {
                        const hPx = typeof d.height === 'number' ? d.height + 'px' : d.height;
                        boxEl.style.height = hPx;
                    }
                });
                if (typeof window.resizeAtomToFitText === 'function') {
                    window.resizeAtomToFitText(s);
                }
                if (typeof window.updateHandles === 'function') {
                    window.updateHandles(s);
                }
            }
        });
        markDirty();

        if (typeof window._getCompStyles === 'function' && window.parent) {
            const first = targets[0];
            const firstBox = first.querySelector('.v4-checkbox, .v4-radio');
            window.parent.postMessage({
                type: 'BYCHOI_COMP_RESIZED',
                id: first.id,
                w: first.offsetWidth,
                h: first.offsetHeight,
                boxW: firstBox ? firstBox.offsetWidth : first.offsetWidth,
                boxH: firstBox ? firstBox.offsetHeight : first.offsetHeight
            }, '*');
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_ATOM_TEXT_ENABLED'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            const container = s.querySelector('.v4-checkbox-container, .v4-radio-container') || (s.classList.contains('v4-checkbox-container') || s.classList.contains('v4-radio-container') ? s : null);
            if (container) {
                container.setAttribute('data-text-enabled', d.enabled ? 'true' : 'false');
                s.removeAttribute('data-resized');
                if (typeof resizeAtomToFitText === 'function') resizeAtomToFitText(s);
            }
        });
        if (typeof window.enforceDesignSystem === 'function') window.enforceDesignSystem();
        markDirty();

        if (typeof window._getCompStyles === 'function') {
            const firstStyles = window._getCompStyles(targets[0]);
            window.parent.postMessage({
                type: 'BYCHOI_COMP_SELECTED',
                ...firstStyles
            }, '*');
            window.parent.postMessage({
                type: 'BYCHOI_COMP_RESIZED',
                id: targets[0].id,
                w: firstStyles.w,
                h: firstStyles.h,
                boxW: firstStyles.boxW,
                boxH: firstStyles.boxH
            }, '*');
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_ATOM_LABEL_TEXT'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            const container = s.querySelector('.v4-checkbox-container, .v4-radio-container') || (s.classList.contains('v4-checkbox-container') || s.classList.contains('v4-radio-container') ? s : null);
            if (container) {
                const textEl = container.querySelector('.v4-checkbox-text, .v4-radio-text');
                if (textEl) {
                    textEl.innerText = d.text;
                    const choiceItems = Array.from(container.querySelectorAll(':scope > .v4-choice-item'));
                    if (choiceItems.length > 0) {
                        const synced = choiceItems.map(function(el, idx) {
                            const tEl = el.querySelector('.v4-checkbox-text, .v4-radio-text');
                            return {
                                text: tEl ? (tEl.innerText || '') : ('\uD56D\uBAA9 ' + (idx + 1)),
                                checked: el.getAttribute('data-checked') !== 'false'
                            };
                        });
                        container.setAttribute('data-items', JSON.stringify(synced));
                    }
                    if (typeof resizeAtomToFitText === 'function') resizeAtomToFitText(s);
                }
            }
        });
        markDirty();

        if (typeof window._getCompStyles === 'function') {
            const firstStyles = window._getCompStyles(targets[0]);
            window.parent.postMessage({
                type: 'BYCHOI_COMP_RESIZED',
                id: targets[0].id,
                w: firstStyles.w,
                h: firstStyles.h,
                boxW: firstStyles.boxW,
                boxH: firstStyles.boxH
            }, '*');
        }
    };

    // [Phase 6 Decoupling] BYCHOI_UPDATE_STEPPER_PROPERTIES, BYCHOI_UPDATE_SELECTBOX_PROPERTIES, BYCHOI_UPDATE_FILEUPLOAD_PROPERTIES moved to vctrl_ui_atoms_inputs.js

    window.v4MessageHandlers['BYCHOI_UPDATE_ATOM_DISABLED'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();
        const disabledStr = d.disabled ? 'true' : 'false';

        targets.forEach(s => {
            const container = s.querySelector('.v4-textbox-container, .v4-textarea-container, .v4-stepper-container, .v4-selectbox-container, .v4-fileupload-container, .v4-datepicker-container, .v4-toggle-container, .v4-accordion-container, .v4-checkbox-container, .v4-radio-container, .v4-searchbar-container, .v4-btn-container') || s;
            s.setAttribute('data-disabled', disabledStr);
            if (container && container !== s) container.setAttribute('data-disabled', disabledStr);

            // Toggle contentEditable on editable cells inside container
            container.querySelectorAll('.v4-editable-cell').forEach(cell => {
                cell.contentEditable = d.disabled ? 'false' : 'true';
            });

            // Toggle button disabled visual style if custom button
            const customBtn = container.querySelector('.v4-custom-btn') || (container.classList.contains('v4-custom-btn') ? container : null);
            if (customBtn) {
                customBtn.style.opacity = d.disabled ? '0.5' : '1';
                customBtn.style.pointerEvents = d.disabled ? 'none' : 'auto';
                customBtn.style.cursor = d.disabled ? 'not-allowed' : 'pointer';
            }
        });

        markDirty();
        if (typeof window._getCompStyles === 'function') {
            notifyParent({
                type: 'BYCHOI_COMP_STYLES_RESPONSE',
                ...window._getCompStyles(targets[0])
            });
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_ALERT_PROPERTIES'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            const container = s.querySelector('.v4-alert-container') || (s.classList.contains('v4-alert-container') ? s : null);
            if (container) {
                const msg = d.messageText !== undefined ? d.messageText : d.alertMessage;
                if (msg !== undefined) {
                    container.setAttribute('data-message', msg);
                    const msgEl = container.querySelector('.v4-alert-message');
                    if (msgEl) msgEl.innerHTML = String(msg).replace(/\\n/g, '<br>');
                }
                const showDesc = d.showDesc !== undefined ? d.showDesc : d.alertShowDesc;
                if (showDesc !== undefined) {
                    const isShow = (showDesc === true || showDesc === 'true');
                    container.setAttribute('data-show-desc', isShow ? 'true' : 'false');
                    const descWrapper = container.querySelector('.v4-alert-desc-wrapper');
                    if (descWrapper) descWrapper.style.display = isShow ? 'flex' : 'none';
                }
                const desc = d.descText !== undefined ? d.descText : d.alertDesc;
                if (desc !== undefined) {
                    container.setAttribute('data-desc', desc);
                    const descBadge = container.querySelector('.v4-alert-desc-badge');
                    if (descBadge) descBadge.innerText = desc;
                }
                const btnCount = d.btnCount !== undefined ? d.btnCount : d.alertBtnCount;
                if (btnCount !== undefined) container.setAttribute('data-btn-count', btnCount);

                const btnText1 = d.btnText1 !== undefined ? d.btnText1 : d.alertBtnText1;
                if (btnText1 !== undefined) {
                    container.setAttribute('data-btn-text-1', btnText1);
                    const btn = container.querySelector('.v4-alert-btn-1');
                    if (btn) btn.innerText = btnText1;
                }
                const btnText2 = d.btnText2 !== undefined ? d.btnText2 : d.alertBtnText2;
                if (btnText2 !== undefined) {
                    container.setAttribute('data-btn-text-2', btnText2);
                    const btn = container.querySelector('.v4-alert-btn-2');
                    if (btn) btn.innerText = btnText2;
                }
                const btnText3 = d.btnText3 !== undefined ? d.btnText3 : d.alertBtnText3;
                if (btnText3 !== undefined) {
                    container.setAttribute('data-btn-text-3', btnText3);
                    const btn = container.querySelector('.v4-alert-btn-3');
                    if (btn) btn.innerText = btnText3;
                }
                const btnStyle1 = d.btnStyle1 !== undefined ? d.btnStyle1 : d.alertBtnStyle1;
                if (btnStyle1 !== undefined) container.setAttribute('data-btn-style-1', btnStyle1);
                const btnStyle2 = d.btnStyle2 !== undefined ? d.btnStyle2 : d.alertBtnStyle2;
                if (btnStyle2 !== undefined) container.setAttribute('data-btn-style-2', btnStyle2);
                const btnStyle3 = d.btnStyle3 !== undefined ? d.btnStyle3 : d.alertBtnStyle3;
                if (btnStyle3 !== undefined) container.setAttribute('data-btn-style-3', btnStyle3);

                const count = parseInt(container.getAttribute('data-btn-count')) || 1;
                const btn1 = container.querySelector('.v4-alert-btn-1');
                const btn2 = container.querySelector('.v4-alert-btn-2');
                const btn3 = container.querySelector('.v4-alert-btn-3');
                if (btn1) {
                    btn1.style.display = count >= 1 ? 'flex' : 'none';
                    btn1.className = 'v4-alert-btn v4-alert-btn-1 style-' + (container.getAttribute('data-btn-style-1') || 'normal');
                }
                if (btn2) {
                    btn2.style.display = count >= 2 ? 'flex' : 'none';
                    btn2.className = 'v4-alert-btn v4-alert-btn-2 style-' + (container.getAttribute('data-btn-style-2') || 'normal');
                }
                if (btn3) {
                    btn3.style.display = count >= 3 ? 'flex' : 'none';
                    btn3.className = 'v4-alert-btn v4-alert-btn-3 style-' + (container.getAttribute('data-btn-style-3') || 'normal');
                }
            }
        });
        if (typeof window.enforceDesignSystem === 'function') window.enforceDesignSystem();
        markDirty();

        if (typeof window._getCompStyles === 'function') {
            window.parent.postMessage({
                type: 'BYCHOI_COMP_SELECTED',
                ...window._getCompStyles(targets[0])
            }, '*');
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_POPUP_PROPERTIES'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            const container = s.querySelector('.v4-popup-container') || (s.classList.contains('v4-popup-container') ? s : null);
            if (!container) return;

            if (d.titleText !== undefined) {
                container.setAttribute('data-title', d.titleText);
                const titleEl = container.querySelector('.v4-popup-title');
                if (titleEl) titleEl.innerText = d.titleText;
            }
            if (d.showClose !== undefined) {
                const isShow = (d.showClose === true || d.showClose === 'true');
                container.setAttribute('data-show-close', isShow ? 'true' : 'false');
                const closeBtn = container.querySelector('.v4-popup-close');
                if (closeBtn) closeBtn.style.display = isShow ? 'flex' : 'none';
            }
            if (d.headerBg !== undefined) {
                container.setAttribute('data-header-bg', d.headerBg);
                const header = container.querySelector('.v4-popup-header');
                if (header) header.style.backgroundColor = d.headerBg;
            }
            if (d.headerColor !== undefined) {
                container.setAttribute('data-header-color', d.headerColor);
                const titleEl = container.querySelector('.v4-popup-title');
                if (titleEl) titleEl.style.color = d.headerColor;
            }
            if (d.bodyBg !== undefined) {
                container.setAttribute('data-body-bg', d.bodyBg);
                container.style.backgroundColor = d.bodyBg;
            }
            if (d.borderColor !== undefined) {
                container.setAttribute('data-border-color', d.borderColor);
                container.style.borderColor = d.borderColor;
                const header = container.querySelector('.v4-popup-header');
                if (header) header.style.borderBottomColor = d.borderColor;
            }
            if (d.borderRadius !== undefined) {
                container.setAttribute('data-border-radius', d.borderRadius);
                container.style.borderRadius = d.borderRadius + 'px';
            }
        });

        markDirty();
        if (typeof window._getCompStyles === 'function' && window.parent) {
            window.parent.postMessage(Object.assign({
                type: 'BYCHOI_COMP_SELECTED'
            }, window._getCompStyles(targets[0])), '*');
        }
    };

    window.v4MessageHandlers['BYCHOI_UPDATE_BUTTON_PROPERTIES'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            const container = s.querySelector('.v4-btn-container') || (s.classList.contains('v4-btn-container') ? s : null);
            if (container) {
                if (d.buttonText !== undefined) {
                    container.setAttribute('data-text', d.buttonText);
                    const btn = container.querySelector('.v4-custom-btn');
                    if (btn) btn.innerText = d.buttonText;
                }
                if (d.buttonStyle !== undefined) {
                    container.setAttribute('data-btn-style', d.buttonStyle);
                    const btn = container.querySelector('.v4-custom-btn');
                    if (btn) btn.className = 'v4-custom-btn style-' + d.buttonStyle;
                }
                if (d.buttonRadius !== undefined) {
                    container.setAttribute('data-btn-radius', d.buttonRadius);
                    const btn = container.querySelector('.v4-custom-btn');
                    if (btn) btn.style.borderRadius = d.buttonRadius + 'px';
                }
                if (d.buttonFontSize !== undefined) {
                    const isStdV2 = !!(s.getAttribute('data-v4-std') === '2' || (s.closest && s.closest('[data-v4-std="2"]')));
                    const fontVal = parseInt(d.buttonFontSize) || (isStdV2 ? 13 : 12);
                    container.setAttribute('data-font-size', fontVal);
                    const btn = container.querySelector('.v4-custom-btn');
                    if (btn) btn.style.setProperty('font-size', fontVal + 'px', 'important');
                }
            }
        });

        if (typeof window.enforceDesignSystem === 'function') window.enforceDesignSystem();
        markDirty();

        if (typeof window._getCompStyles === 'function') {
            window.parent.postMessage({
                type: 'BYCHOI_COMP_SELECTED',
                ...window._getCompStyles(targets[0])
            }, '*');
        }
    };

    window.v4MessageHandlers['BYCHOI_FIT_BUTTON_TO_TEXT'] = function(d) {
        const targets = window._getTargetComponents(d);
        if (targets.length === 0) return;
        if (window.V4UndoManager) window.V4UndoManager.saveState();

        targets.forEach(s => {
            var isStdV2 = !!(s.getAttribute('data-v4-std') === '2' || (s.closest && s.closest('[data-v4-std="2"]')));
            var container = s.querySelector('.v4-btn-container') || (s.classList.contains('v4-btn-container') ? s : null);
            if (!container) return;
            var btn = container.querySelector('.v4-custom-btn');
            var text = (btn ? btn.innerText : '') || container.getAttribute('data-text') || '';
            if (!text || !text.trim()) return;

            var span = document.createElement('span');
            span.style.visibility = 'hidden';
            span.style.position = 'absolute';
            span.style.whiteSpace = 'nowrap';
            span.style.fontSize = (btn ? window.getComputedStyle(btn).fontSize : '') || (isStdV2 ? '13px' : '12px');
            span.style.fontFamily = (btn ? window.getComputedStyle(btn).fontFamily : '') || 'inherit';
            span.style.fontWeight = (btn ? window.getComputedStyle(btn).fontWeight : '') || '400';
            span.innerText = text;
            document.body.appendChild(span);
            var textW = Math.ceil(span.getBoundingClientRect().width);
            document.body.removeChild(span);

            var fitW = Math.max(50, textW + 32);

            s.style.setProperty('width', fitW + 'px', 'important');
            s.style.width = fitW + 'px';
            s.setAttribute('data-resized', 'true');

            if (typeof window.updateHandles === 'function') window.updateHandles(s);
        });

        if (typeof window.enforceDesignSystem === 'function') window.enforceDesignSystem();
        markDirty();

        if (typeof window._getCompStyles === 'function' && window.parent) {
            var first = targets[0];
            var compStyles = window._getCompStyles(first);
            window.parent.postMessage(Object.assign({
                type: 'BYCHOI_COMP_SELECTED'
            }, compStyles), '*');
            window.parent.postMessage({
                type: 'BYCHOI_COMP_RESIZED',
                id: first.id || (compStyles && compStyles.id) || null,
                w: parseFloat(first.style.width) || first.offsetWidth,
                h: compStyles.h || parseFloat(first.style.height) || first.offsetHeight
            }, '*');
        }
    };


    // [Phase 6 Decoupling] BYCHOI_UPDATE_DATEPICKER moved to vctrl_ui_atoms_inputs.js

    window.v4MessageHandlers['BYCHOI_UPDATE_ADMIN_SETTINGS_PROPERTIES'] = function(d) {
        const s = document.querySelector('.bychoi-component.selected'); if (!s) return;
        if (s.style.background && s.style.background !== 'transparent') s.style.background = 'transparent';
        if (s.style.backgroundColor && s.style.backgroundColor !== 'transparent') s.style.backgroundColor = 'transparent';
        const container = s.querySelector('.v4-admin-settings-container') || (s.classList.contains('v4-admin-settings-container') ? s : null);
                    if (container) {
                        if (window.V4UndoManager) window.V4UndoManager.saveState();
        
                        // Update Row Count
                        if (d.rowCount !== undefined) {
                            container.setAttribute('data-row-count', d.rowCount);
                        }
        
                        // Update Row Height
                        if (d.rowHeight !== undefined) {
                            container.setAttribute('data-row-height', d.rowHeight);
                        }
        
                        // Update Label Width
                        if (d.labelWidth !== undefined) {
                            container.setAttribute('data-label-width', d.labelWidth);
                        }
        
                        // Update Specific Row Configuration
                        if (d.rowNum !== undefined) {
                            const rNum = d.rowNum;
                            if (d.label !== undefined) container.setAttribute('data-row' + rNum + '-label', d.label);
                            if (d.cols !== undefined) container.setAttribute('data-row' + rNum + '-cols', d.cols);
                            if (d.ratio !== undefined) container.setAttribute('data-row' + rNum + '-ratio', d.ratio);
                            if (d.rowType !== undefined) container.setAttribute('data-row' + rNum + '-type', d.rowType);
                            if (d.rowSpecificHeight !== undefined) container.setAttribute('data-row' + rNum + '-height', d.rowSpecificHeight);
                            if (d.required !== undefined) container.setAttribute('data-row' + rNum + '-required', String(d.required));
                        }
        
                        // Support Bulk Rows Array (Reordering / Deletion)
                        if (Array.isArray(d.rows)) {
                            d.rows.forEach((rData, idx) => {
                                const rNum = idx + 1;
                                if (rData.label !== undefined) container.setAttribute('data-row' + rNum + '-label', rData.label);
                                if (rData.cols !== undefined) container.setAttribute('data-row' + rNum + '-cols', rData.cols);
                                if (rData.ratio !== undefined) container.setAttribute('data-row' + rNum + '-ratio', rData.ratio);
                                if (rData.type !== undefined) container.setAttribute('data-row' + rNum + '-type', rData.type);
                                if (rData.height !== undefined) container.setAttribute('data-row' + rNum + '-height', rData.height);
                                if (rData.required !== undefined) container.setAttribute('data-row' + rNum + '-required', String(rData.required));
                            });
                            // Clean up trailing unused row attributes if rows count decreased
                            for (let rNum = d.rows.length + 1; rNum <= 20; rNum++) {
                                container.removeAttribute('data-row' + rNum + '-label');
                                container.removeAttribute('data-row' + rNum + '-cols');
                                container.removeAttribute('data-row' + rNum + '-ratio');
                                container.removeAttribute('data-row' + rNum + '-type');
                                container.removeAttribute('data-row' + rNum + '-height');
                                container.removeAttribute('data-row' + rNum + '-required');
                            }
                        }
        
                        // Update Group Header Attributes
                        if (d.showGroupHeader !== undefined) container.setAttribute('data-show-group-header', d.showGroupHeader ? 'true' : 'false');
                        if (d.groupHeaderTitle !== undefined) container.setAttribute('data-group-header-title', d.groupHeaderTitle);
                        if (d.groupHeaderBg !== undefined) container.setAttribute('data-group-header-bg', d.groupHeaderBg);
                        if (d.groupHeaderColor !== undefined) container.setAttribute('data-group-header-color', d.groupHeaderColor);
        
                        const isStdV2 = !!(s.getAttribute('data-v4-std') === '2' || (s.closest && s.closest('[data-v4-std="2"]')) || container.getAttribute('data-v4-std') === '2');
                        const adminBorderCss = isStdV2 ? '1.6px solid #c8c8c8' : '1.6px solid rgb(226, 232, 240)';
                        const adminLabelBg = isStdV2 ? '#f0f0f0' : '#f1f5f9';
                        const adminTextCol = isStdV2 ? '#050505' : 'var(--v4-text-color, #0f172a)';
                        const adminFontSize = isStdV2 ? '13px' : '12px';

                        const hasGroupHeader = container.getAttribute('data-show-group-header') === 'true';
                        const headerHeight = hasGroupHeader ? 40 : 0;
        
                        // Dynamically render Group Header
                        let headerEl = container.querySelector('.v4-admin-group-header');
                        if (hasGroupHeader) {
                            if (!headerEl) {
                                headerEl = document.createElement('div');
                                headerEl.className = 'v4-admin-group-header';
                                container.insertBefore(headerEl, container.firstChild);
                            }
                            const titleText = container.getAttribute('data-group-header-title') || '\uADF8\uB8F9\uBA85';
                            const bgCol = container.getAttribute('data-group-header-bg') || (isStdV2 ? '#f0f0f0' : '#73829c');
                            const textCol = container.getAttribute('data-group-header-color') || (isStdV2 ? '#050505' : '#ffffff');
                            
                            if (headerEl.innerText !== titleText && document.activeElement !== headerEl) {
                                headerEl.innerText = titleText;
                            }
                            headerEl.contentEditable = 'true';
                            headerEl.style.cssText = 'height: 40px; display: flex; align-items: center; padding: 0 16px; font-size: ' + adminFontSize + '; font-weight: 400; font-family: inherit; background: ' + bgCol + '; color: ' + textCol + '; box-sizing: border-box; width: 100%; outline: none; border-bottom: ' + adminBorderCss + '; border-top-left-radius: 6.4px; border-top-right-radius: 6.4px; border-bottom-left-radius: 0px; border-bottom-right-radius: 0px; overflow: hidden; clip-path: inset(0 0 0 0 round 6.4px 6.4px 0 0); -webkit-clip-path: inset(0 0 0 0 round 6.4px 6.4px 0 0); background-clip: padding-box; flex-shrink: 0 !important;';
                            headerEl.setAttribute('data-enforced-bg', bgCol);
                            headerEl.setAttribute('data-enforced-color', textCol);
                            
                            if (!headerEl.dataset.inputBound) {
                                headerEl.dataset.inputBound = 'true';
                                headerEl.oninput = (e) => {
                                    container.setAttribute('data-group-header-title', e.target.innerText);
                                    markDirty();
                                    if (typeof window._getCompStyles === 'function') {
                                        window.parent.postMessage({
                                            type: 'BYCHOI_COMP_SELECTED',
                                            ...window._getCompStyles(s)
                                        }, '*');
                                    }
                                };
                            }
                            if (!headerEl.dataset.focusBound) {
                                headerEl.dataset.focusBound = 'true';
                                headerEl.addEventListener('focus', function() {
                                    var comp = container.closest('.bychoi-component') || s;
                                    notifyParent({
                                        type: 'BYCHOI_QUERY_ITEM_FOCUSED',
                                        compId: comp ? comp.id : null,
                                        isGroupHeader: true,
                                        activeRowIndex: null,
                                        activeColIndex: null
                                    });
                                });
                            }
                        } else {
                            if (headerEl) headerEl.remove();
                        }
        
                        container.style.overflow = 'hidden';
                        container.style.borderRadius = '8px';
                        container.style.isolation = 'isolate';
                        container.style.contain = 'paint';
                        container.style.webkitMaskImage = '-webkit-radial-gradient(white, black)';
                        container.style.maskImage = 'radial-gradient(white, black)';
                        container.style.transform = 'translateZ(0)';
        
                        const totalRows = parseInt(container.getAttribute('data-row-count')) || 1;
                        const globalRowHeight = parseInt(container.getAttribute('data-row-height')) || 44;
                        
                        // Automatically resize component height: sum of specific row heights + headerHeight
                        let newHeight = headerHeight;
                        for (let i = 1; i <= totalRows; i++) {
                            const specificHeight = parseInt(container.getAttribute('data-row' + i + '-height')) || globalRowHeight;
                            newHeight += specificHeight;
                        }
                        s.style.height = newHeight + 'px';
                        if (typeof window.updateHandles === 'function') window.updateHandles(s);
        
                        // Re-render HTML representation of the rows
                        const tableDiv = container.querySelector('.v4-admin-settings-table');
                        if (tableDiv) {
                            tableDiv.style.cssText = 'display: flex; flex-direction: column; width: 100%; flex: 1 !important; height: auto !important;';
                            
                            const needsRebuildRows = (d.rowCount !== undefined || d.rowNum !== undefined || d.rows !== undefined || d.labelWidth !== undefined || d.required !== undefined || d.ratio !== undefined);
                            if (needsRebuildRows) {
                                tableDiv.innerHTML = '';
                                
                                for (let i = 1; i <= totalRows; i++) {
                                    const labelAttr = container.getAttribute('data-row' + i + '-label') || ('\uD56D\uBAA9 ' + i);
                                    const colsAttr = parseInt(container.getAttribute('data-row' + i + '-cols')) || 1;
                                    const ratioAttr = container.getAttribute('data-row' + i + '-ratio') || '1:1';
                                    const typeAttr = container.getAttribute('data-row' + i + '-type') || 'textbox';
                                    const specificHeight = parseInt(container.getAttribute('data-row' + i + '-height')) || globalRowHeight;
                                    const reqRaw = container.getAttribute('data-row' + i + '-required') || '';
                                    const reqArr = reqRaw.split(',').map(v => v.trim() === 'true');
                                    
                                    const isLastRow = (i === totalRows);
                                    const rowBorder = isLastRow ? 'none' : adminBorderCss;
                                    
                                    const rowEl = document.createElement('div');
                                    rowEl.className = 'v4-admin-row';
                                    rowEl.style.cssText = 'display: flex; width: 100%; border-bottom: ' + rowBorder + '; box-sizing: border-box; height: ' + specificHeight + 'px;';
                                    
                                    // Split labels by comma
                                    const labels = labelAttr.split(',').map(l => l.trim());
                                    
                                    for (let c = 0; c < colsAttr; c++) {
                                        const colLabel = labels[c] || (labels[0] + (c > 0 ? ' ' + (c + 1) : ''));
                                        const isColRequired = reqArr[c] === true;
                                        
                                        const labelWidth = container.getAttribute('data-label-width') || '140';
                                        
                                        // Label cell with inline contenteditable editing support
                                        const labelCell = document.createElement('div');
                                        labelCell.className = 'v4-admin-label-cell v4-editable-cell' + (isColRequired ? ' is-required' : '');
                                        labelCell.contentEditable = 'true';
                                        let labelRadius = '';
                                        if (c === 0) {
                                            if (i === 1 && !hasGroupHeader) {
                                                labelRadius = 'border-top-left-radius: 6.4px; ';
                                            } else if (i === totalRows) {
                                                labelRadius = 'border-bottom-left-radius: 6.4px; ';
                                            }
                                        }
                                        labelCell.style.cssText = 'width: ' + labelWidth + 'px; background: ' + adminLabelBg + '; display: flex; align-items: center; padding: 0 16px; font-size: ' + adminFontSize + '; font-weight: 400; color: ' + adminTextCol + '; font-family: inherit; border-right: ' + adminBorderCss + '; ' + labelRadius + 'box-sizing: border-box; flex-shrink: 0; outline: none; cursor: text; user-select: text; -webkit-user-select: text;';
                                        labelCell.innerText = colLabel;
            
                                        if (!labelCell.dataset.inputBound) {
                                            labelCell.dataset.inputBound = 'true';
                                            labelCell.oninput = () => {
                                                const rowLabels = Array.from(rowEl.querySelectorAll('.v4-admin-label-cell')).map(lc => lc.innerText.trim());
                                                container.setAttribute('data-row' + i + '-label', rowLabels.join(', '));
                                                markDirty();
                                                if (typeof window._getCompStyles === 'function') {
                                                    window.parent.postMessage({
                                                        type: 'BYCHOI_COMP_SELECTED',
                                                        ...window._getCompStyles(s)
                                                    }, '*');
                                                }
                                            };
                                        }
                                        if (!labelCell.dataset.focusBound) {
                                            labelCell.dataset.focusBound = 'true';
                                            (function(rowIdx, colIdx) {
                                                labelCell.addEventListener('focus', function() {
                                                    var comp = container.closest('.bychoi-component') || s;
                                                    notifyParent({
                                                        type: 'BYCHOI_QUERY_ITEM_FOCUSED',
                                                        compId: comp ? comp.id : null,
                                                        isGroupHeader: false,
                                                        activeRowIndex: rowIdx,
                                                        activeColIndex: colIdx
                                                    });
                                                });
                                            })(i, c);
                                        }
                                        rowEl.appendChild(labelCell);
                                        
                                        // Content cell with ratio-aware flex width
                                        const contentCell = document.createElement('div');
                                        contentCell.className = 'v4-admin-content-cell';
                                        
                                        let flexStyle = 'flex: 1 1 0%; min-width: 0;';
                                        if (colsAttr === 2) {
                                            if (ratioAttr === '1:2') {
                                                if (c === 0) {
                                                    flexStyle = 'flex: 0 0 calc(100% / 3 - ' + labelWidth + 'px); min-width: 0;';
                                                } else {
                                                    flexStyle = 'flex: 1 1 0%; min-width: 0;';
                                                }
                                            } else if (ratioAttr === '2:1') {
                                                if (c === 0) {
                                                    flexStyle = 'flex: 0 0 calc(200% / 3 - ' + labelWidth + 'px); min-width: 0;';
                                                } else {
                                                    flexStyle = 'flex: 1 1 0%; min-width: 0;';
                                                }
                                            } else if (ratioAttr === '1:3') {
                                                if (c === 0) {
                                                    flexStyle = 'flex: 0 0 calc(100% / 4 - ' + labelWidth + 'px); min-width: 0;';
                                                } else {
                                                    flexStyle = 'flex: 1 1 0%; min-width: 0;';
                                                }
                                            } else if (ratioAttr === '3:1') {
                                                if (c === 0) {
                                                    flexStyle = 'flex: 0 0 calc(300% / 4 - ' + labelWidth + 'px); min-width: 0;';
                                                } else {
                                                    flexStyle = 'flex: 1 1 0%; min-width: 0;';
                                                }
                                            }
                                        }
                                        
                                        let cellStyle = flexStyle + ' display: flex; align-items: center; padding: 0 16px; box-sizing: border-box;';
                                        if (c < colsAttr - 1) {
                                            cellStyle += ' border-right: ' + adminBorderCss + ';';
                                        } else {
                                            cellStyle += ' border-right: 1.6px solid transparent;';
                                        }
                                        contentCell.style.cssText = cellStyle;
                                        contentCell.innerHTML = '';
                                        rowEl.appendChild(contentCell);
                                    }
                                    tableDiv.appendChild(rowEl);
                                }
                            } else {
                                const rows = tableDiv.querySelectorAll('.v4-admin-row');
                                rows.forEach((r, idx) => {
                                    r.style.borderBottom = (idx === rows.length - 1) ? 'none' : adminBorderCss;
                                    const firstLabel = r.querySelector('.v4-admin-label-cell');
                                    if (firstLabel) {
                                        if (idx === 0) {
                                            firstLabel.style.borderTopLeftRadius = hasGroupHeader ? '0px' : '6.4px';
                                        }
                                        if (idx === rows.length - 1) {
                                            firstLabel.style.borderBottomLeftRadius = '6.4px';
                                        }
                                    }
                                });
                            }
                        }
        
                        // Remove any legacy Action Bar
                        let actionEl = container.querySelector('.v4-admin-action-bar');
                        if (actionEl) actionEl.remove();
                        container.removeAttribute('data-show-action-bar');
                        container.removeAttribute('data-action-align');
                        
                        if (typeof window.enforceDesignSystem === 'function') window.enforceDesignSystem();
                        markDirty();
        
                        // Notify parent about the updated selection properties
                        if (typeof window._getCompStyles === 'function') {
                            window.parent.postMessage({
                                type: 'BYCHOI_COMP_SELECTED',
                                ...window._getCompStyles(s)
                            }, '*');
                        }
                    }
    };


    // [Phase 6 Decoupling] BYCHOI_UPDATE_TEXTBOX_PROPERTIES, BYCHOI_UPDATE_TOGGLE_PROPERTIES, BYCHOI_UPDATE_SEARCHBAR_PROPERTIES moved to vctrl_ui_atoms_inputs.js
    // [Phase 3 Decoupling] BYCHOI_UPDATE_CURSOR_PROPERTIES moved to vctrl_ui_atoms_cursor.js

})();
`;
