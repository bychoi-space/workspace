// --- Iframe Component Style Extractor Module ---
if (!window.v4IframeStyleExtractorScript) {
    window.v4IframeStyleExtractorScript = `
(function() {
    const _getVal = (el, prop) => {
        if (!el) return "";
        return el.style[prop] || window.getComputedStyle(el)[prop] || "";
    };

    const _getAlphaPercent = (rgb) => {
        if (!rgb || rgb === "transparent" || rgb === "none" || rgb.includes("rgba(0, 0, 0, 0)")) return 0;
        if (typeof rgb === "string") {
            if (rgb.indexOf("/") !== -1) {
                const slashParts = rgb.split("/");
                if (slashParts.length > 1) {
                    const aStr = slashParts[1].replace(")", "").trim();
                    const val = parseFloat(aStr);
                    if (!isNaN(val)) {
                        return aStr.indexOf("%") !== -1 ? Math.round(val) : Math.round(val * 100);
                    }
                }
            }
            if (rgb.startsWith("rgba")) {
                const commaParts = rgb.split(",");
                if (commaParts.length >= 4) {
                    const aStr = commaParts[3].replace(")", "").trim();
                    const val = parseFloat(aStr);
                    if (!isNaN(val)) {
                        return aStr.indexOf("%") !== -1 ? Math.round(val) : Math.round(val * 100);
                    }
                }
            }
        }
        return 100;
    };
    window._getAlphaPercent = _getAlphaPercent;

    const _extractChoiceItems = (container) => {
        if (!container) return { choiceItems: [{ text: "TEXT", checked: true }], choiceCount: 1, choiceGap: 10 };
        const itemEls = Array.from(container.querySelectorAll(':scope > .v4-choice-item'));
        const choiceGap = parseInt(container.getAttribute('data-item-gap'), 10) || 10;
        if (itemEls.length > 0) {
            const choiceItems = itemEls.map((el, idx) => {
                const tEl = el.querySelector('.v4-checkbox-text, .v4-radio-text');
                const txt = tEl ? (tEl.innerText || tEl.textContent || '').replace(/[\\r\\n]+/g, ' ') : ('\uD56D\uBAA9 ' + (idx + 1));
                return {
                    text: txt,
                    checked: el.getAttribute('data-checked') !== 'false'
                };
            });
            return { choiceItems: choiceItems, choiceCount: choiceItems.length, choiceGap: choiceGap };
        }
        const rawItems = container.getAttribute('data-items');
        if (rawItems) {
            try {
                const parsed = JSON.parse(rawItems);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const norm = parsed.map((it, idx) => ({
                        text: (it && it.text !== undefined) ? String(it.text) : ('\uD56D\uBAA9 ' + (idx + 1)),
                        checked: !!(it && it.checked !== false)
                    }));
                    return { choiceItems: norm, choiceCount: norm.length, choiceGap: choiceGap };
                }
            } catch (e) {}
        }
        const singleTextEl = container.querySelector('.v4-checkbox-text, .v4-radio-text');
        const singleText = singleTextEl ? (singleTextEl.innerText || singleTextEl.textContent || 'TEXT').replace(/[\\r\\n]+/g, ' ') : 'TEXT';
        const singleChecked = container.getAttribute('data-checked') !== 'false';
        return {
            choiceItems: [{ text: singleText, checked: singleChecked }],
            choiceCount: 1,
            choiceGap: choiceGap
        };
    };

    const _extractInputAtomDescriptors = (c, isGroup) => {
        // Checkbox / Radio Atom Detection
        const isCheckbox = isGroup ? false : (!!c.querySelector('.v4-checkbox') || c.classList.contains('v4-checkbox') || !!c.querySelector('.v4-checkbox-container') || c.classList.contains('v4-checkbox-container'));
        const isRadio = isGroup ? false : (!!c.querySelector('.v4-radio') || c.classList.contains('v4-radio') || !!c.querySelector('.v4-radio-container') || c.classList.contains('v4-radio-container'));
        const container = isGroup ? null : (c.querySelector('.v4-checkbox-container, .v4-radio-container') || (c.classList.contains('v4-checkbox-container') || c.classList.contains('v4-radio-container') ? c : null));
        const choiceMeta = _extractChoiceItems(container);
        const checked = container ? (choiceMeta.choiceItems[0] ? choiceMeta.choiceItems[0].checked : (container.getAttribute('data-checked') !== 'false')) : true;
        const textEnabled = container ? container.getAttribute('data-text-enabled') !== 'false' : false;
        
        // Textbox / Textarea Atom Detection
        const isTextbox = isGroup ? false : (!!c.querySelector('.v4-textbox-container') || c.classList.contains('v4-textbox-container'));
        const isTextarea = isGroup ? false : (!!c.querySelector('.v4-textarea-container') || c.classList.contains('v4-textarea-container'));
        const inputContainer = isGroup ? null : (c.querySelector('.v4-textbox-container, .v4-textarea-container') || (isTextbox || isTextarea ? c : null));
        let placeholderText = "";
        if (inputContainer) {
            const phAttr = inputContainer.getAttribute('data-placeholder');
            if (phAttr !== null) {
                placeholderText = phAttr;
            } else {
                const phEl = inputContainer.querySelector('.v4-textbox-placeholder, .v4-textarea-placeholder');
                placeholderText = phEl ? (phEl.textContent || "") : "Placeholder";
            }
        }
        const maxLength = inputContainer ? (parseInt(inputContainer.getAttribute('data-maxlength')) || 100) : 100;
        const showCounter = inputContainer ? (inputContainer.getAttribute('data-show-counter') !== 'false') : false;

        // Search Bar Atom Detection
        const isSearchBar = isGroup ? false : (!!c.querySelector('.v4-searchbar-container') || c.classList.contains('v4-searchbar-container'));
        const searchbarContainer = isGroup ? null : (c.querySelector('.v4-searchbar-container') || (isSearchBar ? c : null));
        const searchbarPlaceholder = searchbarContainer ? (searchbarContainer.querySelector('.v4-searchbar-text')?.getAttribute('data-placeholder') || "\uC6D0\uC2A4\uD53C\uC5B4 \uD1B5\uD569\uAC80\uC0C9") : "\uC6D0\uC2A4\uD53C\uC5B4 \uD1B5\uD569\uAC80\uC0C9";

        // Stepper Atom Detection
        const isStepper = isGroup ? false : (!!c.querySelector('.v4-stepper-container') || c.classList.contains('v4-stepper-container'));
        const stepperContainer = isGroup ? null : (c.querySelector('.v4-stepper-container') || (isStepper ? c : null));
        const minVal = stepperContainer ? parseInt(stepperContainer.getAttribute('data-min')) || 1 : 1;
        const maxVal = stepperContainer ? parseInt(stepperContainer.getAttribute('data-max')) || 99 : 99;
        const stepperVal = stepperContainer ? parseInt(stepperContainer.getAttribute('data-val')) || minVal : minVal;
        const stepperStep = stepperContainer ? parseInt(stepperContainer.getAttribute('data-step')) || 1 : 1;
        const stepperBtnEnabled = stepperContainer ? stepperContainer.getAttribute('data-btn-enabled') !== 'false' : true;
        const stepperBtnText = stepperContainer ? (stepperContainer.getAttribute('data-btn-text') || "\uC801\uC6A9") : "\uC801\uC6A9";
        
        // Selectbox Atom Detection
        const isSelectbox = isGroup ? false : (!!c.querySelector('.v4-selectbox-container') || c.classList.contains('v4-selectbox-container'));
        const selectboxContainer = isGroup ? null : (c.querySelector('.v4-selectbox-container') || (isSelectbox ? c : null));
        const selectboxDefaultText = selectboxContainer ? (selectboxContainer.getAttribute('data-default-text') || "\uC120\uD0DD\uD558\uC138\uC694") : "\uC120\uD0DD\uD558\uC138\uC694";
        const selectboxDropdownActive = selectboxContainer ? selectboxContainer.getAttribute('data-dropdown-active') === 'true' : false;
        const selectboxOptionsRaw = selectboxContainer ? (selectboxContainer.getAttribute('data-options') || "Option 1,Option 2,Option 3") : "Option 1,Option 2,Option 3";
        const selectboxOptions = selectboxOptionsRaw.split(',').map(s => s.trim()).filter(Boolean);
        const selectboxSelectedRaw = selectboxContainer ? (selectboxContainer.getAttribute('data-selected-indices') || "") : "";
        const selectboxSelectedIndices = selectboxSelectedRaw ? selectboxSelectedRaw.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n)) : [];

        // File Upload Atom Detection
        const isFileUpload = isGroup ? false : (!!c.querySelector('.v4-fileupload-container') || c.classList.contains('v4-fileupload-container'));
        const fileuploadContainer = isGroup ? null : (c.querySelector('.v4-fileupload-container') || (isFileUpload ? c : null));
        const fileSelected = fileuploadContainer ? fileuploadContainer.getAttribute('data-selected') === 'true' : false;
        const fileName = fileuploadContainer ? (fileuploadContainer.getAttribute('data-file-name') || "") : "";
        const fileButtonText = fileuploadContainer ? (fileuploadContainer.getAttribute('data-button-text') || "\uD30C\uC77C\uCCA8\uBD80") : "\uD30C\uC77C\uCCA8\uBD80";
        const filePlaceholder = fileuploadContainer ? (fileuploadContainer.getAttribute('data-placeholder') || "\uC120\uD0DD\uB41C \uD30C\uC77C \uC5C6\uC74C") : "\uC120\uD0DD\uB41C \uD30C\uC77C \uC5C6\uC74C";

        // Button Atom Detection
        const isButton = isGroup ? false : (!!c.querySelector('.v4-btn-container') || c.classList.contains('v4-btn-container'));
        const btnContainer = isGroup ? null : (c.querySelector('.v4-btn-container') || (isButton ? c : null));
        const buttonText = btnContainer ? (btnContainer.getAttribute('data-text') !== null ? btnContainer.getAttribute('data-text') : (btnContainer.querySelector('.v4-custom-btn')?.innerText ?? "\uBC84\uD2BC")) : "\uBC84\uD2BC";
        const buttonStyle = btnContainer ? (btnContainer.getAttribute('data-btn-style') || "normal") : "normal";
        const buttonRadius = btnContainer ? (btnContainer.getAttribute('data-btn-radius') || "6") : "6";
        const buttonFontSize = btnContainer ? (parseInt(btnContainer.getAttribute('data-font-size')) || (btnContainer.querySelector('.v4-custom-btn') ? parseInt(window.getComputedStyle(btnContainer.querySelector('.v4-custom-btn')).fontSize) : 12) || 12) : 12;

        // Date Picker Atom Detection
        const isDatePicker = isGroup ? false : (!!c.querySelector('.v4-datepicker-container') || c.classList.contains('v4-datepicker-container'));
        const dpContainer = isGroup ? null : (c.querySelector('.v4-datepicker-container') || (isDatePicker ? c : null));
        const dpShowPresets = dpContainer ? dpContainer.getAttribute('data-show-presets') !== 'false' : true;
        const dpShowEndDate = dpContainer ? dpContainer.getAttribute('data-show-end-date') !== 'false' : true;
        const dpDefaultPreset = dpContainer ? (dpContainer.getAttribute('data-default-preset') || 'none') : 'none';
        const dpStartDate = dpContainer ? (dpContainer.getAttribute('data-start-date') || '') : '';
        const dpEndDate = dpContainer ? (dpContainer.getAttribute('data-end-date') || '') : '';
        const dpMode = dpContainer ? (dpContainer.getAttribute('data-mode') || 'simple') : 'simple';
        const dpStartTime = dpContainer ? (dpContainer.getAttribute('data-start-time') || '') : '';
        const dpEndTime = dpContainer ? (dpContainer.getAttribute('data-end-time') || '') : '';

        // Web Editor Atom Detection
        const isWebEditor = isGroup ? false : (
            !!c.querySelector('.v4-webeditor-container') ||
            c.classList.contains('v4-webeditor-container') ||
            c.id === 'v4-atom-webeditor' ||
            (c.id && c.id.indexOf('v4-atom-webeditor') === 0)
        );
        const webeditorContainer = isGroup ? null : (c.querySelector('.v4-webeditor-container') || (isWebEditor ? c : null));
        const webeditorToolbarMode = webeditorContainer ? (webeditorContainer.getAttribute('data-toolbar-mode') || 'full') : 'full';
        const webeditorEditorMode = webeditorContainer ? (webeditorContainer.getAttribute('data-editor-mode') || 'editor') : 'editor';
        const webeditorShowCounter = webeditorContainer ? (webeditorContainer.getAttribute('data-show-counter') !== 'false') : true;
        const webeditorMaxLength = webeditorContainer ? (parseInt(webeditorContainer.getAttribute('data-max-length'), 10) || 2000) : 2000;
        const webeditorReadonly = webeditorContainer ? (webeditorContainer.getAttribute('data-readonly') === 'true') : false;

        // Toggle Button Detection
        const isToggle = isGroup ? false : (!!c.querySelector('.v4-toggle-container') || c.classList.contains('v4-toggle-container'));
        const toggleContainer = isGroup ? null : (c.querySelector('.v4-toggle-container') || (isToggle ? c : null));
        const toggleChecked = toggleContainer ? (toggleContainer.getAttribute('data-checked') === 'true') : false;
        const toggleColor = toggleContainer ? (toggleContainer.getAttribute('data-color') || '#3b82f6') : '#3b82f6';

        return {
            refs: {
                container, inputContainer, searchbarContainer, stepperContainer,
                selectboxContainer, fileuploadContainer, btnContainer, dpContainer,
                webeditorContainer, toggleContainer
            },
            props: {
                isCheckbox, isRadio, checked, textEnabled,
                checkboxText: container ? (choiceMeta.choiceItems[0] ? choiceMeta.choiceItems[0].text : (container.querySelector('.v4-checkbox-text, .v4-radio-text')?.innerText || "TEXT")) : "TEXT",
                choiceCount: choiceMeta.choiceCount,
                choiceGap: choiceMeta.choiceGap,
                choiceItems: choiceMeta.choiceItems,
                isTextbox, isTextarea, placeholderText,
                maxLength: isWebEditor ? webeditorMaxLength : maxLength,
                showCounter: isWebEditor ? webeditorShowCounter : showCounter,
                isSearchBar, searchbarPlaceholder,
                isStepper, minVal, maxVal, val: stepperVal, stepVal: stepperStep, btnEnabled: stepperBtnEnabled, btnText: stepperBtnText,
                isSelectbox, selectboxDefaultText, selectboxDropdownActive, selectboxOptions, selectboxSelectedIndices,
                isFileUpload, fileSelected, fileName, fileButtonText, filePlaceholder,
                isButton, buttonText, buttonStyle, buttonRadius, buttonFontSize,
                isDatePicker, dpMode, dpStartTime, dpEndTime, dpShowPresets, dpShowEndDate, dpDefaultPreset, dpStartDate, dpEndDate,
                isToggle, toggleChecked, toggleColor,
                isWebEditor, toolbarMode: webeditorToolbarMode, editorMode: webeditorEditorMode, readonly: webeditorReadonly
            }
        };
    };

    const _extractGridColumns = (gridContainer) => {
        let gridColumns = [];
        if (!gridContainer) return gridColumns;
        const rawCols = gridContainer.getAttribute('data-columns');
        if (rawCols) {
            try {
                gridColumns = JSON.parse(rawCols);
            } catch(e) {
                console.error("Error parsing data-columns", e);
            }
        }
        if (Array.isArray(gridColumns) && gridColumns.length > 0) {
            gridColumns.forEach(col => {
                if (!col.align) {
                    col.align = (col.type === 'number' || col.type === 'currency') ? 'right' : 
                                (col.type === 'checkbox' || col.type === 'order' || col.type === 'image' || col.type === 'input' || col.type === 'action' || col.type === 'delete' || col.type === 'status' || col.type === 'badge') ? 'center' : 'left';
                }
            });
        } else {
            var tableCols = Array.from(gridContainer.querySelectorAll('colgroup col'));
            var tableHeaders = Array.from(gridContainer.querySelectorAll('thead th'));
            var firstBodyRow = gridContainer.querySelector('tbody tr');
            if (tableHeaders.length > 0) {
                gridColumns = tableHeaders.map(function(cell, index) {
                    var name = cell.innerText.replace(' ⇅', '').replace('\u21C5', '').replace('⇅', '').trim();
                    var colEl = tableCols[index];
                    var width = colEl ? (colEl.style.width || colEl.getAttribute('width') || '120px') : '120px';
                    var type = cell.getAttribute('data-type') || 'text';
                    if (!cell.getAttribute('data-type')) {
                        if (cell.classList.contains('v4-grid-check-col') || cell.querySelector('input[type="checkbox"]')) {
                            type = 'checkbox';
                        } else if (name === '\uBC88\uD638') {
                            type = 'number';
                        } else if (name.indexOf('\uC21C\uC11C') >= 0 || name.toLowerCase().indexOf('order') >= 0) {
                            type = 'order';
                        } else if (name.indexOf('\uC774\uBBF8\uC9C0') >= 0 || name.indexOf('\uC0AC\uC9C4') >= 0 || name.toLowerCase().indexOf('image') >= 0 || name.toLowerCase().indexOf('img') >= 0) {
                            type = 'image';
                        } else if (name.indexOf('\uC785\uB825') >= 0 || name.indexOf('\uC218\uB7C9') >= 0 || name.toLowerCase().indexOf('input') >= 0) {
                            type = 'input';
                        } else if (name.indexOf('\uC0AD\uC81C') >= 0 || name.toLowerCase().indexOf('delete') >= 0) {
                            type = 'delete';
                        } else if (name === '\uBC29\uC1A1\uC0C1\uD0DC' || name === '\uC804\uC2DC\uC0C1\uD0DC' || name === '\uC0C1\uD0DC') {
                            type = 'status';
                        } else if (name === '\uB4F1\uB85D/\uC218\uC815\uC790' || name === '\uB4F1\uB85D\uC790' || name === '\uC218\uC815\uC790') {
                            type = 'author';
                        } else if (name.indexOf('\uC77C\uC2DC') >= 0 || name.indexOf('\uC77C\uC790') >= 0) {
                            type = 'datetime';
                        } else if (name.indexOf('\uAE08\uC561') >= 0 || name.indexOf('\uAC00\uACA9') >= 0) {
                            type = 'currency';
                        } else if (name === '\uAD00\uB9AC') {
                            type = 'action';
                        }
                    }
                    var bodyCell = firstBodyRow && firstBodyRow.children ? firstBodyRow.children[index] : null;
                    var align = (bodyCell && (bodyCell.getAttribute('data-align') || bodyCell.style.textAlign)) || cell.getAttribute('data-align') || cell.style.textAlign || ((type === 'number' || type === 'currency') ? 'right' : ((type === 'checkbox' || type === 'order' || type === 'image' || type === 'input' || type === 'action' || type === 'delete' || type === 'status') ? 'center' : 'left'));
                    return { name: name, type: type, width: width, align: align };
                });
            } else {
                const headerCells = Array.from(gridContainer.querySelectorAll('.v4-grid-header-row .v4-grid-cell'));
                const gridTemplateCols = (gridContainer.querySelector('.v4-grid-header-row') && gridContainer.querySelector('.v4-grid-header-row').style.gridTemplateColumns || '').split(/\s+/).filter(Boolean);
                gridColumns = headerCells.map((cell, index) => {
                    const name = cell.innerText.replace(' ⇅', '').replace('\u21C5', '').replace('⇅', '').trim();
                    const width = gridTemplateCols[index] || '120px';
                    let type = 'text';
                    if (cell.classList.contains('v4-grid-check-col') || cell.querySelector('input[type="checkbox"]')) {
                        type = 'checkbox';
                    } else if (name === '\uBC88\uD638') {
                        type = 'number';
                    } else if (name.indexOf('\uC21C\uC11C') >= 0 || name.toLowerCase().indexOf('order') >= 0) {
                        type = 'order';
                    } else if (name.indexOf('\uC774\uBBF8\uC9C0') >= 0 || name.indexOf('\uC0AC\uC9C4') >= 0 || name.toLowerCase().indexOf('image') >= 0) {
                        type = 'image';
                    } else if (name.indexOf('\uC785\uB825') >= 0 || name.indexOf('\uC218\uB7C9') >= 0 || name.toLowerCase().indexOf('input') >= 0) {
                        type = 'input';
                    } else if (name.indexOf('\uC0AD\uC81C') >= 0 || name.toLowerCase().indexOf('delete') >= 0) {
                        type = 'delete';
                    } else if (name === '\uBC29\uC1A1\uC0C1\uD0DC') {
                        type = 'status';
                    } else if (name === '\uB4F1\uB85D/\uC218\uC815\uC790' || name === '\uB4F1\uB85D\uC790' || name === '\uC218\uC815\uC790') {
                        type = 'author';
                    } else if (name.indexOf('\uC77C\uC2DC') >= 0 || name.indexOf('\uC77C\uC790') >= 0) {
                        type = 'datetime';
                    }
                    return { name: name, type: type, width: width, align: (type === 'checkbox' || type === 'order' || type === 'image' || type === 'input' || type === 'action' || type === 'delete' || type === 'status') ? 'center' : (type === 'number' ? 'right' : 'left') };
                });
            }
        }
        return gridColumns;
    };

    const _extractWidgetAtomDescriptors = (c, isGroup) => {
        // Alert Atom Detection
        const isAlert = isGroup ? false : (!!c.querySelector('.v4-alert-container') || c.classList.contains('v4-alert-container'));
        const alertContainer = isGroup ? null : (c.querySelector('.v4-alert-container') || (isAlert ? c : null));
        const alertMessage = alertContainer ? (alertContainer.getAttribute('data-message') || "\uC5BC\uB7FF \uBA54\uC2DC\uC9C0 \uC785\uB825 \uC608\uC2DC") : "\uC5BC\uB7FF \uBA54\uC2DC\uC9C0 \uC785\uB825 \uC608\uC2DC";
        const alertBtnCount = alertContainer ? parseInt(alertContainer.getAttribute('data-btn-count')) || 1 : 1;
        const alertBtnText1 = alertContainer ? (alertContainer.getAttribute('data-btn-text-1') || "\uD655\uC778") : "\uD655\uC778";
        const alertBtnText2 = alertContainer ? (alertContainer.getAttribute('data-btn-text-2') || "\uCDE8\uC18C") : "\uCDE8\uC18C";
        const alertBtnText3 = alertContainer ? (alertContainer.getAttribute('data-btn-text-3') || "\uB2EB\uAE30") : "\uB2EB\uAE30";
        const alertBtnStyle1 = alertContainer ? (alertContainer.getAttribute('data-btn-style-1') || "normal") : "normal";
        const alertBtnStyle2 = alertContainer ? (alertContainer.getAttribute('data-btn-style-2') || "normal") : "normal";
        const alertBtnStyle3 = alertContainer ? (alertContainer.getAttribute('data-btn-style-3') || "normal") : "normal";
        const alertShowDesc = alertContainer ? alertContainer.getAttribute('data-show-desc') === 'true' : false;
        const alertDesc = alertContainer ? (alertContainer.getAttribute('data-desc') || "\uC5B4\uB5A4\uC5B4\uB5A4 \uACBD\uC6B0\uC5D0 \uC5BC\uB7FF\uC774 \uD45C\uC2DC\uB428") : "\uC5B4\uB5A4\uC5B4\uB5A4 \uACBD\uC6B0\uC5D0 \uC5BC\uB7FF\uC774 \uD45C\uC2DC\uB428";

        // Popup Window Atom Detection
        const isPopup = isGroup ? false : (
            !!c.querySelector('.v4-popup-container') || 
            c.classList.contains('v4-popup-container') ||
            c.id === 'v4-atom-popup' ||
            (c.getAttribute && c.getAttribute('data-comp-id') === 'v4-atom-popup')
        );
        const popupContainer = isGroup ? null : (c.querySelector('.v4-popup-container') || (isPopup ? c : null));
        const popupTitle = popupContainer ? (popupContainer.getAttribute('data-title') || popupContainer.querySelector('.v4-popup-title')?.innerText || "Popup Title") : "Popup Title";
        const popupShowClose = popupContainer ? (popupContainer.getAttribute('data-show-close') !== 'false') : true;
        const popupHeaderBg = popupContainer ? (popupContainer.getAttribute('data-header-bg') || (popupContainer.querySelector('.v4-popup-header') ? (popupContainer.querySelector('.v4-popup-header').style.backgroundColor || window.getComputedStyle(popupContainer.querySelector('.v4-popup-header')).backgroundColor) : '#f1f5f9')) : '#f1f5f9';
        const popupHeaderColor = popupContainer ? (popupContainer.getAttribute('data-header-color') || (popupContainer.querySelector('.v4-popup-title') ? (popupContainer.querySelector('.v4-popup-title').style.color || window.getComputedStyle(popupContainer.querySelector('.v4-popup-title')).color) : '#0f172a')) : '#0f172a';
        const popupBodyBg = popupContainer ? (popupContainer.getAttribute('data-body-bg') || popupContainer.style.backgroundColor || window.getComputedStyle(popupContainer).backgroundColor || '#ffffff') : '#ffffff';
        const popupBorderColor = popupContainer ? (popupContainer.getAttribute('data-border-color') || popupContainer.style.borderColor || window.getComputedStyle(popupContainer).borderColor || '#cccccc') : '#cccccc';
        const popupRadius = popupContainer ? (parseInt(popupContainer.getAttribute('data-border-radius')) || parseInt(popupContainer.style.borderRadius) || parseInt(window.getComputedStyle(popupContainer).borderRadius) || 8) : 8;

        // Accordion Atom Detection
        const isAccordion = isGroup ? false : (!!c.querySelector('.v4-accordion-container') || c.classList.contains('v4-accordion-container'));
        const accordionContainer = isGroup ? null : (c.querySelector('.v4-accordion-container') || (isAccordion ? c : null));
        const accordionHeaderText = accordionContainer ? (accordionContainer.querySelector('.v4-accordion-title-text')?.innerText || "Accordion Header") : "Accordion Header";
        const accordionHeaderFontSize = accordionContainer ? (
            parseInt(accordionContainer.getAttribute('data-header-font-size')) ||
            (accordionContainer.querySelector('.v4-accordion-title-text') ? parseInt(_getVal(accordionContainer.querySelector('.v4-accordion-title-text'), 'fontSize')) : 12) ||
            12
        ) : 12;
        const accordionSubFontSize = accordionContainer ? (
            parseInt(accordionContainer.getAttribute('data-sub-font-size')) ||
            (accordionContainer.querySelector('.v4-accordion-item, .v4-accordion-tier1-header span, .v4-accordion-tier2-header span') ? parseInt(_getVal(accordionContainer.querySelector('.v4-accordion-item, .v4-accordion-tier1-header span, .v4-accordion-tier2-header span'), 'fontSize')) : 12) ||
            12
        ) : 12;
        const accordionChevronType = accordionContainer ? (accordionContainer.getAttribute('data-chevron-type') || 'triangle') : 'triangle';
        const accordionBorderType = accordionContainer ? (accordionContainer.getAttribute('data-border-type') || 'all') : 'all';
        const accordionSubCount = accordionContainer ? (parseInt(accordionContainer.getAttribute('data-sub-count')) || 0) : 0;
        const accordionSubTexts = accordionContainer ? Array.from(accordionContainer.querySelectorAll('.v4-accordion-item')).map(item => item.innerText) : [];
        const accordionExpanded = accordionContainer ? accordionContainer.getAttribute('data-expanded') === 'true' : false;
        const accordionItemHeight = accordionContainer ? parseInt(accordionContainer.getAttribute('data-item-height')) || (accordionContainer.querySelector('.v4-accordion-header') ? parseInt(accordionContainer.querySelector('.v4-accordion-header').style.height) || 36 : 36) : 36;
        const accordionDepthType = accordionContainer ? (accordionContainer.getAttribute('data-depth-type') || '1depth') : '1depth';
        let accordionHierarchy = accordionContainer ? (accordionContainer.getAttribute('data-hierarchy') || '') : '';
        if (accordionContainer && (!accordionHierarchy || accordionHierarchy === '[]' || accordionHierarchy === '""')) {
            try {
                const t1Groups = accordionContainer.querySelectorAll('.v4-accordion-tier1-group');
                if (t1Groups && t1Groups.length > 0) {
                    const extracted = [];
                    const is3D = accordionDepthType === '3depth' || !!accordionContainer.querySelector('.v4-accordion-tier3-header');
                    t1Groups.forEach((g, gIdx) => {
                        const t1H = g.querySelector('.v4-accordion-tier1-header .v4-editable-cell') || g.querySelector('.v4-accordion-tier1-header');
                        const t1Title = t1H ? t1H.innerText.trim() : ('1Tier Category ' + (gIdx + 1));
                        if (is3D) {
                            const t2Groups = g.querySelectorAll('.v4-accordion-tier2-group');
                            const t2List = [];
                            t2Groups.forEach((g2, g2Idx) => {
                                const t2H = g2.querySelector('.v4-accordion-tier2-header .v4-editable-cell') || g2.querySelector('.v4-accordion-tier2-header');
                                const t2Title = t2H ? t2H.innerText.trim() : ('2Tier Group ' + (g2Idx + 1));
                                const t3Wrappers = g2.querySelectorAll('.v4-accordion-tier3-wrapper');
                                const t3List = [];
                                t3Wrappers.forEach((w3) => {
                                    const r = w3.querySelector('.v4-accordion-radio');
                                    const s = w3.querySelector('.v4-editable-cell');
                                    t3List.push({
                                        text: s ? s.innerText.trim() : '소분류',
                                        active: r ? (r.checked || r.hasAttribute('checked')) : false
                                    });
                                });
                                t2List.push({
                                    title: t2Title,
                                    text: t2Title,
                                    children: t3List,
                                    items: t3List
                                });
                            });
                            extracted.push({
                                title: t1Title,
                                text: t1Title,
                                children: t2List,
                                items: t2List
                            });
                        } else {
                            const t2Wrappers = g.querySelectorAll('.v4-accordion-tier2-wrapper');
                            const t2List = [];
                            t2Wrappers.forEach((w2) => {
                                const r = w2.querySelector('.v4-accordion-radio');
                                const s = w2.querySelector('.v4-editable-cell');
                                t2List.push({
                                    text: s ? s.innerText.trim() : 'Sub Item',
                                    active: r ? (r.checked || r.hasAttribute('checked')) : false
                                });
                            });
                            extracted.push({
                                title: t1Title,
                                text: t1Title,
                                children: t2List,
                                items: t2List
                            });
                        }
                    });
                    if (extracted.length > 0) {
                        accordionHierarchy = JSON.stringify(extracted);
                    }
                }
            } catch(e) {}
        }
        const accordionTextColor = accordionContainer ? (
            accordionContainer.getAttribute('data-text-color') ||
            (accordionContainer.querySelector('.v4-accordion-title-text') ? window.rgbToHex(_getVal(accordionContainer.querySelector('.v4-accordion-title-text'), 'color')) : '') ||
            '#ffffff'
        ) : '#ffffff';
        const accordionBodyEl = accordionContainer ? accordionContainer.querySelector('.v4-accordion-body') : null;
        const accordionBodyBg = accordionContainer ? (
            accordionContainer.getAttribute('data-body-bg') ||
            (accordionBodyEl && accordionBodyEl.style.backgroundColor ? window.rgbToHex(accordionBodyEl.style.backgroundColor) : '') ||
            ''
        ) : '';

        // Tab UI Atom Detection
        const isTab = isGroup ? false : (!!c.querySelector('.v4-tab-container') || c.classList.contains('v4-tab-container'));
        const tabContainer = isGroup ? null : (c.querySelector('.v4-tab-container') || (isTab ? c : null));
        const tabCount = tabContainer ? (parseInt(tabContainer.getAttribute('data-tab-count')) || (tabContainer.querySelectorAll('.v4-tab-item').length || 3)) : 3;
        const tabActiveIndex = tabContainer ? (parseInt(tabContainer.getAttribute('data-active-index')) || 0) : 0;
        const tabAccentColor = tabContainer ? (tabContainer.getAttribute('data-accent-color') || '#2563eb') : '#2563eb';
        let tabItemsList = [];
        if (tabContainer) {
            const rawTabs = tabContainer.getAttribute('data-tabs');
            if (rawTabs) {
                try {
                    tabItemsList = JSON.parse(rawTabs);
                } catch(e) {}
            }
            if (!tabItemsList || tabItemsList.length === 0) {
                const domItems = Array.from(tabContainer.querySelectorAll('.v4-tab-item'));
                tabItemsList = domItems.map((it, idx) => ({
                    name: it.querySelector('.v4-tab-text')?.innerText || ('Tab ' + (idx + 1)),
                    active: it.classList.contains('active') || idx === tabActiveIndex
                }));
            }
        }

        // Grid UI Atom Detection
        const isGrid = isGroup ? false : (!!c.querySelector('.v4-grid-container') || c.classList.contains('v4-grid-container'));
        const gridContainer = isGroup ? null : (c.querySelector('.v4-grid-container') || (isGrid ? c : null));
        const gridHeaders = gridContainer ? Array.from(gridContainer.querySelectorAll('.v4-grid-header-row .v4-grid-cell')).slice(1).map(cell => cell.innerText.replace(' ⇅', '').replace('\u21C5', '').replace('⇅', '').trim()) : [];
        const gridRowCount = gridContainer ? (parseInt(gridContainer.getAttribute('data-row-count')) || 0) : 0;
        const gridShowPagination = gridContainer ? gridContainer.getAttribute('data-pagination') !== 'false' : true;
        const gridRowHeight = gridContainer ? (parseInt(gridContainer.getAttribute('data-row-height')) || 50) : 50;
        const gridZebra = gridContainer ? (gridContainer.getAttribute('data-zebra') === 'true') : false;
        const gridColumns = _extractGridColumns(gridContainer);

        // Mouse Cursor Atom Detection
        const isCursor = isGroup ? false : (!!c.querySelector('.v4-cursor-container') || c.classList.contains('v4-cursor-container'));
        const cursorContainer = isGroup ? null : (c.querySelector('.v4-cursor-container') || (isCursor ? c : null));
        const cursorType = cursorContainer ? (cursorContainer.getAttribute('data-cursor-type') || 'default') : 'default';
        const cursorText = cursorContainer ? (cursorContainer.getAttribute('data-cursor-text') || cursorContainer.querySelector('.v4-cursor-text')?.innerText || 'Click Event') : 'Click Event';
        const showCursorText = cursorContainer ? (cursorContainer.getAttribute('data-show-text') !== 'false') : true;
        const cursorBadgeStyle = cursorContainer ? (cursorContainer.getAttribute('data-badge-style') || 'dark') : 'dark';

        // Review Rating Atom Detection
        const isRating = isGroup ? false : (!!c.querySelector('.v4-rating-container') || c.classList.contains('v4-rating-container'));
        const ratingContainer = isGroup ? null : (c.querySelector('.v4-rating-container') || (isRating ? c : null));
        const ratingMode = ratingContainer ? (ratingContainer.getAttribute('data-rating-mode') || 'single') : 'single';
        const rawRatingScore = ratingContainer ? parseFloat(ratingContainer.getAttribute('data-score')) : NaN;
        const ratingScore = !isNaN(rawRatingScore) ? Math.max(0, Math.min(5, rawRatingScore)) : 4.8;
        const ratingScoreEl = ratingContainer ? ratingContainer.querySelector('.v4-rating-score') : null;
        const ratingScoreText = ratingContainer
            ? (ratingContainer.getAttribute('data-score-text') || (ratingScoreEl ? (ratingScoreEl.innerText || '').trim() : '') || ratingScore.toFixed(1))
            : '4.8';
        const ratingShowCount = ratingContainer ? (ratingContainer.getAttribute('data-show-count') === 'true') : false;
        const ratingCountEl = ratingContainer ? ratingContainer.querySelector('.v4-rating-count') : null;
        const ratingCountText = ratingContainer
            ? (ratingContainer.getAttribute('data-count-text') !== null ? ratingContainer.getAttribute('data-count-text') : ((ratingCountEl ? (ratingCountEl.innerText || '').trim() : '') || '(128)'))
            : '(128)';
        const ratingStarColor = ratingContainer ? (ratingContainer.getAttribute('data-star-color') || '#323232') : '#323232';
        const ratingEmptyColor = ratingContainer ? (ratingContainer.getAttribute('data-empty-color') || '#e5e7eb') : '#e5e7eb';
        const ratingTextColor = ratingContainer ? (ratingContainer.getAttribute('data-text-color') || '#050505') : '#050505';
        const ratingCountColor = ratingContainer ? (ratingContainer.getAttribute('data-count-color') || '#64748b') : '#64748b';
        const ratingStarSize = ratingContainer ? (parseInt(ratingContainer.getAttribute('data-star-size'), 10) || 16) : 16;
        const ratingFontSize = ratingContainer ? (parseInt(ratingContainer.getAttribute('data-font-size'), 10) || 14) : 14;

        // Admin Settings Atom Detection
        const isAdminSettings = isGroup ? false : (!!c.querySelector('.v4-admin-settings-container') || c.classList.contains('v4-admin-settings-container'));
        const adminSettingsContainer = isGroup ? null : (c.querySelector('.v4-admin-settings-container') || (isAdminSettings ? c : null));
        const adminRowCount = adminSettingsContainer ? parseInt(adminSettingsContainer.getAttribute('data-row-count')) || 3 : 3;
        const adminShowGroupHeader = adminSettingsContainer ? adminSettingsContainer.getAttribute('data-show-group-header') === 'true' : false;
        const adminGroupHeaderTitle = adminSettingsContainer ? (adminSettingsContainer.getAttribute('data-group-header-title') || '\uADF8\uB8F9\uBA85') : '\uADF8\uB8F9\uBA85';
        const isAdminStdV2 = !!(adminSettingsContainer && (adminSettingsContainer.getAttribute('data-v4-std') === '2' || (adminSettingsContainer.closest && adminSettingsContainer.closest('[data-v4-std="2"]'))));
        const adminGroupHeaderBg = adminSettingsContainer ? (adminSettingsContainer.getAttribute('data-group-header-bg') || (isAdminStdV2 ? '#f0f0f0' : '#73829c')) : '#73829c';
        const adminGroupHeaderColor = adminSettingsContainer ? (adminSettingsContainer.getAttribute('data-group-header-color') || (isAdminStdV2 ? '#050505' : '#ffffff')) : '#ffffff';
        const firstLabel = adminSettingsContainer ? adminSettingsContainer.querySelector('.v4-admin-label-cell') : null;
        const adminLabelWidth = firstLabel ? (parseInt(firstLabel.style.width) || parseInt(window.getComputedStyle(firstLabel).width) || 140) : 140;
        const adminRowData = {};
        for (let i = 1; i <= 20; i++) {
            adminRowData['adminRow' + i + 'Label'] = adminSettingsContainer ? (adminSettingsContainer.getAttribute('data-row' + i + '-label') || '') : '';
            adminRowData['adminRow' + i + 'Cols'] = adminSettingsContainer ? parseInt(adminSettingsContainer.getAttribute('data-row' + i + '-cols')) || 1 : 1;
            adminRowData['adminRow' + i + 'Ratio'] = adminSettingsContainer ? (adminSettingsContainer.getAttribute('data-row' + i + '-ratio') || '1:1') : '1:1';
            adminRowData['adminRow' + i + 'Type'] = adminSettingsContainer ? (adminSettingsContainer.getAttribute('data-row' + i + '-type') || 'textbox') : 'textbox';
            adminRowData['adminRow' + i + 'Height'] = adminSettingsContainer ? parseInt(adminSettingsContainer.getAttribute('data-row' + i + '-height')) || (adminSettingsContainer ? parseInt(adminSettingsContainer.getAttribute('data-row-height')) || 44 : 44) : 44;
            adminRowData['adminRow' + i + 'Required'] = adminSettingsContainer ? (adminSettingsContainer.getAttribute('data-row' + i + '-required') || 'false') : 'false';
        }

        return {
            refs: { alertContainer, popupContainer, accordionContainer, tabContainer, gridContainer, cursorContainer, ratingContainer, adminSettingsContainer, isGrid },
            props: {
                isPopup, popupTitle, popupShowClose, popupHeaderBg, popupHeaderColor, popupBodyBg, popupBorderColor, popupRadius,
                isAlert, alertMessage, alertBtnCount, alertBtnText1, alertBtnText2, alertBtnText3, alertBtnStyle1, alertBtnStyle2, alertBtnStyle3, alertShowDesc, alertDesc,
                isAccordion, accordionHeaderText, accordionHeaderFontSize, accordionSubFontSize, accordionChevronType, accordionBorderType, accordionSubCount, accordionSubTexts, accordionExpanded, accordionItemHeight, accordionDepthType, accordionHierarchy, accordionTextColor, accordionBodyBg,
                isTab, tabCount, tabActiveIndex, tabAccentColor, tabs: tabItemsList,
                isGrid, gridHeaders, gridColumns, gridRowCount, gridShowPagination, gridRowHeight, gridZebra,
                isAdminSettings, adminRowCount, adminShowGroupHeader, adminGroupHeaderTitle, adminGroupHeaderBg, adminGroupHeaderColor, adminLabelWidth,
                ...adminRowData,
                adminRowHeight: adminSettingsContainer ? parseInt(adminSettingsContainer.getAttribute('data-row-height')) || 44 : 44,
                isCursor, cursorType, cursorText, showText: showCursorText, badgeStyle: cursorBadgeStyle,
                isRating, ratingMode, ratingScore, ratingScoreText, ratingShowCount, ratingCountText,
                ratingStarColor, ratingEmptyColor, ratingTextColor, ratingCountColor, ratingStarSize, ratingFontSize
            }
        };
    };

    const _extractShapeLineAndMediaProps = (c, shape, table, icon, isPin, isDescriptionPin, isTextShape, isImage, isIllustration, isMotion, isMedia, isGrid) => {
        return {
            shapeType: shape ? (shape.classList.contains('v4-shape-line') ? 'line' : (shape.classList.contains('v4-shape-pattern-grid') ? 'pattern' : (shape.classList.contains('v4-shape-wave') ? 'wave' : (shape.classList.contains('v4-shape-rect') ? 'rect' : (shape.classList.contains('v4-shape-circle') ? 'circle' : (shape.classList.contains('v4-shape-triangle') ? 'triangle' : (shape.classList.contains('v4-shape-diamond') ? 'diamond' : (shape.classList.contains('v4-shape-arrow') ? 'arrow' : (shape.classList.contains('v4-shape-webpage') ? 'webpage' : ''))))))))) : '',
            lineDir: shape && shape.classList.contains('v4-shape-line') ? (shape.getAttribute('data-line-dir') || 'horizontal') : 'horizontal',
            waveDir: (function() {
                if (!shape || !shape.classList.contains('v4-shape-wave')) return 'horizontal';
                const attrDir = shape.getAttribute('data-wave-dir');
                if (attrDir) return attrDir;
                const curW = parseFloat(c.style.width) || c.offsetWidth || 360;
                const curH = parseFloat(c.style.height) || c.offsetHeight || 20;
                return curH > curW ? 'vertical' : 'horizontal';
            })(),
            lineStyle: shape && shape.classList.contains('v4-shape-line') ? (shape.getAttribute('data-line-style') || 'solid') : 'solid',
            lineMarkerStart: shape && shape.classList.contains('v4-shape-line') ? (shape.getAttribute('data-marker-start') || '') : '',
            lineMarkerEnd: shape && shape.classList.contains('v4-shape-line') ? (shape.getAttribute('data-marker-end') || '') : '',
            lineThickness: (function() {
                if (!shape || !shape.classList.contains('v4-shape-line')) return 1;
                const attrWidth = shape.getAttribute('data-line-width');
                if (attrWidth) return parseFloat(attrWidth) || 1;
                const lineEl = shape.querySelector('line');
                if (lineEl) {
                    const sw = lineEl.style.strokeWidth || lineEl.getAttribute('stroke-width');
                    if (sw) return parseFloat(sw) || 1;
                }
                return 1;
            })(),
            lineColor: (function() {
                if (!shape || !shape.classList.contains('v4-shape-line')) return '#c8c8c8';
                const lineEl = shape.querySelector('line');
                let strokeVal = shape.getAttribute('data-line-color');
                if (!strokeVal && lineEl) {
                    strokeVal = lineEl.style.stroke || lineEl.getAttribute('stroke');
                }
                strokeVal = strokeVal || '#c8c8c8';
                if (strokeVal === 'transparent') return 'transparent';
                return (typeof window.rgbToHex === 'function' ? window.rgbToHex(strokeVal) : strokeVal) || '#c8c8c8';
            })(),
            isLineColorTransparent: (function() {
                if (!shape || !shape.classList.contains('v4-shape-line')) return false;
                const lineEl = shape.querySelector('line');
                let strokeVal = shape.getAttribute('data-line-color');
                if (!strokeVal && lineEl) {
                    strokeVal = lineEl.style.stroke || lineEl.getAttribute('stroke');
                }
                return strokeVal === 'transparent' || strokeVal === 'rgba(0, 0, 0, 0)';
            })(),
            arrowDir: shape ? (shape.getAttribute('data-arrow-dir') || shape.getAttribute('data-direction') || 'right') : '',
            direction: shape ? (shape.getAttribute('data-direction') || shape.getAttribute('data-arrow-dir') || 'right') : '',
            patternType: shape && shape.classList.contains('v4-shape-pattern-grid') ? (shape.getAttribute('data-pattern-type') || 'grid') : '',
            isTable: !!table && !isGrid,
            isShape: !!shape,
            isTextShape: isTextShape,
            isIllustration: isIllustration,
            isMotion: isMotion,
            isMedia: isMedia,
            isIcon: !!icon,
            supportsIconFill: !!(icon && icon.tagName && icon.tagName.toLowerCase() === 'svg' && !icon.classList.contains('v4-logo-img') && !c.querySelector('.v4-checkbox-container, .v4-radio-container, .v4-cursor-container, .v4-rating-container')),
            iconFillStyle: (function() {
                if (!icon || !icon.tagName || icon.tagName.toLowerCase() !== 'svg' || icon.classList.contains('v4-logo-img')) return 'outline';
                const attrMode = icon.getAttribute('data-icon-fill');
                if (attrMode === 'filled' || attrMode === 'outline') return attrMode;
                const rawFill = icon.style.fill || icon.getAttribute('fill') || '';
                return (rawFill && rawFill !== 'none' && rawFill !== 'transparent') ? 'filled' : 'outline';
            })(),
            isImage: isImage,
            isImageShape: !!((shape && shape.classList.contains('v4-shape-image')) || c.classList.contains('v4-shape-image')),
            isCropped: (function() {
                const imgShape = (shape && shape.classList.contains('v4-shape-image')) ? shape : (c.classList.contains('v4-shape-image') ? c : null);
                if (!imgShape) return false;
                return (
                    (parseFloat(imgShape.getAttribute('data-crop-l')) || 0) > 0.0005 ||
                    (parseFloat(imgShape.getAttribute('data-crop-t')) || 0) > 0.0005 ||
                    (parseFloat(imgShape.getAttribute('data-crop-r')) || 0) > 0.0005 ||
                    (parseFloat(imgShape.getAttribute('data-crop-b')) || 0) > 0.0005
                );
            })(),
            imageRatio: (function() {
                if (!isImage) return null;
                const r = c.getAttribute('data-aspect-ratio') || (shape && shape.getAttribute('data-aspect-ratio'));
                if (r && !isNaN(parseFloat(r))) return parseFloat(r);
                const nw = parseFloat(c.getAttribute('data-natural-width') || (shape && shape.getAttribute('data-natural-width')));
                const nh = parseFloat(c.getAttribute('data-natural-height') || (shape && shape.getAttribute('data-natural-height')));
                if (nw && nh && nh > 0) return nw / nh;
                const innerImg = c.querySelector('.v4-illustration-container img, .v4-motion-container img, img');
                if (innerImg && innerImg.naturalWidth && innerImg.naturalHeight && innerImg.naturalHeight > 0) {
                    return innerImg.naturalWidth / innerImg.naturalHeight;
                }
                return (c.offsetHeight > 0) ? (c.offsetWidth / c.offsetHeight) : 1;
            })(),
            naturalWidth: (function() {
                const nw = parseFloat(c.getAttribute('data-natural-width') || (shape && shape.getAttribute('data-natural-width')));
                if (nw) return nw;
                const innerImg = c.querySelector('.v4-illustration-container img, .v4-motion-container img, img');
                return (innerImg && innerImg.naturalWidth) ? innerImg.naturalWidth : null;
            })(),
            naturalHeight: (function() {
                const nh = parseFloat(c.getAttribute('data-natural-height') || (shape && shape.getAttribute('data-natural-height')));
                if (nh) return nh;
                const innerImg = c.querySelector('.v4-illustration-container img, .v4-motion-container img, img');
                return (innerImg && innerImg.naturalHeight) ? innerImg.naturalHeight : null;
            })(),
            isPin: isPin,
            isDescriptionPin: isDescriptionPin,
            pinIndex: (function() {
                if (!isPin && !isDescriptionPin) return -1;
                const rawIdx = c.getAttribute('data-index');
                if (rawIdx !== null && rawIdx !== undefined && !isNaN(parseInt(rawIdx))) return parseInt(rawIdx);
                const parsed = parseInt(c.id.replace('v4-pin-pc-', '').replace('v4-pin-mobile-', '').replace('v4-pin-', ''));
                return isNaN(parsed) ? -1 : parsed;
            })(),
            frame: c.getAttribute('data-frame') || (c.closest && c.closest('.pc-content-inner, .pc-content-area') ? 'pc' : (c.closest && c.closest('.mobile-content-inner, .mobile-content-area') ? 'mobile' : ''))
        };
    };

    const _extractCurrentVisualStyles = (c, shape, table, textCell, boxEl, buttonEl, inputContainer, getCompBg, getCompBorder, detectedIconColor) => {
        const _readShapePad = (attrName, styleProp, fallbackVal) => {
            if (!shape) return fallbackVal;
            const el = shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay');
            const attr = (el && el.getAttribute(attrName)) || shape.getAttribute(attrName);
            if (attr !== null && attr !== undefined && !isNaN(parseInt(attr))) return parseInt(attr);
            if (el) {
                const parsed = parseInt(window.getComputedStyle(el)[styleProp]);
                if (!isNaN(parsed)) return parsed;
            }
            return fallbackVal;
        };
        const shapeCornerInfo = (function() {
            if (!shape) {
                const nonShapeRad = boxEl ? (parseInt(_getVal(boxEl, "borderRadius")) || 0) : (buttonEl ? (parseInt(_getVal(buttonEl, "borderRadius")) || 0) : 0);
                return { radius: nonShapeRad, dir: "all", css: nonShapeRad + "px", tl: nonShapeRad, tr: nonShapeRad, br: nonShapeRad, bl: nonShapeRad };
            }
            const compStyle = window.getComputedStyle(shape);
            const readCorner = function(camelProp, cssProp) {
                if (shape.style && shape.style[camelProp]) {
                    const inlineVal = parseInt(shape.style[camelProp], 10);
                    if (!isNaN(inlineVal)) return inlineVal;
                }
                const cv = compStyle ? compStyle.getPropertyValue(cssProp) : "";
                const parsed = parseInt(cv, 10);
                return isNaN(parsed) ? null : parsed;
            };
            let tl = readCorner("borderTopLeftRadius", "border-top-left-radius");
            let tr = readCorner("borderTopRightRadius", "border-top-right-radius");
            let br = readCorner("borderBottomRightRadius", "border-bottom-right-radius");
            let bl = readCorner("borderBottomLeftRadius", "border-bottom-left-radius");

            if ((tl === null || tr === null || br === null || bl === null) && shape.style && shape.style.borderRadius) {
                const rawTokens = String(shape.style.borderRadius).trim().split(" ").filter(Boolean).map(function(tok) { return parseInt(tok, 10) || 0; });
                if (rawTokens.length === 1) {
                    tl = tr = br = bl = rawTokens[0];
                } else if (rawTokens.length === 2) {
                    tl = br = rawTokens[0];
                    tr = bl = rawTokens[1];
                } else if (rawTokens.length === 3) {
                    tl = rawTokens[0];
                    tr = bl = rawTokens[1];
                    br = rawTokens[2];
                } else if (rawTokens.length >= 4) {
                    tl = rawTokens[0];
                    tr = rawTokens[1];
                    br = rawTokens[2];
                    bl = rawTokens[3];
                }
            }
            if (tl === null) tl = parseInt(_getVal(shape, "borderRadius")) || 0;
            if (tr === null) tr = tl;
            if (br === null) br = tl;
            if (bl === null) bl = tl;

            const maxR = Math.max(tl, tr, br, bl);
            const savedDir = shape.getAttribute("data-corner-dir") || "";
            const isValidDir = function(d) {
                return d === "all" || d === "top" || d === "bottom" || d === "left" || d === "right";
            };

            let dir = "all";
            if (maxR === 0) {
                dir = isValidDir(savedDir) ? savedDir : "all";
            } else if (tl > 0 && tr > 0 && br === 0 && bl === 0) {
                dir = "top";
            } else if (tl === 0 && tr === 0 && br > 0 && bl > 0) {
                dir = "bottom";
            } else if (tl > 0 && bl > 0 && tr === 0 && br === 0) {
                dir = "left";
            } else if (tr > 0 && br > 0 && tl === 0 && bl === 0) {
                dir = "right";
            } else {
                dir = "all";
            }

            let css = "0px";
            if (maxR > 0) {
                if (dir === "top") css = maxR + "px " + maxR + "px 0px 0px";
                else if (dir === "bottom") css = "0px 0px " + maxR + "px " + maxR + "px";
                else if (dir === "left") css = maxR + "px 0px 0px " + maxR + "px";
                else if (dir === "right") css = "0px " + maxR + "px " + maxR + "px 0px";
                else if (tl === tr && tr === br && br === bl) css = maxR + "px";
                else css = tl + "px " + tr + "px " + br + "px " + bl + "px";
            }
            return { radius: maxR, dir: dir, css: css, tl: tl, tr: tr, br: br, bl: bl };
        })();
        return {
            bg: window.rgbToHex(getCompBg()),
            border: window.rgbToHex(getCompBorder()),
            text: (function() {
                const cell = textCell || (shape ? shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay') : null);
                if (cell) {
                    const coloredSpan = cell.querySelector('[style*="color"]');
                    let col = (coloredSpan && coloredSpan.style.color) || _getVal(cell, "color");
                    if (col && typeof col === 'string' && col.includes('var(')) {
                        const compCol = window.getComputedStyle(coloredSpan || cell).color;
                        if (compCol) col = compCol;
                    }
                    if (col && col !== 'inherit' && col !== 'initial' && col !== 'transparent') return window.rgbToHex(col);
                }
                if (buttonEl) return window.rgbToHex(_getVal(buttonEl, "color"));
                return "";
            })(),
            fontSize: (function() {
                if (table) {
                    const selCell = table.querySelector('.selected-cell') || table.querySelector('tbody td') || table.querySelector('td, th');
                    if (selCell) {
                        const editSpan = selCell.querySelector('.v4-editable-cell');
                        const fs = parseInt(_getVal(editSpan || selCell, "fontSize"));
                        if (!isNaN(fs) && fs > 0) return fs;
                    }
                    const tFs = parseInt(_getVal(table, "fontSize"));
                    if (!isNaN(tFs) && tFs > 0) return tFs;
                }
                const cell = textCell || (shape ? shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay') : null);
                if (cell) {
                    const fsSpan = cell.querySelector('[style*="font-size"], [style*="fontSize"]');
                    const fs = (fsSpan && parseInt(fsSpan.style.fontSize)) || parseInt(_getVal(cell, "fontSize"));
                    if (!isNaN(fs) && fs > 0) return fs;
                }
                if (inputContainer) {
                    const fs = parseInt(_getVal(inputContainer, "fontSize"));
                    if (!isNaN(fs) && fs > 0) return fs;
                }
                const isCompStdV2 = !!(c.getAttribute('data-v4-std') === '2' || (c.closest && c.closest('[data-v4-std="2"]')));
                return isCompStdV2 ? 13 : 14;
            })(),
            fontFamily: (function() {
                const cell = textCell || (shape ? shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay') : null);
                if (cell) {
                    const ffSpan = cell.querySelector('[style*="font-family"], [style*="fontFamily"]');
                    const ff = (ffSpan && ffSpan.style.fontFamily) || _getVal(cell, "fontFamily");
                    if (ff && ff !== 'inherit') return ff;
                }
                if (inputContainer) return _getVal(inputContainer, "fontFamily") || "inherit";
                return "inherit";
            })(),
            lineHeight: (function() {
                const cell = textCell || (shape ? shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay') : null);
                if (cell) {
                    const lhP = cell.querySelector('p[style*="line-height"]');
                    if (lhP && lhP.style.lineHeight) return lhP.style.lineHeight;
                    if (cell.style.lineHeight) return cell.style.lineHeight;
                }
                return "1.5";
            })(),
            tableHeader: window.rgbToHex(table ? _getVal(table.querySelector("th"), "backgroundColor") : ""),
            tableHeaderText: window.rgbToHex(table ? _getVal(table.querySelector("th"), "color") : ""),
            iconColor: window.rgbToHex(detectedIconColor || ((c.getAttribute('data-v4-std') === '2' || (c.closest && c.closest('[data-v4-std="2"]'))) ? "#050505" : "#000000")),
            borderRadius: shapeCornerInfo.radius,
            borderCornerDir: shapeCornerInfo.dir,
            borderRadiusCss: shapeCornerInfo.css,
            radiusTL: shapeCornerInfo.tl,
            radiusTR: shapeCornerInfo.tr,
            radiusBR: shapeCornerInfo.br,
            radiusBL: shapeCornerInfo.bl,
            bgOpacity: _getAlphaPercent(getCompBg()),
            isBgTransparent: (() => {
                const colorVal = getCompBg();
                return !colorVal || colorVal === "transparent" || colorVal === "none" || colorVal.includes("rgba(0, 0, 0, 0)") || _getAlphaPercent(colorVal) === 0;
            })(),
            isBorderTransparent: (() => {
                const colorVal = getCompBorder();
                return !colorVal || colorVal === "transparent" || colorVal === "none" || colorVal.includes("rgba(0, 0, 0, 0)") || _getAlphaPercent(colorVal) === 0;
            })(),
            textAlign: (() => {
                const cell = shape ? shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay') : c.querySelector('.v4-editable-cell');
                const attr = c.getAttribute('data-align') || (cell && cell.getAttribute('data-align'));
                if (attr) return attr;
                if (cell) {
                    const sAlign = cell.style.textAlign;
                    if (sAlign && sAlign !== 'inherit') return sAlign;
                    const cAlign = window.getComputedStyle(cell).textAlign;
                    if (cAlign && cAlign !== 'inherit') return cAlign;
                }
                return shape ? 'center' : 'left';
            })(),
            justifyContent: (() => {
                const cell = shape ? shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay') : c.querySelector('.v4-editable-cell');
                const vAttr = c.getAttribute('data-valign') || (cell && cell.getAttribute('data-valign'));
                if (vAttr === 'top' || vAttr === 'flex-start') return 'flex-start';
                if (vAttr === 'bottom' || vAttr === 'flex-end') return 'flex-end';
                if (vAttr === 'middle' || vAttr === 'center') return 'center';
                if (cell) {
                    const jc = cell.style.justifyContent || window.getComputedStyle(cell).justifyContent;
                    if (jc && jc !== 'inherit') return jc;
                }
                return shape ? (_getVal(shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay'), 'justifyContent') || 'center') : (_getVal(c.querySelector('.v4-editable-cell'), 'justifyContent') || 'center');
            })(),
            vAlign: (() => {
                const cell = shape ? shape.querySelector('.v4-editable-cell, .v4-shape-text-content, .v4-shape-text-overlay') : c.querySelector('.v4-editable-cell');
                const vAttr = c.getAttribute('data-valign') || (cell && cell.getAttribute('data-valign'));
                if (vAttr) return vAttr === 'flex-start' ? 'top' : (vAttr === 'flex-end' ? 'bottom' : (vAttr === 'center' ? 'middle' : vAttr));
                if (cell) {
                    const jc = cell.style.justifyContent || window.getComputedStyle(cell).justifyContent;
                    if (jc === 'flex-start') return 'top';
                    if (jc === 'flex-end') return 'bottom';
                    if (jc === 'center') return 'middle';
                }
                return 'middle';
            })(),
            padTop: _readShapePad('data-pad-top', 'paddingTop', 5),
            padBottom: _readShapePad('data-pad-bottom', 'paddingBottom', 5),
            padLeft: _readShapePad('data-pad-left', 'paddingLeft', 10),
            padRight: _readShapePad('data-pad-right', 'paddingRight', 10),
            borderStyle: (function() {
                if (shape) {
                    const bs = shape.getAttribute('data-border-style') || shape.style.borderStyle;
                    if (bs === 'dashed' || bs === 'dotted' || bs === 'solid') return bs;
                }
                const cBs = c.getAttribute('data-border-style') || c.style.borderStyle;
                if (cBs === 'dashed' || cBs === 'dotted' || cBs === 'solid') return cBs;
                return 'solid';
            })(),
            borderWidth: (function() {
                if (shape) {
                    const bw = shape.getAttribute('data-border-width');
                    if (bw !== null && bw !== '' && !isNaN(parseFloat(bw))) return parseFloat(bw);
                }
                const cBw = c.getAttribute('data-border-width');
                if (cBw !== null && cBw !== '' && !isNaN(parseFloat(cBw))) return parseFloat(cBw);
                return 1.6;
            })()
        };
    };

    window._getCompStyles = (c) => {
        const isGroup = c.classList.contains('bychoi-group');
        const shape = isGroup ? null : c.querySelector('.v4-shape');
        const table = isGroup ? null : c.querySelector('table');
        const isIllustration = isGroup ? false : !!c.querySelector('.v4-illustration-container');
        const isMotion = isGroup ? false : !!c.querySelector('.v4-motion-container');
        const isMedia = isIllustration || isMotion;
        const isRatingEarly = isGroup ? false : (!!c.querySelector('.v4-rating-container') || c.classList.contains('v4-rating-container'));
        const icon = (isGroup || isRatingEarly) ? null : (c.querySelector('.bychoi-icon') || (!isMedia && !shape && !table && c.querySelector('img')));
        const textCell = isGroup ? null : c.querySelector('.v4-editable-cell');
        const isPin = isGroup ? false : (c.classList.contains('text-marker') || c.classList.contains('pin-marker') || c.classList.contains('v4-text-box') || c.classList.contains('v4-text-shape'));
        const isImage = isGroup ? false : (
            (shape && shape.classList.contains('v4-shape-image')) ||
            c.id === 'v4-atom-image' ||
            c.classList.contains('v4-shape-image') ||
            isMedia
        );
        const isDescriptionPin = isGroup ? false : c.classList.contains('pin-marker');
        const isTextShape = isGroup ? false : (c.classList.contains('v4-text-shape') || c.classList.contains('v4-text-box') || (c.id && c.id.indexOf('v4-text-') === 0));

        const inputAtoms = _extractInputAtomDescriptors(c, isGroup);
        const widgetAtoms = _extractWidgetAtomDescriptors(c, isGroup);
        const {
            container, inputContainer, searchbarContainer, stepperContainer,
            selectboxContainer, fileuploadContainer, btnContainer, dpContainer,
            webeditorContainer, toggleContainer
        } = inputAtoms.refs;
        const {
            alertContainer, accordionContainer, gridContainer, isGrid
        } = widgetAtoms.refs;

        const boxEl = isGroup ? null : (c.querySelector('.v4-choice-item[data-checked="true"] .v4-checkbox, .v4-choice-item[data-checked="true"] .v4-radio') || c.querySelector('.v4-checkbox, .v4-radio'));
        const buttonEl = isGroup ? null : c.querySelector('.v4-custom-btn');

        const getShapeColor = (prop) => {
            if (!shape) return "";
            if (shape.classList.contains('v4-shape-diamond') || shape.classList.contains('v4-shape-triangle') || shape.classList.contains('v4-shape-wave') || shape.classList.contains('v4-shape-arrow')) {
                const svg = shape.querySelector('polygon, path, rect, circle');
                if (svg) {
                    const compStyle = window.getComputedStyle(svg);
                    const val = prop === 'backgroundColor' ? (svg.style.fill || compStyle.fill) : (svg.style.stroke || compStyle.stroke);
                    if (val && val !== 'none') return val;
                }
            }
            return _getVal(shape, prop === 'backgroundColor' ? 'backgroundColor' : 'borderColor');
        };

        let detectedIconColor = "";
        if (icon) {
            const poly = icon.querySelector('polyline, path, line, polygon, rect, circle');
            const dot = icon.querySelector('.v4-radio div, .v4-radio-dot');
            const cleanCol = (v) => (v && v !== 'currentColor' && v !== 'none' && v !== 'inherit') ? v : '';
            if (poly) {
                detectedIconColor = cleanCol(poly.style.stroke) || cleanCol(poly.getAttribute('stroke')) || cleanCol(icon.style.color) || cleanCol(_getVal(icon, "color")) || "";
            } else if (dot) {
                detectedIconColor = dot.style.backgroundColor || _getVal(dot, "backgroundColor") || "";
            } else {
                detectedIconColor = cleanCol(icon.style.color) || cleanCol(icon.getAttribute('stroke')) || cleanCol(_getVal(icon, "color")) || "";
            }
        }

        const getCompBg = () => {
            if (shape) return getShapeColor("backgroundColor");
            if (table) return _getVal(table, "backgroundColor");
            if (isPin) {
                const bg = c.style.backgroundColor || c.style.background || (textCell && (textCell.style.backgroundColor || textCell.style.background)) || _getVal(c, "backgroundColor");
                return (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') ? bg : "";
            }
            if (boxEl) return _getVal(boxEl, "backgroundColor");
            if (buttonEl) return _getVal(buttonEl, "backgroundColor");
            if (inputContainer) return _getVal(inputContainer, "backgroundColor");
            if (searchbarContainer) return _getVal(searchbarContainer, "backgroundColor");
            if (stepperContainer) return _getVal(stepperContainer, "backgroundColor");
            if (selectboxContainer) return _getVal(selectboxContainer.querySelector('.v4-selectbox-header'), "backgroundColor");
            if (fileuploadContainer) return _getVal(fileuploadContainer.querySelector('.v4-fileupload-textbox-wrapper'), "backgroundColor");
            if (accordionContainer) return _getVal(accordionContainer, "backgroundColor");
            if (gridContainer) return _getVal(gridContainer, "backgroundColor");
            if (webeditorContainer) return _getVal(webeditorContainer, "backgroundColor");
            if (alertContainer) {
                const dialog = alertContainer.querySelector('.v4-alert-dialog');
                return dialog ? _getVal(dialog, "backgroundColor") : _getVal(alertContainer, "backgroundColor");
            }
            return "";
        };

        const getCompBorder = () => {
            if (shape) return getShapeColor("borderColor");
            if (table) {
                const iaCard = c.querySelector('.ia-table-card');
                if (iaCard) return iaCard.style.borderColor || _getVal(iaCard, "borderColor") || "#cbd5e1";
                return table.style.borderColor || _getVal(table, "borderColor");
            }
            if (isPin) {
                const border = c.style.borderColor || (textCell && textCell.style.borderColor) || _getVal(c, "borderColor");
                return (border && border !== 'transparent' && border !== 'rgba(0, 0, 0, 0)') ? border : "";
            }
            if (boxEl) return _getVal(boxEl, "borderColor");
            if (buttonEl) return _getVal(buttonEl, "borderColor");
            if (inputContainer) return _getVal(inputContainer, "borderColor");
            if (searchbarContainer) return _getVal(searchbarContainer, "borderColor");
            if (stepperContainer) return _getVal(stepperContainer, "borderColor");
            if (selectboxContainer) return _getVal(selectboxContainer.querySelector('.v4-selectbox-header'), "borderColor");
            if (fileuploadContainer) return _getVal(fileuploadContainer.querySelector('.v4-fileupload-textbox-wrapper'), "borderColor");
            if (accordionContainer) return _getVal(accordionContainer, "borderColor");
            if (gridContainer) return _getVal(gridContainer, "borderColor");
            if (webeditorContainer) return _getVal(webeditorContainer, "borderColor");
            if (alertContainer) {
                const dialog = alertContainer.querySelector('.v4-alert-dialog');
                return dialog ? _getVal(dialog, "borderColor") : _getVal(alertContainer, "borderColor");
            }
            if (icon) return _getVal(icon.parentElement, "borderColor");
            return "";
        };

        const shapeLineMediaProps = _extractShapeLineAndMediaProps(
            c, shape, table, icon, isPin, isDescriptionPin, isTextShape, isImage, isIllustration, isMotion, isMedia, isGrid
        );

        const disabled = (
            c.getAttribute('data-disabled') === 'true' || 
            (container && container.getAttribute('data-disabled') === 'true') ||
            (stepperContainer && stepperContainer.getAttribute('data-disabled') === 'true') ||
            (selectboxContainer && selectboxContainer.getAttribute('data-disabled') === 'true') ||
            (fileuploadContainer && fileuploadContainer.getAttribute('data-disabled') === 'true') ||
            (searchbarContainer && searchbarContainer.getAttribute('data-disabled') === 'true') ||
            (dpContainer && dpContainer.getAttribute('data-disabled') === 'true') ||
            (toggleContainer && toggleContainer.getAttribute('data-disabled') === 'true') ||
            (accordionContainer && accordionContainer.getAttribute('data-disabled') === 'true') ||
            (btnContainer && btnContainer.getAttribute('data-disabled') === 'true') ||
            (webeditorContainer && (webeditorContainer.getAttribute('data-disabled') === 'true' || webeditorContainer.getAttribute('data-readonly') === 'true')) ||
            !!c.querySelector('[data-disabled="true"]')
        );

        const rawLinkUrl = c.getAttribute('data-link-url') || '';
        const isNotPinOrConnector = !isDescriptionPin && !c.classList.contains('pin-marker') && !c.classList.contains('text-marker') && !c.classList.contains('connector-line') && !(shape && shape.classList.contains('v4-shape-line'));
        const isPrimaryAtomNonLink = !!(
            inputAtoms.props.isCheckbox || inputAtoms.props.isRadio ||
            inputAtoms.props.isTextbox || inputAtoms.props.isTextarea ||
            inputAtoms.props.isSearchBar || inputAtoms.props.isStepper ||
            inputAtoms.props.isSelectbox || inputAtoms.props.isFileUpload ||
            inputAtoms.props.isDatePicker || inputAtoms.props.isToggle ||
            inputAtoms.props.isWebEditor ||
            widgetAtoms.props.isAlert || widgetAtoms.props.isPopup ||
            widgetAtoms.props.isAccordion || widgetAtoms.props.isTab ||
            widgetAtoms.props.isGrid || widgetAtoms.props.isAdminSettings ||
            widgetAtoms.props.isCursor || (!!table && !isGrid)
        );
        const supportsLink = isNotPinOrConnector && (!isPrimaryAtomNonLink || !!rawLinkUrl);

        return {
            id: c.id,
            x: parseFloat(c.style.left) || 0,
            y: parseFloat(c.style.top) || 0,
            ...shapeLineMediaProps,
            ...inputAtoms.props,
            disabled: disabled,
            ...widgetAtoms.props,
            html: textCell ? textCell.innerHTML : (shape ? (shape.querySelector('.v4-shape-text-content')?.innerHTML ?? shape.querySelector('.v4-shape-text-overlay')?.innerHTML ?? shape.innerHTML) : (table ? table.innerHTML : "")),
            isGroup: isGroup,
            isLocked: c.getAttribute('data-locked') === 'true',
            linkUrl: rawLinkUrl,
            supportsLink: supportsLink,
            isPinMarker: c.classList.contains('pin-marker') || c.classList.contains('text-marker'),
            scrollFixed: c.getAttribute('data-scroll-fixed') || 'none',
            scrollEffect: c.getAttribute('data-scroll-effect') || 'always',
            scrollDivider: c.hasAttribute('data-scroll-divider') && c.getAttribute('data-scroll-divider') !== 'false' && c.getAttribute('data-scroll-divider') !== 'none',
            scrollTargetY: c.hasAttribute('data-scroll-target-y') ? parseFloat(c.getAttribute('data-scroll-target-y')) : (parseFloat(c.style.top) || c.offsetTop || 0),
            scrollStickyTop: c.hasAttribute('data-scroll-sticky-top') ? parseFloat(c.getAttribute('data-scroll-sticky-top')) : 0,
            scrollStickyBottom: c.hasAttribute('data-scroll-sticky-bottom') ? parseFloat(c.getAttribute('data-scroll-sticky-bottom')) : 0,
            scrollStickyMaxY: c.hasAttribute('data-scroll-sticky-max-y') ? parseFloat(c.getAttribute('data-scroll-sticky-max-y')) : null,
            isScrollPinnable: !!(c.closest && (c.closest('.mobile-content, .pc-content-area, .mobile-content-inner, .pc-content-inner, .mobile-frame, .pc-browser-frame') || document.querySelector('.mobile-content, .pc-content-area, .mobile-content-inner, .pc-content-inner'))),
            w: parseFloat(c.style.width) || c.offsetWidth || 200,
            h: parseFloat(c.style.height) || c.offsetHeight || 100,
            width: parseFloat(c.style.width) || c.offsetWidth || 200,
            height: parseFloat(c.style.height) || c.offsetHeight || 100,
            boxW: boxEl ? (parseInt(boxEl.style.width) || boxEl.offsetWidth || 20) : (c.offsetWidth || 20),
            boxH: boxEl ? (parseInt(boxEl.style.height) || boxEl.offsetHeight || 20) : (c.offsetHeight || 20),
            currentStyles: _extractCurrentVisualStyles(c, shape, table, textCell, boxEl, buttonEl, inputContainer, getCompBg, getCompBorder, detectedIconColor)
        };
    };
})();
`;
}