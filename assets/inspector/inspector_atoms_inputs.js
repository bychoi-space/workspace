/**
 * assets/inspector/inspector_atoms_inputs.js
 * Domain Inspector Module: Form Input Atoms (Checkbox/Radio, Textbox/Textarea, SearchBar, DatePicker)
 * Split from inspector_atoms.js for Single Responsibility & modularity.
 */
(function() {
    console.log("[Inspector Atoms Inputs] Domain module loaded.");

    const highlightActive = window.highlightActive;
    const shared = window.InspectorAtomsShared || {};
    const notifyIframe = shared.notifyIframe || window.notifyIframe;
    const syncAtomColor = shared.syncAtomColor || function() {};
    const syncDisabled = shared.syncDisabled || function() {};

    // --- Multi-Option Checkbox & Radio State & Renderer ---
    const _choiceState = {
        compId: null,
        isRadio: false,
        textEnabled: true,
        items: [{ text: 'TEXT', checked: true }]
    };

    const _escapeAttrVal = function(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    };

    const _renderChoiceItemsListUI = function() {
        const listContainer = document.getElementById('choice-items-list-container');
        if (!listContainer) return;
        const activeEl = document.activeElement;
        const isTypingRow = activeEl && listContainer.contains(activeEl) && activeEl.classList.contains('choice-item-label-input');
        if (isTypingRow) return;

        const isRadio = !!_choiceState.isRadio;
        const items = _choiceState.items || [];
        const canDelete = items.length > 1;

        listContainer.innerHTML = items.map(function(item, idx) {
            const checked = !!(item && item.checked !== false);
            const labelVal = _escapeAttrVal(item && item.text !== undefined ? item.text : ('항목 ' + (idx + 1)));
            const toggleTitle = isRadio
                ? (checked ? '클릭 시 선택 해제' : '활성 라디오 항목으로 선택')
                : (checked ? '활성 상태 (클릭 시 비활성)' : '비활성 상태 (클릭 시 활성)');
            const indicatorInner = isRadio
                ? '<span class="v4-choice-radio-dot"></span>'
                : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            const delBtnHtml = canDelete
                ? '<button type="button" class="v4-choice-del-btn" data-index="' + idx + '" title="항목 삭제">&times;</button>'
                : '';
            return '<div class="v4-choice-item-row' + (checked ? ' is-checked' : '') + '" data-index="' + idx + '">' +
                '<button type="button" class="v4-choice-toggle-btn' + (isRadio ? ' is-radio' : '') + (checked ? ' is-checked' : '') + '" data-index="' + idx + '" title="' + toggleTitle + '" aria-pressed="' + (checked ? 'true' : 'false') + '">' +
                    indicatorInner +
                '</button>' +
                '<span class="v4-choice-index-num">' + (idx + 1) + '</span>' +
                '<input type="text" class="v4-prop-input-base choice-item-label-input" data-index="' + idx + '" value="' + labelVal + '" placeholder="항목 ' + (idx + 1) + '">' +
                delBtnHtml +
            '</div>';
        }).join('');
    };

    const _syncChoiceModeVisibility = function() {
        const count = Math.max(1, (_choiceState.items && _choiceState.items.length) || 1);
        const isMulti = count > 1;
        const badge = document.getElementById('choice-count-badge');
        if (badge) badge.textContent = count + (count === 1 ? ' ITEM' : ' ITEMS');

        const countInp = document.getElementById('prop-choice-item-count');
        if (countInp && document.activeElement !== countInp) {
            countInp.value = count;
        }

        const singleControls = document.getElementById('choice-single-controls');
        const multiControls = document.getElementById('choice-multi-controls');
        if (singleControls) singleControls.style.display = isMulti ? 'none' : 'block';
        if (multiControls) multiControls.style.display = isMulti ? 'block' : 'none';

        const multiTitle = document.getElementById('lbl-choice-multi-title');
        if (multiTitle) {
            multiTitle.textContent = _choiceState.isRadio ? '라디오 옵션 설정 (선택 & 명칭)' : '체크박스 옵션 설정 (체크 & 명칭)';
        }
        const checkAllBtn = document.getElementById('btn-choice-check-all');
        if (checkAllBtn) {
            checkAllBtn.style.display = _choiceState.isRadio ? 'none' : 'inline-flex';
        }

        const textContentGroup = document.getElementById('atom-text-content-group');
        if (textContentGroup) {
            textContentGroup.style.opacity = _choiceState.textEnabled ? '1' : '0.5';
        }
        const listContainer = document.getElementById('choice-items-list-container');
        if (listContainer) {
            listContainer.classList.toggle('is-text-hidden', !_choiceState.textEnabled);
        }

        if (isMulti) {
            _renderChoiceItemsListUI();
        }
    };

    // --- Checkbox & Radio Component Sync ---
    const syncCheckboxRadio = function(comp) {
        if (!comp) return;
        _choiceState.compId = comp.id || null;
        _choiceState.isRadio = !!comp.isRadio;
        _choiceState.textEnabled = comp.textEnabled !== false;

        if (Array.isArray(comp.choiceItems) && comp.choiceItems.length > 0) {
            _choiceState.items = comp.choiceItems.map(function(it, idx) {
                return {
                    text: (it && it.text !== undefined) ? String(it.text) : ('항목 ' + (idx + 1)),
                    checked: !!(it && it.checked !== false)
                };
            });
        } else {
            _choiceState.items = [{
                text: comp.checkboxText !== undefined ? String(comp.checkboxText) : 'TEXT',
                checked: comp.checked !== false
            }];
        }

        const activeY = document.getElementById('btn-atom-active-y');
        const activeN = document.getElementById('btn-atom-active-n');
        const textY = document.getElementById('btn-atom-text-y');
        const textN = document.getElementById('btn-atom-text-n');

        const singleChecked = _choiceState.items[0] ? _choiceState.items[0].checked : (comp.checked === true);
        if (activeY && activeN) {
            highlightActive(activeY, singleChecked === true);
            highlightActive(activeN, singleChecked === false);
        }
        if (textY && textN) {
            highlightActive(textY, _choiceState.textEnabled === true);
            highlightActive(textN, _choiceState.textEnabled === false);
        }

        const s = comp.currentStyles || {};
        syncAtomColor('atom-bg-color', 'atom-bg-wrapper', s.bg, s.isBgTransparent);
        syncAtomColor('atom-border-color', 'atom-border-wrapper', s.border, s.isBorderTransparent);

        const textInp = document.getElementById('prop-atom-text-content');
        const firstText = _choiceState.items[0] ? _choiceState.items[0].text : comp.checkboxText;
        if (textInp && firstText !== undefined && document.activeElement !== textInp) {
            textInp.value = firstText;
        }

        const wIconInp = document.getElementById('prop-width-icon');
        const hIconInp = document.getElementById('prop-height-icon');
        if (wIconInp && document.activeElement !== wIconInp) {
            wIconInp.value = Math.round(comp.boxW !== undefined ? comp.boxW : 20);
        }
        if (hIconInp && document.activeElement !== hIconInp) {
            hIconInp.value = Math.round(comp.boxH !== undefined ? comp.boxH : 20);
        }

        _syncChoiceModeVisibility();
        syncDisabled(comp);
    };

    // --- Textbox & Textarea Component Sync ---
    const syncTextboxTextarea = function(comp) {
        if (!comp) return;
        const activeY = document.getElementById('btn-input-counter-y');
        const activeN = document.getElementById('btn-input-counter-n');

        if (activeY && activeN) {
            highlightActive(activeY, comp.showCounter === true);
            highlightActive(activeN, comp.showCounter === false);
        }

        const phInput = document.getElementById('prop-input-placeholder');
        if (phInput && document.activeElement !== phInput && comp.placeholderText !== undefined) {
            phInput.value = comp.placeholderText;
        }

        const mlInput = document.getElementById('prop-input-maxlength');
        const mlTxt = document.getElementById('txt-input-maxlength');
        if (mlInput && document.activeElement !== mlInput && comp.maxLength !== undefined) {
            mlInput.value = comp.maxLength;
            if (mlTxt) mlTxt.innerText = comp.maxLength;
        }

        const s = comp.currentStyles || {};
        syncAtomColor('input-bg-color', 'input-bg-wrapper', s.bg, s.isBgTransparent);
        syncAtomColor('input-border-color', 'input-border-wrapper', s.border, s.isBorderTransparent);

        const fsInput = document.getElementById('prop-input-fontsize');
        if (fsInput && document.activeElement !== fsInput && s.fontSize !== undefined) {
            fsInput.value = s.fontSize;
        }
        const ffInput = document.getElementById('prop-input-fontfamily');
        if (ffInput && s.fontFamily !== undefined) {
            const normalizedFont = s.fontFamily.replace(/['"]/g, '');
            let matched = false;
            for (let i = 0; i < ffInput.options.length; i++) {
                const optVal = ffInput.options[i].value.replace(/['"]/g, '');
                if (optVal === normalizedFont) {
                    ffInput.selectedIndex = i;
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                ffInput.value = 'inherit';
            }
        }
        syncDisabled(comp);
    };

    // --- SearchBar Component Sync ---
    const syncSearchBar = function(comp) {
        if (!comp) return;
        const phInput = document.getElementById('prop-searchbar-placeholder');
        if (phInput && document.activeElement !== phInput && comp.searchbarPlaceholder !== undefined) {
            phInput.value = comp.searchbarPlaceholder;
        }

        const s = comp.currentStyles || {};
        const fsInput = document.getElementById('prop-searchbar-fontsize');
        if (fsInput && document.activeElement !== fsInput && s.fontSize !== undefined) {
            fsInput.value = s.fontSize;
        }
        syncDisabled(comp);
    };

    // --- DatePicker Component Sync ---
    const syncDatePicker = function(comp) {
        if (!comp) return;
        const btnModeSimple = document.getElementById('btn-dp-mode-simple');
        const btnModeDetailed = document.getElementById('btn-dp-mode-detailed');
        const mode = comp.dpMode || 'simple';
        highlightActive(btnModeSimple, mode === 'simple');
        highlightActive(btnModeDetailed, mode === 'detailed');

        const timeWrapper = document.getElementById('dp-time-inputs-wrapper');
        const presetsToggleWrapper = document.getElementById('dp-presets-toggle-wrapper');
        const showEndToggleWrapper = document.getElementById('dp-show-end-toggle-wrapper');
        const defaultPresetWrapper = document.getElementById('dp-default-preset-wrapper');

        if (timeWrapper) timeWrapper.style.display = mode === 'detailed' ? 'block' : 'none';
        if (presetsToggleWrapper) presetsToggleWrapper.style.display = mode === 'detailed' ? 'none' : 'block';
        if (showEndToggleWrapper) showEndToggleWrapper.style.display = 'block';
        if (defaultPresetWrapper) defaultPresetWrapper.style.display = mode === 'detailed' ? 'none' : 'block';

        const presetsY = document.getElementById('btn-dp-presets-y');
        const presetsN = document.getElementById('btn-dp-presets-n');
        const showPresets = comp.dpShowPresets !== false;
        highlightActive(presetsY, showPresets);
        highlightActive(presetsN, !showPresets);

        const showEndY = document.getElementById('btn-dp-show-end-y');
        const showEndN = document.getElementById('btn-dp-show-end-n');
        const showEndDate = comp.dpShowEndDate !== false;
        highlightActive(showEndY, showEndDate);
        highlightActive(showEndN, !showEndDate);

        const presetKeys = ['none', '1D', '1W', '1M', '6M', 'all'];
        const currentPreset = comp.dpDefaultPreset || 'none';
        presetKeys.forEach(function(key) {
            const btn = document.getElementById('btn-dp-default-' + key);
            highlightActive(btn, key === currentPreset);
        });

        const startInput = document.getElementById('prop-dp-start-date');
        const endInput = document.getElementById('prop-dp-end-date');
        if (startInput && comp.dpStartDate !== undefined && document.activeElement !== startInput) {
            startInput.value = comp.dpStartDate || '';
        }
        if (endInput && comp.dpEndDate !== undefined && document.activeElement !== endInput) {
            endInput.value = comp.dpEndDate || '';
        }

        const startTimeInput = document.getElementById('prop-dp-start-time');
        const endTimeInput = document.getElementById('prop-dp-end-time');
        if (startTimeInput && comp.dpStartTime !== undefined && document.activeElement !== startTimeInput) {
            startTimeInput.value = comp.dpStartTime || '';
        }
        if (endTimeInput && comp.dpEndTime !== undefined && document.activeElement !== endTimeInput) {
            endTimeInput.value = comp.dpEndTime || '';
        }
        syncDisabled(comp);
    };

    // --- Checkbox & Radio Events ---
    let _choiceDelegationBound = false;
    const _applyChoiceCountChange = function(rawCount) {
        const nextCount = Math.max(1, Math.min(20, parseInt(rawCount, 10) || 1));
        const nextItems = (_choiceState.items || []).map(function(it) {
            return { text: it.text, checked: it.checked };
        });
        if (nextCount > 1 && nextItems.length === 1 && nextItems[0].text === 'TEXT') {
            nextItems[0].text = '항목 1';
        }
        while (nextItems.length < nextCount) {
            nextItems.push({
                text: '항목 ' + (nextItems.length + 1),
                checked: false
            });
        }
        if (nextItems.length > nextCount) {
            nextItems.length = nextCount;
        }
        if (_choiceState.isRadio) {
            let hasChecked = false;
            nextItems.forEach(function(it) {
                if (it.checked) {
                    if (!hasChecked) hasChecked = true;
                    else it.checked = false;
                }
            });
        }
        _choiceState.items = nextItems;
        _syncChoiceModeVisibility();
        const textInp = document.getElementById('prop-atom-text-content');
        if (textInp && nextItems[0]) textInp.value = nextItems[0].text;
        const activeY = document.getElementById('btn-atom-active-y');
        const activeN = document.getElementById('btn-atom-active-n');
        if (activeY && activeN && nextItems[0]) {
            highlightActive(activeY, nextItems[0].checked === true);
            highlightActive(activeN, nextItems[0].checked === false);
        }
        notifyIframe({
            type: 'BYCHOI_UPDATE_CHOICE_ITEMS',
            items: nextItems,
            itemGap: 10
        });
    };

    const initCheckboxRadioEvents = function() {
        const activeY = document.getElementById('btn-atom-active-y');
        const activeN = document.getElementById('btn-atom-active-n');
        const textY = document.getElementById('btn-atom-text-y');
        const textN = document.getElementById('btn-atom-text-n');

        if (activeY) {
            activeY.onclick = function() {
                highlightActive(activeY, true);
                highlightActive(activeN, false);
                if (_choiceState.items[0]) _choiceState.items[0].checked = true;
                notifyIframe({ type: 'BYCHOI_UPDATE_ATOM_STATE', checked: true });
            };
        }
        if (activeN) {
            activeN.onclick = function() {
                highlightActive(activeN, true);
                highlightActive(activeY, false);
                if (_choiceState.items[0]) _choiceState.items[0].checked = false;
                notifyIframe({ type: 'BYCHOI_UPDATE_ATOM_STATE', checked: false });
            };
        }
        if (textY) {
            textY.onclick = function() {
                highlightActive(textY, true);
                highlightActive(textN, false);
                _choiceState.textEnabled = true;
                _syncChoiceModeVisibility();
                notifyIframe({ type: 'BYCHOI_UPDATE_ATOM_TEXT_ENABLED', enabled: true });
            };
        }
        if (textN) {
            textN.onclick = function() {
                highlightActive(textN, true);
                highlightActive(textY, false);
                _choiceState.textEnabled = false;
                _syncChoiceModeVisibility();
                notifyIframe({ type: 'BYCHOI_UPDATE_ATOM_TEXT_ENABLED', enabled: false });
            };
        }

        const labelTextInp = document.getElementById('prop-atom-text-content');
        if (labelTextInp) {
            labelTextInp.oninput = function() {
                if (_choiceState.items[0]) _choiceState.items[0].text = this.value;
                notifyIframe({ type: 'BYCHOI_UPDATE_ATOM_LABEL_TEXT', text: this.value });
            };
        }

        const widthIconInp = document.getElementById('prop-width-icon');
        const heightIconInp = document.getElementById('prop-height-icon');

        if (widthIconInp) {
            widthIconInp.oninput = function() {
                const val = parseInt(this.value);
                if (!isNaN(val) && val > 0) {
                    notifyIframe({
                        type: 'BYCHOI_UPDATE_ATOM_ICON_SIZE',
                        width: val,
                        height: heightIconInp ? (parseInt(heightIconInp.value) || val) : val
                    });
                }
            };
        }
        if (heightIconInp) {
            heightIconInp.oninput = function() {
                const val = parseInt(this.value);
                if (!isNaN(val) && val > 0) {
                    notifyIframe({
                        type: 'BYCHOI_UPDATE_ATOM_ICON_SIZE',
                        width: widthIconInp ? (parseInt(widthIconInp.value) || val) : val,
                        height: val
                    });
                }
            };
        }

        if (!_choiceDelegationBound) {
            _choiceDelegationBound = true;

            document.addEventListener('click', function(e) {
                const decBtn = e.target && e.target.closest ? e.target.closest('#btn-choice-count-dec') : null;
                if (decBtn) {
                    const cur = Math.max(1, (_choiceState.items && _choiceState.items.length) || 1);
                    if (cur > 1) _applyChoiceCountChange(cur - 1);
                    return;
                }
                const incBtn = e.target && e.target.closest ? e.target.closest('#btn-choice-count-inc') : null;
                if (incBtn) {
                    const cur = Math.max(1, (_choiceState.items && _choiceState.items.length) || 1);
                    if (cur < 20) _applyChoiceCountChange(cur + 1);
                    return;
                }
                const checkAllBtn = e.target && e.target.closest ? e.target.closest('#btn-choice-check-all') : null;
                if (checkAllBtn) {
                    if (_choiceState.isRadio) return;
                    _choiceState.items = (_choiceState.items || []).map(function(it) {
                        return { text: it.text, checked: true };
                    });
                    _renderChoiceItemsListUI();
                    notifyIframe({ type: 'BYCHOI_UPDATE_CHOICE_ITEMS', items: _choiceState.items, itemGap: 10 });
                    return;
                }
                const uncheckAllBtn = e.target && e.target.closest ? e.target.closest('#btn-choice-uncheck-all') : null;
                if (uncheckAllBtn) {
                    _choiceState.items = (_choiceState.items || []).map(function(it) {
                        return { text: it.text, checked: false };
                    });
                    _renderChoiceItemsListUI();
                    notifyIframe({ type: 'BYCHOI_UPDATE_CHOICE_ITEMS', items: _choiceState.items, itemGap: 10 });
                    return;
                }
                const toggleBtn = e.target && e.target.closest ? e.target.closest('.v4-choice-toggle-btn') : null;
                if (toggleBtn) {
                    const idx = parseInt(toggleBtn.getAttribute('data-index'), 10);
                    if (isNaN(idx) || !_choiceState.items[idx]) return;
                    if (_choiceState.isRadio) {
                        const wasChecked = !!_choiceState.items[idx].checked;
                        _choiceState.items = _choiceState.items.map(function(it, i) {
                            return {
                                text: it.text,
                                checked: (i === idx) ? !wasChecked : false
                            };
                        });
                    } else {
                        _choiceState.items[idx].checked = !_choiceState.items[idx].checked;
                    }
                    _renderChoiceItemsListUI();
                    notifyIframe({ type: 'BYCHOI_UPDATE_CHOICE_ITEMS', items: _choiceState.items, itemGap: 10 });
                    return;
                }
                const delBtn = e.target && e.target.closest ? e.target.closest('.v4-choice-del-btn') : null;
                if (delBtn) {
                    const idx = parseInt(delBtn.getAttribute('data-index'), 10);
                    if (isNaN(idx) || !_choiceState.items || _choiceState.items.length <= 1) return;
                    _choiceState.items.splice(idx, 1);
                    _syncChoiceModeVisibility();
                    const textInp = document.getElementById('prop-atom-text-content');
                    if (textInp && _choiceState.items[0]) textInp.value = _choiceState.items[0].text;
                    notifyIframe({ type: 'BYCHOI_UPDATE_CHOICE_ITEMS', items: _choiceState.items, itemGap: 10 });
                }
            });

            document.addEventListener('change', function(e) {
                if (e.target && e.target.id === 'prop-choice-item-count') {
                    _applyChoiceCountChange(e.target.value);
                }
            });

            let _labelTypingUndoSaved = false;
            document.addEventListener('focusin', function(e) {
                if (e.target && e.target.classList && e.target.classList.contains('choice-item-label-input')) {
                    _labelTypingUndoSaved = false;
                }
            });

            document.addEventListener('input', function(e) {
                if (e.target && e.target.classList && e.target.classList.contains('choice-item-label-input')) {
                    const idx = parseInt(e.target.getAttribute('data-index'), 10);
                    if (isNaN(idx) || !_choiceState.items[idx]) return;
                    _choiceState.items[idx].text = e.target.value;
                    if (idx === 0) {
                        const singleInp = document.getElementById('prop-atom-text-content');
                        if (singleInp && document.activeElement !== singleInp) singleInp.value = e.target.value;
                    }
                    const skipUndo = _labelTypingUndoSaved;
                    _labelTypingUndoSaved = true;
                    notifyIframe({
                        type: 'BYCHOI_UPDATE_CHOICE_ITEMS',
                        items: _choiceState.items,
                        itemGap: 10,
                        skipUndo: skipUndo,
                        silentSelection: true
                    });
                }
            });

            if (window.MessageHub && typeof window.MessageHub.subscribe === 'function') {
                window.MessageHub.subscribe('BYCHOI_CHOICE_ITEMS_SYNC', function(data) {
                    if (!data) return;
                    const activeId = (window.state && (window.state.editingIndex || (window.state.selectedComponent && window.state.selectedComponent.id))) || window.activeCompId || _choiceState.compId;
                    if (data.id && activeId && String(data.id) !== String(activeId)) return;

                    if (Array.isArray(data.choiceItems) && data.choiceItems.length > 0) {
                        _choiceState.items = data.choiceItems.map(function(it, idx) {
                            return {
                                text: (it && it.text !== undefined) ? String(it.text) : ('항목 ' + (idx + 1)),
                                checked: !!(it && it.checked !== false)
                            };
                        });
                        const listContainer = document.getElementById('choice-items-list-container');
                        if (listContainer) {
                            _choiceState.items.forEach(function(it, idx) {
                                const inp = listContainer.querySelector('.choice-item-label-input[data-index="' + idx + '"]');
                                if (inp && document.activeElement !== inp) {
                                    inp.value = it.text;
                                }
                            });
                        }
                    } else if (data.checkboxText !== undefined && _choiceState.items[0]) {
                        _choiceState.items[0].text = data.checkboxText;
                    }

                    const singleInp = document.getElementById('prop-atom-text-content');
                    if (singleInp && document.activeElement !== singleInp && _choiceState.items[0]) {
                        singleInp.value = _choiceState.items[0].text;
                    }
                    if (data.w !== undefined) {
                        document.querySelectorAll('.v4-prop-input[data-prop="width"]').forEach(function(inp) {
                            if (inp.id !== 'prop-width-icon' && document.activeElement !== inp) inp.value = Math.round(data.w);
                        });
                    }
                    if (data.h !== undefined) {
                        document.querySelectorAll('.v4-prop-input[data-prop="height"]').forEach(function(inp) {
                            if (inp.id !== 'prop-height-icon' && document.activeElement !== inp) inp.value = Math.round(data.h);
                        });
                    }
                });
            }
        }
    };
    initCheckboxRadioEvents();

    // --- Textbox & Textarea Events ---
    const initTextboxTextareaEvents = function() {
        const phInput = document.getElementById('prop-input-placeholder');
        if (phInput) {
            phInput.oninput = function() {
                notifyIframe({ type: 'BYCHOI_UPDATE_TEXTBOX_PROPERTIES', placeholderText: phInput.value });
            };
        }

        const mlInput = document.getElementById('prop-input-maxlength');
        if (mlInput) {
            mlInput.oninput = function() {
                let val = parseInt(mlInput.value);
                if (isNaN(val) || val < 1) val = 1;
                const txt = document.getElementById('txt-input-maxlength');
                if (txt) txt.innerText = val;
                notifyIframe({ type: 'BYCHOI_UPDATE_TEXTBOX_PROPERTIES', maxLength: val });
            };
        }

        const counterY = document.getElementById('btn-input-counter-y');
        const counterN = document.getElementById('btn-input-counter-n');

        if (counterY) {
            counterY.onclick = function() {
                highlightActive(counterY, true);
                highlightActive(counterN, false);
                notifyIframe({ type: 'BYCHOI_UPDATE_TEXTBOX_PROPERTIES', showCounter: true });
            };
        }
        if (counterN) {
            counterN.onclick = function() {
                highlightActive(counterN, true);
                highlightActive(counterY, false);
                notifyIframe({ type: 'BYCHOI_UPDATE_TEXTBOX_PROPERTIES', showCounter: false });
            };
        }

        const fsInput = document.getElementById('prop-input-fontsize');
        if (fsInput) {
            fsInput.oninput = function() {
                let val = parseInt(fsInput.value);
                if (isNaN(val) || val < 1) val = 12;
                notifyIframe({ type: 'BYCHOI_UPDATE_TEXTBOX_PROPERTIES', fontSize: val });
            };
        }

        const ffInput = document.getElementById('prop-input-fontfamily');
        if (ffInput) {
            ffInput.onchange = function() {
                notifyIframe({ type: 'BYCHOI_UPDATE_TEXTBOX_PROPERTIES', fontFamily: ffInput.value });
            };
        }
    };
    initTextboxTextareaEvents();

    // --- SearchBar Events ---
    const initSearchBarEvents = function() {
        const phInput = document.getElementById('prop-searchbar-placeholder');
        if (phInput) {
            phInput.oninput = function() {
                notifyIframe({ type: 'BYCHOI_UPDATE_SEARCHBAR_PROPERTIES', placeholderText: phInput.value });
            };
        }

        const fsInput = document.getElementById('prop-searchbar-fontsize');
        if (fsInput) {
            fsInput.oninput = function() {
                notifyIframe({ type: 'BYCHOI_UPDATE_SEARCHBAR_PROPERTIES', fontSize: parseInt(fsInput.value) });
            };
        }
    };
    initSearchBarEvents();

    // --- DatePicker Events (Decomposed into Toggles/Mode & Date/Time Inputs) ---
    const _bindDatePickerModeAndToggles = function() {
        const presetsY = document.getElementById('btn-dp-presets-y');
        const presetsN = document.getElementById('btn-dp-presets-n');
        if (presetsY) {
            presetsY.onclick = function() {
                highlightActive(presetsY, true);
                highlightActive(presetsN, false);
                notifyIframe({ type: 'BYCHOI_UPDATE_DATEPICKER', showPresets: true });
            };
        }
        if (presetsN) {
            presetsN.onclick = function() {
                highlightActive(presetsN, true);
                highlightActive(presetsY, false);
                notifyIframe({ type: 'BYCHOI_UPDATE_DATEPICKER', showPresets: false });
            };
        }

        const showEndY = document.getElementById('btn-dp-show-end-y');
        const showEndN = document.getElementById('btn-dp-show-end-n');
        if (showEndY) {
            showEndY.onclick = function() {
                highlightActive(showEndY, true);
                highlightActive(showEndN, false);
                notifyIframe({ type: 'BYCHOI_UPDATE_DATEPICKER', showEndDate: true });
            };
        }
        if (showEndN) {
            showEndN.onclick = function() {
                highlightActive(showEndN, true);
                highlightActive(showEndY, false);
                notifyIframe({ type: 'BYCHOI_UPDATE_DATEPICKER', showEndDate: false });
            };
        }

        const presetKeys = ['none', '1D', '1W', '1M', '6M', 'all'];
        presetKeys.forEach(function(key) {
            const btn = document.getElementById('btn-dp-default-' + key);
            if (btn) {
                btn.onclick = function() {
                    presetKeys.forEach(function(k) {
                        const b = document.getElementById('btn-dp-default-' + k);
                        highlightActive(b, k === key);
                    });
                    notifyIframe({ type: 'BYCHOI_UPDATE_DATEPICKER', defaultPreset: key });
                };
            }
        });

        const modeSimpleBtn = document.getElementById('btn-dp-mode-simple');
        const modeDetailedBtn = document.getElementById('btn-dp-mode-detailed');
        const timeInputsWrapper = document.getElementById('dp-time-inputs-wrapper');
        const presetsToggleWrapper = document.getElementById('dp-presets-toggle-wrapper');
        const showEndToggleWrapper = document.getElementById('dp-show-end-toggle-wrapper');
        const defaultPresetWrapper = document.getElementById('dp-default-preset-wrapper');

        if (modeSimpleBtn) {
            modeSimpleBtn.onclick = function() {
                highlightActive(modeSimpleBtn, true);
                highlightActive(modeDetailedBtn, false);
                if (timeInputsWrapper) timeInputsWrapper.style.display = 'none';
                if (presetsToggleWrapper) presetsToggleWrapper.style.display = 'block';
                if (showEndToggleWrapper) showEndToggleWrapper.style.display = 'block';
                if (defaultPresetWrapper) defaultPresetWrapper.style.display = 'block';
                notifyIframe({ type: 'BYCHOI_UPDATE_DATEPICKER', mode: 'simple' });
            };
        }
        if (modeDetailedBtn) {
            modeDetailedBtn.onclick = function() {
                highlightActive(modeDetailedBtn, true);
                highlightActive(modeSimpleBtn, false);
                if (timeInputsWrapper) timeInputsWrapper.style.display = 'block';
                if (presetsToggleWrapper) presetsToggleWrapper.style.display = 'none';
                if (showEndToggleWrapper) showEndToggleWrapper.style.display = 'block';
                if (defaultPresetWrapper) defaultPresetWrapper.style.display = 'none';
                notifyIframe({ type: 'BYCHOI_UPDATE_DATEPICKER', mode: 'detailed' });
            };
        }
    };

    const _bindDatePickerDateTimeInputs = function() {
        const formatSlashDate = function(value) {
            let val = value.replace(/[^0-9]/g, '');
            let formatted = '';
            if (val.length > 0) {
                formatted += val.substring(0, 4);
                if (val.length > 4) {
                    formatted += '/' + val.substring(4, 6);
                    if (val.length > 6) formatted += '/' + val.substring(6, 8);
                }
            }
            return formatted;
        };

        const formatColonTime = function(value) {
            let val = value.replace(/[^0-9]/g, '');
            let formatted = '';
            if (val.length > 0) {
                formatted += val.substring(0, 2);
                if (val.length > 2) {
                    formatted += ':' + val.substring(2, 4);
                    if (val.length > 4) formatted += ':' + val.substring(4, 6);
                }
            }
            return formatted;
        };

        const bindFormattedInput = function(id, propName, formatter) {
            const inp = document.getElementById(id);
            if (inp && !inp._dpInputBound) {
                inp._dpInputBound = true;
                inp.addEventListener('input', function(e) {
                    if (e.inputType !== 'deleteContentBackward') {
                        this.value = formatter(this.value);
                    }
                    const payload = { type: 'BYCHOI_UPDATE_DATEPICKER' };
                    payload[propName] = this.value;
                    notifyIframe(payload);
                });
            }
        };

        bindFormattedInput('prop-dp-start-date', 'startDate', formatSlashDate);
        bindFormattedInput('prop-dp-end-date', 'endDate', formatSlashDate);
        bindFormattedInput('prop-dp-start-time', 'startTime', formatColonTime);
        bindFormattedInput('prop-dp-end-time', 'endTime', formatColonTime);
    };

    const initDatePickerEvents = function() {
        _bindDatePickerModeAndToggles();
        _bindDatePickerDateTimeInputs();
    };
    initDatePickerEvents();

    window.syncAccordionSubItemInputs = function(texts) {
        if (window.InspectorAccordion && typeof window.InspectorAccordion.syncSubItemInputs === 'function') {
            window.InspectorAccordion.syncSubItemInputs(texts);
        }
    };

    window.syncAccordionHierarchyInputs = function(hierarchy) {
        if (window.InspectorAccordion && typeof window.InspectorAccordion.syncHierarchyInputs === 'function') {
            window.InspectorAccordion.syncHierarchyInputs(hierarchy);
        }
    };

    window.InspectorAtoms = Object.assign(window.InspectorAtoms || {}, {
        syncCheckboxRadio: syncCheckboxRadio,
        syncTextboxTextarea: syncTextboxTextarea,
        syncSearchBar: syncSearchBar,
        syncDatePicker: syncDatePicker,
        bindCheckboxRadioEvents: initCheckboxRadioEvents,
        bindTextboxTextareaEvents: initTextboxTextareaEvents,
        bindSearchBarEvents: initSearchBarEvents,
        bindDatePickerEvents: initDatePickerEvents
    });

    window.initCheckboxRadioEvents = initCheckboxRadioEvents;
    window.initTextboxTextareaEvents = initTextboxTextareaEvents;
    window.initSearchbarEvents = initSearchBarEvents;
    window.initDatePickerEvents = initDatePickerEvents;
})();
