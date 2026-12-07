/**
 * vctrl_inspector.js - UI & Inspector Controller
 * Responsibility: DOM management, sidebar tabs, metadata UI, and component properties.
 */

console.log("%c [VCTRL INSPECTOR] Initializing UI Controller... ", "background: #10b981; color: #fff; font-weight: bold; padding: 4px; border-radius: 4px;");

// 1. Central DOM Registry
window.get = (id) => document.getElementById(id) || { style: {}, classList: { add: () => { }, remove: () => { }, toggle: () => { } }, innerText: '', innerHTML: '', onclick: null, oninput: null };
const highlightActive = (btn, isActive) => window.highlightActive(btn, isActive);


window.rebindInspectorDOM = function () {
    console.log("[VCTRL INSPECTOR] Rebinding dynamic UI components selectors...");
    const get = (id) => document.getElementById(id) || { style: {}, classList: { add: () => { }, remove: () => { }, toggle: () => { } }, innerText: '', innerHTML: '', onclick: null, oninput: null };

    DOM.textPropSection = get('text-editor-section');
    DOM.tablePropSection = get('table-inspector-section');
    DOM.shapePropSection = get('shape-inspector-section');
    DOM.linePropSection = get('line-editor-section');
    DOM.illustrationPropSection = get('illustration-inspector-section');
    DOM.iconPropSection = get('icon-inspector-section');
    DOM.checkboxRadioPropSection = get('checkbox-radio-inspector-section');
    DOM.textboxTextareaPropSection = get('textbox-textarea-inspector-section');
    DOM.searchbarPropSection = get('searchbar-inspector-section');
    DOM.stepperPropSection = get('stepper-inspector-section');
    DOM.selectboxPropSection = get('selectbox-inspector-section');
    DOM.fileuploadPropSection = get('fileupload-inspector-section');
    DOM.alertPropSection = get('alert-inspector-section');
    DOM.popupPropSection = get('popup-inspector-section');
    DOM.buttonPropSection = get('button-inspector-section');
    DOM.datepickerPropSection = get('datepicker-inspector-section');
    DOM.datePickerPropSection = get('datepicker-inspector-section');
    DOM.togglePropSection = get('toggle-inspector-section');
    DOM.accordionPropSection = get('accordion-inspector-section');
    DOM.gridPropSection = get('grid-inspector-section');
    DOM.adminSettingsPropSection = get('admin-settings-inspector-section');
    DOM.tabPropSection = get('tab-inspector-section');
    DOM.cursorPropSection = get('cursor-inspector-section');
    DOM.webeditorPropSection = get('webeditor-inspector-section');
    DOM.ratingPropSection = get('rating-inspector-section');
    DOM.objectLinkPropSection = get('object-link-inspector-section');

    DOM.textColorPicker = get('text-color-picker');
    DOM.selectionBar = get('selection-actions-bar');
    DOM.selectionCount = get('selection-count');
    DOM.selectionNumber = get('selection-number');
    DOM.selectionLabel = get('selection-label');
    DOM.btnGroup = get('btn-group-action');
    DOM.btnUngroup = get('btn-ungroup-action');
    DOM.btnAddToMolecules = get('btn-add-molecules-action');
    DOM.btnBringFront = get('btn-bring-front-action');
    DOM.btnSendBack = get('btn-send-back-action');
    DOM.btnCopyFormat = get('btn-copy-format-action');
    DOM.btnPasteFormat = get('btn-paste-format-action');
    DOM.selectionScrollPinBar = get('selection-scroll-pin-bar');
    DOM.scrollPinStatusBadge = get('scroll-pin-status-badge');
    DOM.btnScrollPinNone = get('btn-scroll-pin-none');
    DOM.btnScrollPinTop = get('btn-scroll-pin-top');
    DOM.btnScrollPinBottom = get('btn-scroll-pin-bottom');
    DOM.btnScrollPinCustom = get('btn-scroll-pin-custom');
    DOM.btnScrollPinSticky = get('btn-scroll-pin-sticky');
    DOM.btnScrollPinStickyBottom = get('btn-scroll-pin-sticky-bottom');
    DOM.btnPinPosContent = get('btn-pin-pos-content');
    DOM.btnPinPosFixed = get('btn-pin-pos-fixed');
    DOM.scrollPinOffsetInput = get('scroll-pin-offset-input');
    DOM.scrollPinLimitBar = get('scroll-pin-limit-bar');
    DOM.scrollPinLimitInput = get('scroll-pin-limit-input');
    DOM.btnScrollPinCaptureLimit = get('btn-scroll-pin-capture-limit');

    if (typeof window.initUnifiedLabels === 'function') {
        window.initUnifiedLabels();
    }
};

window.restorePropertiesSections = function (force) {
    if (typeof window.closeV4ColorPalette === 'function') {
        window.closeV4ColorPalette();
    }
    const storage = document.getElementById('inspector-panels-storage');
    if (!storage) return;

    const activeEl = document.activeElement;

    const sections = [
        DOM.shapePropSection, DOM.textPropSection, DOM.tablePropSection,
        DOM.linePropSection, DOM.illustrationPropSection, DOM.iconPropSection, DOM.checkboxRadioPropSection,
        DOM.textboxTextareaPropSection, DOM.searchbarPropSection, DOM.stepperPropSection, DOM.selectboxPropSection,
        DOM.fileuploadPropSection, DOM.alertPropSection, (DOM.popupPropSection || document.getElementById('popup-inspector-section')), DOM.buttonPropSection,
        DOM.datePickerPropSection, DOM.togglePropSection, DOM.accordionPropSection, DOM.gridPropSection,
        DOM.adminSettingsPropSection, DOM.tabPropSection, DOM.cursorPropSection,
        ((DOM.webeditorPropSection instanceof Node) ? DOM.webeditorPropSection : document.getElementById('webeditor-inspector-section')),
        ((DOM.ratingPropSection instanceof Node) ? DOM.ratingPropSection : document.getElementById('rating-inspector-section')),
        ((DOM.objectLinkPropSection instanceof Node) ? DOM.objectLinkPropSection : document.getElementById('object-link-inspector-section'))
    ];

    sections.forEach(sec => {
        const actualSec = (sec instanceof Node) ? sec : (sec && sec.id ? document.getElementById(sec.id) : null);
        if (actualSec && actualSec instanceof Node) {
            if (!force && activeEl && actualSec.contains(activeEl)) {
                return;
            }
            actualSec.style.display = 'none';
            storage.appendChild(actualSec);
        }
    });
};

window.DOM = {
    iframe: get('main-iframe'),
    artboardWrapper: get('artboard-wrapper'),
    placeholder: get('placeholder'),
    placeholderTxt: get('placeholder-txt'),
    canvas: get('canvas'),
    stage: get('stage'),
    zoomTxt: get('zoom-txt'),
    fileName: get('file-name-display'),
    btnBack: get('btn-back'),

    // Panels
    metadataPanel: get('top-metadata-panel'),
    screensList: get('screens-list'),
    descriptionList: get('description-list'),
    sidebarLeft: get('sidebar-left'),
    sidebarRight: get('sidebar-right'),

    // Bottom Bar
    // Bottom Bar
    pinsLayer: get('pins-layer'),
    guideLayer: get('guide-layer'),

    // Buttons
    btnToggleLeft: get('btn-toggle-left'),
    btnToggleRight: get('btn-toggle-right'),
    btnSelect: get('btn-tool-select'),
    btnHand: get('btn-tool-hand'),
    btnGlobalSave: get('btn-global-save'),
    btnFullscreen: get('btn-fullscreen-toggle'),
    btnFullscreenExit: get('btn-fullscreen-exit'),

    // Screen Management
    btnAddScreen: get('btn-add-screen'),
    addScreenModal: get('add-screen-modal'),
    btnCancelAdd: get('btn-add-screen-cancel'),
    btnSubmitAdd: get('btn-add-screen-submit'),

    // Templates
    newScreenName: get('new-screen-name'),
    templateList: get('template-list'),

    // Tabs
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabPanes: document.querySelectorAll('.tab-pane'),
    sidebarToolBtns: document.querySelectorAll('.sidebar-tool-btn'),

    // Modals
    editScreenModal: get('edit-screen-modal'),
    editScreenTitle: get('edit-screen-title'),
    editScreenType: get('edit-screen-type'),
    editScreenDefaultTab: get('edit-screen-default-tab'),
    editScreenDesc: get('edit-screen-desc'),
    editScreenFilename: get('edit-screen-filename'),
    btnCancelEdit: get('btn-edit-screen-cancel'),
    btnSubmitEdit: get('btn-edit-screen-submit'),

    // Description
    btnAddDescription: get('btn-add-description'),

    // Smart Inspector Elements
    sidebarTabsBar: get('sidebar-tabs-bar'),
    sidebarInspectorHeader: get('sidebar-inspector-header'),
    tabInspector: get('tab-inspector'),
    sidebarInspectorBody: get('sidebar-inspector-body'),
    btnSidebarPopout: get('btn-sidebar-popout'),
    btnSidebarCloseProps: get('btn-sidebar-close-props'),
    btnFloatingSwap: get('btn-floating-swap'),
    btnFloatingDock: get('btn-floating-dock'),
    btnFloatingClose: get('btn-floating-close'),

    // Properties Sidebar Additions
    textPropSection: get('text-editor-section'),
    tablePropSection: get('table-inspector-section'),
    shapePropSection: get('shape-inspector-section'),
    linePropSection: get('line-editor-section'),
    illustrationPropSection: get('illustration-inspector-section'),
    iconPropSection: get('icon-inspector-section'),
    checkboxRadioPropSection: get('checkbox-radio-inspector-section'),
    textboxTextareaPropSection: get('textbox-textarea-inspector-section'),
    searchbarPropSection: get('searchbar-inspector-section'),
    stepperPropSection: get('stepper-inspector-section'),
    selectboxPropSection: get('selectbox-inspector-section'),
    fileuploadPropSection: get('fileupload-inspector-section'),
    alertPropSection: get('alert-inspector-section'),
    buttonPropSection: get('button-inspector-section'),
    datepickerPropSection: get('datepicker-inspector-section'),
    datePickerPropSection: get('datepicker-inspector-section'),
    togglePropSection: get('toggle-inspector-section'),
    accordionPropSection: get('accordion-inspector-section'),
    gridPropSection: get('grid-inspector-section'),
    adminSettingsPropSection: get('admin-settings-inspector-section'),
    tabPropSection: get('tab-inspector-section'),
    cursorPropSection: get('cursor-inspector-section'),
    webeditorPropSection: get('webeditor-inspector-section'),
    ratingPropSection: get('rating-inspector-section'),
    textColorPicker: get('text-color-picker'),
    colorPresets: document.querySelectorAll('.color-preset'),

    // Selection Actions
    selectionBar: get('selection-actions-bar'),
    selectionCount: get('selection-count'),
    selectionNumber: get('selection-number'),
    selectionLabel: get('selection-label'),
    btnGroup: get('btn-group-action'),
    btnUngroup: get('btn-ungroup-action'),
    btnAddToMolecules: get('btn-add-molecules-action'),
    btnBringFront: get('btn-bring-front-action'),
    btnSendBack: get('btn-send-back-action'),
    btnCopyFormat: get('btn-copy-format-action'),
    btnPasteFormat: get('btn-paste-format-action'),
    selectionScrollPinBar: get('selection-scroll-pin-bar'),
    scrollPinStatusBadge: get('scroll-pin-status-badge'),
    btnScrollPinNone: get('btn-scroll-pin-none'),
    btnScrollPinTop: get('btn-scroll-pin-top'),
    btnScrollPinBottom: get('btn-scroll-pin-bottom'),
    btnScrollPinCustom: get('btn-scroll-pin-custom'),
    btnScrollPinSticky: get('btn-scroll-pin-sticky'),
    btnScrollPinStickyBottom: get('btn-scroll-pin-sticky-bottom'),
    btnPinPosContent: get('btn-pin-pos-content'),
    btnPinPosFixed: get('btn-pin-pos-fixed'),
    scrollPinOffsetInput: get('scroll-pin-offset-input'),
    scrollPinLimitBar: get('scroll-pin-limit-bar'),
    scrollPinLimitInput: get('scroll-pin-limit-input'),
    btnScrollPinCaptureLimit: get('btn-scroll-pin-capture-limit'),
    // Alignment
    alignBar: get('selection-align-bar'),
    btnAlignLeft: get('btn-align-left'),
    btnAlignCenter: get('btn-align-center'),
    btnAlignRight: get('btn-align-right'),
    btnAlignTop: get('btn-align-top'),
    btnAlignMiddle: get('btn-align-middle'),
    btnAlignBottom: get('btn-align-bottom'),
    btnAlignDistributeH: get('btn-align-distribute-h'),
    btnAlignDistributeV: get('btn-align-distribute-v')
};

// --- 2. Sidebar & Tab Management (Unified & Clean) ---
window.toggleSidebar = function (side, forceOpen = null, skipPersist = false) {
    if (typeof window.hideScreenFlyout === 'function') window.hideScreenFlyout(0);
    console.log(`[Inspector] toggleSidebar(${side}, forceOpen: ${forceOpen})`);
    const sidebar = side === 'left' ? DOM.sidebarLeft : DOM.sidebarRight;
    if (!sidebar || !sidebar.classList) return;

    const isCollapsed = sidebar.classList.contains('collapsed');
    const shouldOpen = forceOpen !== null ? forceOpen : isCollapsed;

    // If state is already matching forceOpen, exit early to avoid redundant centerView calls
    if (forceOpen !== null && (!isCollapsed) === shouldOpen) {
        return;
    }

    sidebar.classList.toggle('collapsed', !shouldOpen);
    console.log(`[Inspector] Sidebar ${side} is now ${shouldOpen ? 'OPEN' : 'COLLAPSED'}`);

    const btn = side === 'left' ? DOM.btnToggleLeft : DOM.btnToggleRight;
    if (btn) {
        const icon = btn.querySelector('.material-icons-outlined, span');
        if (icon) {
            if (side === 'left') icon.innerText = shouldOpen ? 'chevron_left' : 'menu_open';
            else icon.innerText = shouldOpen ? 'chevron_right' : 'chevron_left';
        }
        btn.classList.toggle('active', shouldOpen);
    }

    if (side === 'right' && shouldOpen && window._lastActiveSidebarTab === 'description' && typeof window.autoResizeDescriptionInputs === 'function') {
        setTimeout(window.autoResizeDescriptionInputs, 60);
    }

    setTimeout(() => {
        if (typeof window.centerView === 'function') window.centerView();
    }, 280);
};



window._lastActiveSidebarTab = 'editor';

window.setSidebarInspectorVisible = function (visible) {
    const tabsBar = document.getElementById('sidebar-tabs-bar');
    const header = document.getElementById('sidebar-inspector-header');
    const inspectorPane = document.getElementById('tab-inspector');
    const sidebarRight = document.getElementById('sidebar-right');
    const panes = document.querySelectorAll('.tab-pane');

    if (visible) {
        if (tabsBar) tabsBar.style.display = 'none';
        if (header) header.style.display = 'flex';
        panes.forEach(pane => {
            if (pane.id !== 'tab-inspector') {
                pane.style.setProperty('display', 'none', 'important');
            }
        });
        if (inspectorPane) inspectorPane.style.setProperty('display', 'flex', 'important');
    } else {
        if (tabsBar) tabsBar.style.display = 'flex';
        if (header) header.style.display = 'none';
        if (inspectorPane) inspectorPane.style.setProperty('display', 'none', 'important');

        const lastTab = (window.state && window.state.isReadOnly) ? 'description' : (window._lastActiveSidebarTab || 'editor');
        const activePane = document.getElementById(`tab-${lastTab}`);
        if (activePane) activePane.style.setProperty('display', 'flex', 'important');
        const btns = document.querySelectorAll('.tab-btn');
        btns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === lastTab));
        if (lastTab === 'description' && typeof window.autoResizeDescriptionInputs === 'function') {
            setTimeout(window.autoResizeDescriptionInputs, 50);
        }
    }
};

window.switchSidebarTab = function (tabName, options) {
    if (window.state && window.state.isReadOnly && tabName === 'editor') {
        tabName = 'description';
    }
    const autoOpen = !(options && options.autoOpen === false);
    window._lastActiveSidebarTab = tabName;
    if (typeof window.setSidebarInspectorVisible === 'function') {
        window.setSidebarInspectorVisible(false);
    }
    const targetPane = document.getElementById(`tab-${tabName}`);
    const sidebarRight = document.getElementById('sidebar-right');
    const isSidebarOpen = sidebarRight && !sidebarRight.classList.contains('collapsed');

    // If target tab is already active and sidebar open state requires no change, exit early to avoid reflow/focus interruption
    if (targetPane && targetPane.classList.contains('active') && (isSidebarOpen || !autoOpen)) {
        if (tabName === 'description' && isSidebarOpen && typeof window.autoResizeDescriptionInputs === 'function') {
            setTimeout(window.autoResizeDescriptionInputs, 50);
        }
        return;
    }

    console.log(`[Inspector] switchSidebarTab START: ${tabName} (autoOpen: ${autoOpen})`);
    const btns = document.querySelectorAll('.tab-btn');
    const panes = document.querySelectorAll('.tab-pane');

    if (btns.length === 0) console.warn("[Inspector] No .tab-btn elements found!");
    if (panes.length === 0) console.warn("[Inspector] No .tab-pane elements found!");

    btns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
    panes.forEach(pane => {
        const isActive = pane.id === `tab-${tabName}`;
        pane.classList.toggle('active', isActive);
        pane.style.setProperty('display', isActive ? 'flex' : 'none', 'important');
        if (isActive) console.log(`[Inspector] Pane activated: ${pane.id}`);
    });

    // Open sidebar only on explicit user/inspector navigation, preserving collapsed state on screen switch & deselect
    if (autoOpen) {
        window.toggleSidebar('right', true);
    }

    if (tabName === 'description' && (isSidebarOpen || autoOpen) && typeof window.autoResizeDescriptionInputs === 'function') {
        setTimeout(window.autoResizeDescriptionInputs, 50);
    }

    console.log(`[Inspector] switchSidebarTab END: ${tabName}`);
};

// --- 3. UI Rendering & Inspector Dispatcher Sub-modules ---

// 3.1 Project Metadata UI Manager (SSOT — Compact Popover + Persistent Inputs)
const ProjectMetadataManager = {
    _escapeAttr(val) {
        return window.escapeHtmlAttr(val);
    },
    _computeSummary(assignee, developer, period) {
        const parts = [];
        const a = String(assignee || '').trim();
        const d = String(developer || '').trim();
        const p = String(period || '').trim();
        if (a) parts.push(a);
        else if (d) parts.push(d);
        if (p) {
            const shortP = p.includes(' ~ ') ? (p.split(' ~ ')[0] + '~') : p;
            parts.push(shortP);
        }
        return parts.length > 0 ? parts.join(' · ') : '프로젝트 정보';
    },
    renderBar(pm) {
        const safePm = pm || {};
        const figmaUrl = (safePm.figmaUrl && safePm.figmaUrl.trim()) ? safePm.figmaUrl.trim() : '';
        const notionUrl = (safePm.notionUrl && safePm.notionUrl.trim()) ? safePm.notionUrl.trim() : '';
        const summaryTxt = this._computeSummary(safePm.assignee, safePm.developer, safePm.period);

        let linksHtml = '';
        if (figmaUrl) {
            linksHtml += `
                <a href="${this._escapeAttr(figmaUrl)}" target="_blank" rel="noopener noreferrer" class="v4-meta-chip meta-chip-link meta-chip-figma" title="Figma 바로가기 (새 창)">
                    <svg class="meta-chip-svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"></path>
                        <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"></path>
                        <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"></path>
                        <path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"></path>
                        <path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"></path>
                    </svg>
                    <span>Figma</span>
                </a>`;
        }
        if (notionUrl) {
            linksHtml += `
                <a href="${this._escapeAttr(notionUrl)}" target="_blank" rel="noopener noreferrer" class="v4-meta-chip meta-chip-link meta-chip-notion" title="Notion 바로가기 (새 창)">
                    <svg class="meta-chip-svg" viewBox="0 0 24 24" width="12" height="12" fill="currentColor" style="flex-shrink:0;" aria-hidden="true">
                        <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.373-.747.934zm14.337.747.093 10.92-2.147.14-.093-7.56-3.267 7.7-1.727.093-3.174-7.514v7.7l-2.007.14V7.942l2.613-.187 3.5 7.98 3.314-7.887z"/>
                    </svg>
                    <span>Notion</span>
                </a>`;
        }

        const isRO = Boolean(window.state && window.state.isReadOnly);
        const roAttr = isRO ? 'readonly tabindex="-1"' : '';
        const triggerTitle = isRO ? '프로젝트 담당자·개발자·기간 확인' : '프로젝트 담당자·개발자·기간 확인 및 편집';
        const popoverHint = isRO ? '열람 전용' : '자동 저장 연동';

        DOM.metadataPanel.innerHTML = `
            <div class="v4-meta-horizontal">
                <input type="hidden" id="viewer-meta-title" value="${this._escapeAttr(safePm.title || '')}">
                <div class="project-meta-popover-anchor" id="project-meta-popover-anchor">
                    <button type="button" class="project-meta-trigger-btn" id="btn-project-meta-popover" aria-expanded="false" title="${triggerTitle}">
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="9"></circle>
                            <line x1="12" y1="16" x2="12" y2="12"></line>
                            <line x1="12" y1="8" x2="12.01" y2="8"></line>
                        </svg>
                        <span class="project-meta-summary-txt" id="project-meta-summary-txt">${this._escapeAttr(summaryTxt)}</span>
                        <svg class="project-meta-chevron" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </button>
                    <div class="project-meta-popover-card" id="project-meta-popover-card" role="dialog" aria-label="프로젝트 메타 정보">
                        <div class="project-meta-popover-head">
                            <span class="project-meta-popover-title">프로젝트 기본 정보</span>
                            <span class="project-meta-popover-hint">${popoverHint}</span>
                        </div>
                        <div class="project-meta-popover-row-2">
                            <label class="project-meta-field">
                                <span class="project-meta-field-label">담당 기획자</span>
                                <input type="text" id="viewer-meta-assignee" class="meta-chip-input project-meta-input" value="${this._escapeAttr(safePm.assignee || '')}" placeholder="${isRO ? '-' : '담당자 입력'}" autocomplete="off" ${roAttr}>
                            </label>
                            <label class="project-meta-field">
                                <span class="project-meta-field-label">담당 개발자</span>
                                <input type="text" id="viewer-meta-developer" class="meta-chip-input project-meta-input" value="${this._escapeAttr(safePm.developer || '')}" placeholder="${isRO ? '-' : '개발자 입력'}" autocomplete="off" ${roAttr}>
                            </label>
                        </div>
                        <label class="project-meta-field">
                            <span class="project-meta-field-label">진행 기간</span>
                            <input type="text" id="viewer-meta-period" class="meta-chip-input project-meta-input" value="${this._escapeAttr(safePm.period || '')}" placeholder="${isRO ? '-' : '예: 2026.10.01 ~ 2026.12.31'}" autocomplete="off" ${roAttr}>
                        </label>
                    </div>
                </div>
                ${linksHtml}
            </div>
        `;
        this.bindEvents();
    },
    _refreshSummaryFromInputs() {
        const summaryEl = document.getElementById('project-meta-summary-txt');
        if (!summaryEl) return;
        const aVal = document.getElementById('viewer-meta-assignee')?.value || '';
        const dVal = document.getElementById('viewer-meta-developer')?.value || '';
        const pVal = document.getElementById('viewer-meta-period')?.value || '';
        summaryEl.textContent = this._computeSummary(aVal, dVal, pVal);
    },
    bindEvents() {
        const anchor = document.getElementById('project-meta-popover-anchor');
        const trigger = document.getElementById('btn-project-meta-popover');
        const popover = document.getElementById('project-meta-popover-card');
        if (trigger && popover && anchor) {
            trigger.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (typeof window.closeAllToolbarPopovers === 'function') {
                    window.closeAllToolbarPopovers('meta');
                }
                const nextOpen = !popover.classList.contains('is-open');
                popover.classList.toggle('is-open', nextOpen);
                trigger.classList.toggle('active', nextOpen);
                trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
            };
        }

        ['viewer-meta-assignee', 'viewer-meta-developer', 'viewer-meta-period'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', () => this._refreshSummaryFromInputs());
            }
        });

        if (!this._outsideClickBound) {
            this._outsideClickBound = true;
            document.addEventListener('click', (e) => {
                const pop = document.getElementById('project-meta-popover-card');
                const anc = document.getElementById('project-meta-popover-anchor');
                const trg = document.getElementById('btn-project-meta-popover');
                if (pop && pop.classList.contains('is-open') && anc && !anc.contains(e.target)) {
                    // Keep open if clicking inside Flatpickr calendar
                    if (e.target.closest && e.target.closest('.flatpickr-calendar')) return;
                    pop.classList.remove('is-open');
                    if (trg) {
                        trg.classList.remove('active');
                        trg.setAttribute('aria-expanded', 'false');
                    }
                }
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    const pop = document.getElementById('project-meta-popover-card');
                    const trg = document.getElementById('btn-project-meta-popover');
                    if (pop && pop.classList.contains('is-open')) {
                        pop.classList.remove('is-open');
                        if (trg) {
                            trg.classList.remove('active');
                            trg.setAttribute('aria-expanded', 'false');
                        }
                    }
                }
            });
        }
    },
    updateFields(pm) {
        const safePm = pm || {};
        const titleIn = document.getElementById('viewer-meta-title'); if (titleIn) titleIn.value = safePm.title || '';
        const assigneeIn = document.getElementById('viewer-meta-assignee'); if (assigneeIn && document.activeElement !== assigneeIn) assigneeIn.value = safePm.assignee || '';
        const devIn = document.getElementById('viewer-meta-developer'); if (devIn && document.activeElement !== devIn) devIn.value = safePm.developer || '';
        const periodIn = document.getElementById('viewer-meta-period'); if (periodIn && document.activeElement !== periodIn) periodIn.value = safePm.period || '';
        this._refreshSummaryFromInputs();
    }
};

// 3.2 Update Top Metadata Bar & Footer
function _syncTopMetadataBar(pm) {
    if (!DOM.metadataPanel) return;
    const safePm = pm || {};
    const linksSig = ((safePm.figmaUrl || '').trim()) + '|' + ((safePm.notionUrl || '').trim());
    const popEl = document.getElementById('project-meta-popover-card');
    const isEditingPopover = popEl && popEl.contains(document.activeElement);
    if (!DOM.metadataPanel.innerHTML.includes('v4-meta-horizontal') || (!isEditingPopover && ProjectMetadataManager._lastLinksSig !== linksSig)) {
        ProjectMetadataManager._lastLinksSig = linksSig;
        ProjectMetadataManager.renderBar(safePm);
    } else {
        ProjectMetadataManager.updateFields(safePm);
    }
    const updatedTxt = document.getElementById('meta-updated-txt');
    if (updatedTxt) {
        updatedTxt.innerText = safePm.updated ? `최종 업데이트: ${safePm.updated}` : '최종 업데이트: -';
    }
}

// 3.3 Apply Inspector Docked / Floating Mode
function _applyInspectorDockMode() {
    if (!state.inspectorMode) {
        try { state.inspectorMode = localStorage.getItem('bychoi_inspector_mode') || 'docked'; } catch (_) { state.inspectorMode = 'docked'; }
    }
    if (!state.floatingSide) {
        try { state.floatingSide = localStorage.getItem('bychoi_inspector_floating_side') || 'right'; } catch (_) { state.floatingSide = 'right'; }
    }

    const isDocked = (state.inspectorMode === 'docked');
    const floatingInspector = document.getElementById('floating-inspector-card');

    if (isDocked) {
        window.toggleSidebar('right', true);
        window.setSidebarInspectorVisible(true);
        if (floatingInspector) {
            floatingInspector.style.setProperty('display', 'none', 'important');
        }
    } else {
        window.setSidebarInspectorVisible(false);
        if (floatingInspector) {
            floatingInspector.style.setProperty('display', 'flex', 'important');
            if (state.floatingCustomPos && typeof state.floatingCustomPos.left === 'number' && typeof state.floatingCustomPos.top === 'number') {
                const canvasEl = document.getElementById('canvas');
                const maxW = canvasEl ? canvasEl.clientWidth : window.innerWidth;
                const maxH = canvasEl ? canvasEl.clientHeight : window.innerHeight;
                const clampedL = Math.max(8, Math.min(state.floatingCustomPos.left, Math.max(8, maxW - 330)));
                const clampedT = Math.max(8, Math.min(state.floatingCustomPos.top, Math.max(8, maxH - 60)));
                floatingInspector.style.left = clampedL + 'px';
                floatingInspector.style.top = clampedT + 'px';
                floatingInspector.style.right = 'auto';
                floatingInspector.style.bottom = 'auto';
            } else {
                floatingInspector.style.bottom = '24px';
                floatingInspector.style.top = 'auto';

                const side = state.floatingSide || 'right';
                if (side === 'left') {
                    floatingInspector.style.left = '24px';
                    floatingInspector.style.right = 'auto';
                } else {
                    floatingInspector.style.right = '24px';
                    floatingInspector.style.left = 'auto';
                }
            }
        }
    }
    return isDocked;
}

// 3.4 Hide all property sections prior to activating matching panel
function _hideAllPropertySections(isTypingInAdminProps) {
    const arrowGroupInit = document.getElementById('shape-arrow-direction-group');
    if (arrowGroupInit) arrowGroupInit.style.display = 'none';
    const waveGroupInit = document.getElementById('shape-wave-direction-group');
    if (waveGroupInit) waveGroupInit.style.display = 'none';
    const paddingGroupInit = document.getElementById('shape-padding-group');
    if (paddingGroupInit) paddingGroupInit.style.display = 'none';
    if (DOM.textPropSection) DOM.textPropSection.style.display = 'none';
    if (DOM.tablePropSection) DOM.tablePropSection.style.display = 'none';
    if (DOM.shapePropSection) DOM.shapePropSection.style.display = 'none';
    if (DOM.linePropSection) DOM.linePropSection.style.display = 'none';
    if (DOM.illustrationPropSection) DOM.illustrationPropSection.style.display = 'none';
    if (DOM.iconPropSection) DOM.iconPropSection.style.display = 'none';
    if (DOM.checkboxRadioPropSection) DOM.checkboxRadioPropSection.style.display = 'none';
    if (DOM.textboxTextareaPropSection) DOM.textboxTextareaPropSection.style.display = 'none';
    if (DOM.searchbarPropSection) DOM.searchbarPropSection.style.display = 'none';
    if (DOM.stepperPropSection) DOM.stepperPropSection.style.display = 'none';
    if (DOM.selectboxPropSection) DOM.selectboxPropSection.style.display = 'none';
    if (DOM.fileuploadPropSection) DOM.fileuploadPropSection.style.display = 'none';
    if (DOM.alertPropSection) DOM.alertPropSection.style.display = 'none';
    const popupSecHide = DOM.popupPropSection || document.getElementById('popup-inspector-section');
    if (popupSecHide) popupSecHide.style.display = 'none';
    if (DOM.buttonPropSection) DOM.buttonPropSection.style.display = 'none';
    if (DOM.datePickerPropSection) DOM.datePickerPropSection.style.display = 'none';
    if (DOM.togglePropSection) DOM.togglePropSection.style.display = 'none';
    if (DOM.cursorPropSection) DOM.cursorPropSection.style.display = 'none';
    const webeditorSecHide = (DOM.webeditorPropSection instanceof Node) ? DOM.webeditorPropSection : document.getElementById('webeditor-inspector-section');
    if (webeditorSecHide) webeditorSecHide.style.display = 'none';
    const ratingSecHide = (DOM.ratingPropSection instanceof Node) ? DOM.ratingPropSection : document.getElementById('rating-inspector-section');
    if (ratingSecHide) ratingSecHide.style.display = 'none';
    const objectLinkSecHide = (DOM.objectLinkPropSection instanceof Node) ? DOM.objectLinkPropSection : document.getElementById('object-link-inspector-section');
    if (objectLinkSecHide) objectLinkSecHide.style.display = 'none';
    if (DOM.adminSettingsPropSection && !isTypingInAdminProps) DOM.adminSettingsPropSection.style.display = 'none';
}

// 3.5 Detect Component Editing Type & Properties Synchronization (Delegated to assets/vctrl_inspector_sync.js SSOT)
const _detectComponentType = (compStyles) => (window.InspectorPropertySync?.detectComponentType ? window.InspectorPropertySync.detectComponentType(compStyles) : (window._detectComponentType?.(compStyles) || 'comp'));

const _syncComponentTypeProperties = (compStyles, editingType) => (window.InspectorPropertySync?.syncComponentTypeProperties ? window.InspectorPropertySync.syncComponentTypeProperties(compStyles, editingType) : window._syncComponentTypeProperties?.(compStyles, editingType));

// 3.7 Synchronize Common Controls (Delegated to assets/vctrl_inspector_sync.js SSOT)
const _syncCommonPropertyControls = (compStyles, editingType, isNewComp) => (window.InspectorPropertySync?.syncCommonControls ? window.InspectorPropertySync.syncCommonControls(compStyles, editingType, isNewComp) : window._syncCommonPropertyControls?.(compStyles, editingType, isNewComp));


// 3.8 Synchronize Selection Action Bar & Group Dimension (Delegated to assets/vctrl_inspector_actionbar.js)
function _syncSelectionActionBar(compStyles) {
    if (window.InspectorActionBar && typeof window.InspectorActionBar.sync === 'function') {
        window.InspectorActionBar.sync(compStyles);
        return;
    }
}

// 3.8.1 Scroll Pin (Delegated to assets/inspector/inspector_scroll_pin.js SSOT)
const _setScrollPin = (mode, opt) => (window.InspectorScrollPin ? window.InspectorScrollPin.setScrollPin(mode, opt) : window._setScrollPin?.(mode, opt));
const _updateScrollPinButtonsUI = (mode, isPin, payload) => (window.InspectorScrollPin ? window.InspectorScrollPin.updateButtonsUI(mode, isPin, payload) : window._updateScrollPinButtonsUI?.(mode, isPin, payload));
const _syncScrollPinUI = (compStyles) => (window.InspectorScrollPin ? window.InspectorScrollPin.syncUI(compStyles) : window._syncScrollPinUI?.(compStyles));
const _bindScrollPinEvents = () => (window.InspectorScrollPin ? window.InspectorScrollPin.bindEvents() : window._bindScrollPinEvents?.());


// 3.9 Synchronize Content to Quill Editor
function _syncQuillContent(compStyles, editingType) {
    const editorLabel = document.getElementById('content-editor-label');
    if (editorLabel) {
        editorLabel.innerText = 'CONTENT EDITOR';
    }

    const normalizeHtmlForQuill = (rawHtml, fallbackFontSize) => {
        if (window.InspectorTextFormatter && typeof window.InspectorTextFormatter.normalizeHtmlForQuill === 'function') {
            return window.InspectorTextFormatter.normalizeHtmlForQuill(rawHtml, fallbackFontSize);
        }
        return rawHtml;
    };

    if (compStyles && !compStyles.isMultiSameType && (editingType === 'pin' || editingType === 'shape') && window.quillEditor) {
        const fallbackFs = compStyles.currentStyles && compStyles.currentStyles.fontSize;
        const fallbackColor = compStyles.currentStyles && compStyles.currentStyles.text;
        const cleanHtml = normalizeHtmlForQuill(compStyles.html, fallbackFs);

        if (window._shapeQuillTimer) {
            clearTimeout(window._shapeQuillTimer);
            window._shapeQuillTimer = null;
        }

        state._isLoadingShapeContent = true;
        const wasQuillFocused = document.activeElement === window.quillEditor.root;

        window._shapeQuillTimer = setTimeout(() => {
            window._shapeQuillTimer = null;
            const isUserFocusedBeforeSync = wasQuillFocused ||
                (document.activeElement === window.quillEditor.root) ||
                (typeof window.quillEditor.hasFocus === 'function' && window.quillEditor.hasFocus());

            window.quillEditor.clipboard.dangerouslyPasteHTML(cleanHtml, 'silent');

            const qlContainer = window.quillEditor.container || document.getElementById('editor-container');
            const hasInlineColorInHtml = /(?:^|[;"'\s])color\s*:/i.test(cleanHtml);
            if (qlContainer) {
                if (!hasInlineColorInHtml && fallbackColor) {
                    qlContainer.style.setProperty('--ql-inherited-text-color', fallbackColor);
                } else {
                    qlContainer.style.removeProperty('--ql-inherited-text-color');
                }
            }

            window._currentStickyFormat = {};
            if (fallbackFs) {
                const fsPx = typeof fallbackFs === 'number' ? fallbackFs + 'px' : (fallbackFs.endsWith('px') ? fallbackFs : fallbackFs + 'px');
                window._currentStickyFormat.size = fsPx;
            }
            if (fallbackColor) {
                window._currentStickyFormat.color = fallbackColor;
            }
            const curAlign = (compStyles.currentStyles && compStyles.currentStyles.textAlign) || compStyles.textAlign || 'left';
            if (window.quillEditor && window.quillEditor.root) {
                window.quillEditor.root.style.textAlign = curAlign;
            }
            window._currentStickyFormat.align = curAlign;
            const curLh = (compStyles.currentStyles && compStyles.currentStyles.lineHeight) || '1.5';
            window._currentStickyFormat.lineheight = curLh;

            if (window.quillEditor) {
                window.quillEditor.format('align', curAlign === 'left' ? false : curAlign, 'silent');
                if (fallbackColor) {
                    window.quillEditor.format('color', fallbackColor, 'silent');
                }
                if (curLh) {
                    window.quillEditor.format('lineheight', curLh, 'silent');
                }
            }
            const curFmt = window.quillEditor.getFormat();
            if (curFmt && Object.keys(curFmt).length > 0) {
                window._currentStickyFormat = { ...window._currentStickyFormat, ...curFmt };
                if (!curFmt.align) {
                    window._currentStickyFormat.align = curAlign;
                }
                if (!curFmt.lineheight) {
                    window._currentStickyFormat.lineheight = curLh;
                }
            }

            const lhPicker = document.querySelector('.ql-toolbar .ql-lineheight');
            if (lhPicker) {
                if (typeof setupCustomLineHeightPicker === 'function' && !lhPicker._customLhInitialized) {
                    setupCustomLineHeightPicker(lhPicker);
                }
                const targetLh = window._currentStickyFormat.lineheight || curLh || '1.5';
                const lhPickerLabel = lhPicker.querySelector('.ql-picker-label');
                if (lhPickerLabel) lhPickerLabel.setAttribute('data-value', targetLh);
                const lhInput = lhPicker.querySelector('.ql-lineheight-input');
                if (lhInput && document.activeElement !== lhInput) lhInput.value = targetLh;
            }

            if (isUserFocusedBeforeSync) {
                const len = window.quillEditor.getLength();
                window.quillEditor.setSelection(Math.max(0, len - 1), 0, 'silent');
            } else {
                window.quillEditor.blur();
                window.quillEditor.setSelection(null, 'silent');
                if (window.quillEditor.root && document.activeElement === window.quillEditor.root) {
                    window.quillEditor.root.blur();
                }
                const iframe = document.getElementById('main-iframe');
                if (iframe && iframe.contentWindow) {
                    iframe.contentWindow.focus();
                }
            }

            if (typeof window.updateQuillAutoContrast === 'function') {
                window.updateQuillAutoContrast(window.quillEditor);
            }

            requestAnimationFrame(() => {
                state._isLoadingShapeContent = false;
            });
        }, 30);
    }
}

// 3.10 Dynamically relocate active panels into Target Body (Docked or Floating)
function _relocatePropertyPanels(isDocked) {
    const targetBody = isDocked
        ? document.getElementById('sidebar-inspector-body')
        : document.getElementById('floating-inspector-body');

    if (targetBody) {
        if (window.InspectorActionBar && typeof window.InspectorActionBar.relocate === 'function') {
            window.InspectorActionBar.relocate(targetBody);
        } else {
            const selectionBar = document.getElementById('selection-actions-bar');
            if (selectionBar) {
                if (selectionBar.parentElement !== targetBody) {
                    targetBody.insertBefore(selectionBar, targetBody.firstChild);
                }
                selectionBar.style.setProperty('display', 'flex', 'important');
            }
        }
        const sections = [
            DOM.shapePropSection, DOM.buttonPropSection, DOM.illustrationPropSection, DOM.iconPropSection,
            DOM.objectLinkPropSection || document.getElementById('object-link-inspector-section'),
            DOM.textPropSection, DOM.tablePropSection,
            DOM.linePropSection, DOM.checkboxRadioPropSection,
            DOM.textboxTextareaPropSection, DOM.searchbarPropSection, DOM.stepperPropSection, DOM.selectboxPropSection,
            DOM.fileuploadPropSection, DOM.alertPropSection, (DOM.popupPropSection || document.getElementById('popup-inspector-section')),
            DOM.datePickerPropSection, DOM.togglePropSection, DOM.accordionPropSection, DOM.gridPropSection,
            DOM.adminSettingsPropSection, DOM.tabPropSection,
            DOM.cursorPropSection || document.getElementById('cursor-inspector-section'),
            DOM.webeditorPropSection || document.getElementById('webeditor-inspector-section'),
            DOM.ratingPropSection || document.getElementById('rating-inspector-section')
        ];
        sections.forEach(sec => {
            const actualSec = (sec instanceof Node) ? sec : (sec && sec.id ? document.getElementById(sec.id) : null);
            if (actualSec && actualSec instanceof Node && (actualSec.style.display === 'block' || actualSec.style.display === 'flex')) {
                targetBody.appendChild(actualSec);
            }
        });
        if (typeof _syncAtomDisabledProps === 'function' && state.selectedComponent) {
            _syncAtomDisabledProps(state.selectedComponent);
        }
    }
}

// 3.11 Handle No Selection State
function _handleNoSelection() {
    window.restorePropertiesSections();
    if (typeof window.setSidebarInspectorVisible === 'function') {
        window.setSidebarInspectorVisible(false);
    }
    const floatingInspector = document.getElementById('floating-inspector-card');
    if (floatingInspector) {
        floatingInspector.style.setProperty('display', 'none', 'important');
        if (!state.floatingCustomPos) {
            floatingInspector.style.right = '24px';
            floatingInspector.style.left = 'auto';
            floatingInspector.style.bottom = '24px';
            floatingInspector.style.top = 'auto';
        }
    }
    state.isEditing = false;
    state.editingIndex = -1;
    if (typeof window.syncInspectorContextHeader === 'function') {
        window.syncInspectorContextHeader(null, null);
    }
    if (window.InspectorActionBar && typeof window.InspectorActionBar.hide === 'function') {
        window.InspectorActionBar.hide();
    } else {
        if (DOM.selectionBar) DOM.selectionBar.style.display = 'none';
        const groupDimBar = document.getElementById('group-dimension-bar');
        if (groupDimBar) groupDimBar.style.setProperty('display', 'none', 'important');
        const scrollPinBar = document.getElementById('selection-scroll-pin-bar');
        if (scrollPinBar) scrollPinBar.style.setProperty('display', 'none', 'important');
    }
}

// --- Master Property Coordinator & Dispatcher ---
window.updateProperties = function (compStyles, isNewSelectionExplicit) {
    const activeEl = document.activeElement;
    const isBtn = activeEl && (activeEl.tagName === 'BUTTON' || !!activeEl.closest('button'));
    const isNewComp = (typeof isNewSelectionExplicit === 'boolean')
        ? isNewSelectionExplicit
        : Boolean(compStyles && compStyles.id && (
            (state.previousEditingIndex !== undefined && compStyles.id !== state.previousEditingIndex) ||
            (state._lastInspectorCompId !== undefined && compStyles.id !== state._lastInspectorCompId) ||
            compStyles.id !== state.editingIndex
        ));

    // If selecting a different component, clear residual parent focus to ensure immediate synchronization
    if (isNewComp && activeEl && typeof activeEl.blur === 'function') {
        activeEl.blur();
    }

    const currentActiveEl = document.activeElement;
    const isTypingInInspector = !isBtn && currentActiveEl && !isNewComp && (
        currentActiveEl.tagName === 'INPUT' ||
        currentActiveEl.tagName === 'TEXTAREA' ||
        currentActiveEl.tagName === 'SELECT' ||
        currentActiveEl.isContentEditable ||
        currentActiveEl.classList.contains('v4-prop-input') ||
        currentActiveEl.classList.contains('admin-col-label-input') ||
        currentActiveEl.classList.contains('grid-col-name-input') ||
        currentActiveEl.classList.contains('accordion-sub-input')
    );

    if (isTypingInInspector) {
        return;
    }

    window.restorePropertiesSections(isNewComp);
    const pm = state.projectMetadata || {};
    if (!DOM.metadataPanel) return;

    // 1. Update Top Metadata Bar & Footer
    _syncTopMetadataBar(pm);

    // Keep Read-Only viewer clean: suppress authoring object inspectors on canvas click
    if (window.state && window.state.isReadOnly) {
        _handleNoSelection();
        return;
    }

    // 2. Update Sidebar Panels based on selected component
    const hasSelection = (window.state && window.state.selectedIds && window.state.selectedIds.length > 0);
    if (compStyles || hasSelection) {
        if (compStyles) {
            state.selectedComponent = { id: compStyles.id, ...compStyles };
            state.selectedComponentStyles = compStyles;
        } else {
            state.selectedComponent = null;
            state.selectedComponentStyles = null;
        }

        // Apply docked vs floating layout
        const isDocked = _applyInspectorDockMode();

        // Hide all sections first & return active sections to storage
        window.restorePropertiesSections(isNewComp);
        const curActiveEl = document.activeElement;
        const curIsBtn = curActiveEl && curActiveEl.tagName === 'BUTTON';
        const isTypingInAdminProps = !curIsBtn && curActiveEl && (curActiveEl.classList.contains('admin-col-label-input') || curActiveEl.classList.contains('admin-row-height-input') || curActiveEl.id === 'prop-admin-group-header-title' || curActiveEl.id === 'prop-admin-label-width-slider' || curActiveEl.id === 'prop-admin-label-width-number' || curActiveEl.id === 'prop-width-admin' || curActiveEl.id === 'prop-height-admin');

        _hideAllPropertySections(isTypingInAdminProps);

        if (compStyles) {
            state.isEditing = true;
            state.editingType = _detectComponentType(compStyles);

            // Show relevant section and sync controls
            _syncComponentTypeProperties(compStyles, state.editingType);
            _syncCommonPropertyControls(compStyles, state.editingType, isNewComp);
        } else {
            // Case: Multi-selection without compStyles
            state.isEditing = true;
            state.editingType = 'multi';
        }

        // Show/Hide buttons inside selection-actions-bar based on selection count and type
        _syncSelectionActionBar(compStyles);
        if (typeof window.syncInspectorContextHeader === 'function') {
            window.syncInspectorContextHeader(compStyles, state.editingType);
        }

        // Load content to Quill
        _syncQuillContent(compStyles, state.editingType);

        // Dynamically move active panels into target inspector body (Docked or Floating)
        _relocatePropertyPanels(isDocked);
    } else {
        _handleNoSelection();
    }
    state._lastInspectorCompId = compStyles ? compStyles.id : null;
};

// Component property synchronizers decoupled to assets/vctrl_inspector_sync.js (window.InspectorPropertySync)


// Category metadata is unified in assets/vctrl_common.js SSOT (window.getCategoryData)

let flyoutHideTimer = null;
let currentFlyoutScreen = null;

// Screen list and flyout delegated to vctrl_screen_manager.js

// --- 4. Library & Editor (Delegated to vctrl_component_library.js) ---
// Global Color Palette delegated to vctrl_color_picker.js

if (typeof window.preserveConsecutiveSpaces !== 'function') {
    window.preserveConsecutiveSpaces = (html) => (window.InspectorTextFormatter?.preserveConsecutiveSpaces ? window.InspectorTextFormatter.preserveConsecutiveSpaces(html) : html);
}


// --- 4. Library & Editor (Quill Rich Text Editor decoupled to assets/inspector/inspector_quill.js) ---
// --- 5. Init Events & Listeners ---
if (DOM.btnToggleLeft) DOM.btnToggleLeft.onclick = () => window.toggleSidebar('left');
if (DOM.btnToggleRight) DOM.btnToggleRight.onclick = () => window.toggleSidebar('right');
document.querySelectorAll('.tab-btn').forEach(btn => btn.onclick = () => window.switchSidebarTab(btn.dataset.tab));
_bindScrollPinEvents();
if (DOM.btnAddDescription) {
    DOM.btnAddDescription.onclick = () => {
        if (typeof window.handleTextCreation === 'function') window.handleTextCreation();
    };
}
if (DOM.btnCancelEdit) {
    DOM.btnCancelEdit.onclick = () => {
        const modal = document.getElementById('edit-screen-modal') || DOM.editScreenModal;
        if (modal) modal.classList.remove('active');
    };
}

// Floating & Sidebar Inspector Card Controls
const btnFloatingMinimize = document.getElementById('btn-floating-minimize');
const btnFloatingSwap = document.getElementById('btn-floating-swap');
const btnFloatingDock = document.getElementById('btn-floating-dock');
const btnFloatingClose = document.getElementById('btn-floating-close');
const btnSidebarPopout = document.getElementById('btn-sidebar-popout');
const btnSidebarCloseProps = document.getElementById('btn-sidebar-close-props');
const floatingInspectorCard = document.getElementById('floating-inspector-card');

if (floatingInspectorCard) {
    // Isolate wheel scrolling on object properties panel to prevent canvas dragging/panning
    floatingInspectorCard.addEventListener('wheel', (e) => {
        e.stopPropagation();
    }, { passive: true });

    // Real Free Dragging for Floating Inspector Header (with Iframe Occlusion Protection)
    const floatingHeader = floatingInspectorCard.querySelector('.floating-inspector-header');
    if (floatingHeader) {
        let _isDraggingCard = false;
        let _dragOffsetX = 0;
        let _dragOffsetY = 0;

        floatingHeader.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            if (e.target.closest('button, .floating-inspector-header-btn')) return;
            const canvasEl = document.getElementById('canvas');
            if (!canvasEl) return;

            e.preventDefault();
            e.stopPropagation();
            const cardRect = floatingInspectorCard.getBoundingClientRect();
            _isDraggingCard = true;
            _dragOffsetX = e.clientX - cardRect.left;
            _dragOffsetY = e.clientY - cardRect.top;
            floatingHeader.classList.add('is-dragging');

            const iframeEl = document.getElementById('main-iframe');
            if (iframeEl) iframeEl.style.pointerEvents = 'none';

            const onCardMove = (ev) => {
                if (!_isDraggingCard) return;
                const cRect = canvasEl.getBoundingClientRect();
                const cardW = floatingInspectorCard.offsetWidth || 320;
                const cardH = Math.min(floatingInspectorCard.offsetHeight || 120, 80);
                let nextLeft = ev.clientX - cRect.left - _dragOffsetX;
                let nextTop = ev.clientY - cRect.top - _dragOffsetY;
                nextLeft = Math.max(8, Math.min(nextLeft, Math.max(8, cRect.width - cardW - 8)));
                nextTop = Math.max(8, Math.min(nextTop, Math.max(8, cRect.height - cardH - 8)));

                floatingInspectorCard.style.left = Math.round(nextLeft) + 'px';
                floatingInspectorCard.style.top = Math.round(nextTop) + 'px';
                floatingInspectorCard.style.right = 'auto';
                floatingInspectorCard.style.bottom = 'auto';
                state.floatingCustomPos = { left: Math.round(nextLeft), top: Math.round(nextTop) };
            };

            const onCardUp = () => {
                if (!_isDraggingCard) return;
                _isDraggingCard = false;
                floatingHeader.classList.remove('is-dragging');
                const iframeRestore = document.getElementById('main-iframe');
                if (iframeRestore && state.tool !== 'hand' && !state.isHandMode && !document.body.classList.contains('res-narrow')) {
                    iframeRestore.style.pointerEvents = 'auto';
                }
                window.removeEventListener('mousemove', onCardMove);
                window.removeEventListener('mouseup', onCardUp);
            };

            window.addEventListener('mousemove', onCardMove);
            window.addEventListener('mouseup', onCardUp);
        });

        window.addEventListener('resize', () => {
            if (!state.floatingCustomPos || floatingInspectorCard.style.display === 'none') return;
            const canvasEl = document.getElementById('canvas');
            if (!canvasEl) return;
            const maxW = canvasEl.clientWidth || window.innerWidth;
            const maxH = canvasEl.clientHeight || window.innerHeight;
            const cardW = floatingInspectorCard.offsetWidth || 320;
            const clampedL = Math.max(8, Math.min(state.floatingCustomPos.left, Math.max(8, maxW - cardW - 8)));
            const clampedT = Math.max(8, Math.min(state.floatingCustomPos.top, Math.max(8, maxH - 60)));
            state.floatingCustomPos = { left: Math.round(clampedL), top: Math.round(clampedT) };
            floatingInspectorCard.style.left = state.floatingCustomPos.left + 'px';
            floatingInspectorCard.style.top = state.floatingCustomPos.top + 'px';
        });
    }

    if (btnFloatingMinimize) {
        btnFloatingMinimize.onclick = (e) => {
            e.stopPropagation();
            const isMin = floatingInspectorCard.classList.toggle('minimized');
            const icon = btnFloatingMinimize.querySelector('.material-icons-outlined');
            if (icon) {
                icon.innerText = isMin ? 'keyboard_arrow_up' : 'keyboard_arrow_down';
            }
            btnFloatingMinimize.title = isMin ? '펼치기' : '최소화';
        };
    }

    if (btnFloatingSwap) {
        btnFloatingSwap.onclick = (e) => {
            e.stopPropagation();
            state.floatingCustomPos = null;
            const currentSide = state.floatingSide || 'right';
            const nextSide = (currentSide === 'right') ? 'left' : 'right';
            state.floatingSide = nextSide;
            try { localStorage.setItem('bychoi_inspector_floating_side', nextSide); } catch (_) { }
            floatingInspectorCard.style.bottom = '24px';
            floatingInspectorCard.style.top = 'auto';
            if (nextSide === 'left') {
                floatingInspectorCard.style.left = '24px';
                floatingInspectorCard.style.right = 'auto';
            } else {
                floatingInspectorCard.style.right = '24px';
                floatingInspectorCard.style.left = 'auto';
            }
        };
    }

    if (btnFloatingDock) {
        btnFloatingDock.onclick = (e) => {
            e.stopPropagation();
            state.inspectorMode = 'docked';
            try { localStorage.setItem('bychoi_inspector_mode', 'docked'); } catch (_) { }
            window.restorePropertiesSections();
            floatingInspectorCard.style.setProperty('display', 'none', 'important');
            if (typeof window.updateProperties === 'function') {
                window.updateProperties(state.selectedComponentStyles || null);
            }
        };
    }
}

if (btnSidebarPopout) {
    btnSidebarPopout.onclick = (e) => {
        e.stopPropagation();
        state.inspectorMode = 'floating';
        try { localStorage.setItem('bychoi_inspector_mode', 'floating'); } catch (_) { }
        window.restorePropertiesSections();
        if (typeof window.setSidebarInspectorVisible === 'function') {
            window.setSidebarInspectorVisible(false);
        }
        if (typeof window.updateProperties === 'function') {
            window.updateProperties(state.selectedComponentStyles || null);
        }
    };
}

// Central Single Source of Truth for Deselection (Object & Inspector)
window.deselectAll = function () {
    if (typeof window.closeV4ColorPalette === 'function') {
        window.closeV4ColorPalette();
    }
    // 1. Restore dynamically mounted properties sections to storage container
    if (typeof window.restorePropertiesSections === 'function') {
        window.restorePropertiesSections();
    }
    // 2. Hide sidebar inspector header & return to Library tab without force-opening collapsed sidebar
    if (typeof window.setSidebarInspectorVisible === 'function') {
        window.setSidebarInspectorVisible(false);
    }
    if (typeof window.switchSidebarTab === 'function') {
        window.switchSidebarTab('editor', { autoOpen: false });
    }
    // 3. Hide floating inspector card if displayed
    const floatingCard = document.getElementById('floating-inspector-card');
    if (floatingCard) {
        floatingCard.style.setProperty('display', 'none', 'important');
    }
    // 4. Clear grouping manager selection
    if (window.GroupingManager) {
        if (typeof window.GroupingManager.setSelectedIds === 'function') {
            window.GroupingManager.setSelectedIds([]);
        }
        if (typeof window.GroupingManager.updateSelectionUI === 'function') {
            try { window.GroupingManager.updateSelectionUI(); } catch (_) { }
        }
    }
    // 5. Clear connectors selection
    if (window.ConnectorEngine && typeof window.ConnectorEngine.clearSelection === 'function') {
        try { window.ConnectorEngine.clearSelection(); } catch (_) { }
    }
    // 6. Clear global state
    if (window.state) {
        window.state.selectedIds = [];
        window.state.isEditing = false;
        window.state.editingIndex = -1;
        window.state.selectedComponent = null;
        window.state.selectedComponentStyles = null;
    }
    // 7. Update properties panel to empty/null
    if (typeof window.updateProperties === 'function') {
        window.updateProperties(null);
    }
    // 8. Clear SmartGuides
    if (window.SmartGuide && typeof window.SmartGuide.clearGuides === 'function') {
        window.SmartGuide.clearGuides(true);
    }
    // 9. Dispatch BYCHOI_DESELECT to parent MessageHub subscribers
    if (window.MessageHub) {
        window.MessageHub.send(window, 'BYCHOI_DESELECT');
    }
    // 10. Notify iframe to clear canvas selection and handles
    const iframe = document.getElementById('main-iframe') || (window.DOM && window.DOM.iframe);
    if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type: 'BYCHOI_DESELECT' }, '*');
    }
};

if (btnSidebarCloseProps) {
    btnSidebarCloseProps.onclick = (e) => {
        e.stopPropagation();
        window.deselectAll();
    };
}

if (btnFloatingClose) {
    btnFloatingClose.onclick = (e) => {
        e.stopPropagation();
        window.deselectAll();
    };
}

// History popup and handlers delegated to vctrl_screen_manager.js

// Global function to sync Arrow/Triangle Direction Buttons UI
window._syncArrowDirBtns = (currentDir) => {
    const targetDir = currentDir || 'right';
    document.querySelectorAll('.v4-arrow-dir-btn').forEach(b => {
        const isTarget = (b.dataset.dir === targetDir);
        b.style.cssText = '';
        if (typeof window.highlightActive === 'function') {
            window.highlightActive(b, isTarget);
        } else {
            b.classList.toggle('active', isTarget);
        }
    });
};

// Global function to sync Line (Straight) Editor UI (Delegated to vctrl_connectors.js)
if (typeof window._syncLineEditorProps !== 'function') {
    window._syncLineEditorProps = (compStyles) => {
        // Delegated to vctrl_connectors.js once loaded
    };
}


// System Modals (showLoading, hideLoading, showAuthModal, hideAuthModal) decoupled to assets/vctrl_system_modals.js
// --- 6. Search Event Handling ---
window.editorSearchQuery = '';
(function initSidebarSearch() {
    const searchInput = document.getElementById('sidebar-search-input');
    const searchClear = document.getElementById('sidebar-search-clear');
    if (searchInput) {
        searchInput.oninput = () => {
            const val = searchInput.value;
            window.editorSearchQuery = val;
            if (searchClear) {
                searchClear.style.setProperty('display', val ? 'block' : 'none', 'important');
            }
            window.renderAtomicLibrary();
        };
    }
    if (searchClear) {
        searchClear.onclick = () => {
            if (searchInput) {
                searchInput.value = '';
                window.editorSearchQuery = '';
                searchClear.style.setProperty('display', 'none', 'important');
                searchInput.focus();
                window.renderAtomicLibrary();
            }
        };
    }
})();
if (window.MessageHub) {
    MessageHub.subscribe('BYCHOI_DESELECT', () => {
        if (window.state) {
            window.state.selectedIds = [];
        }
        window.updateProperties(null);
    });
}


// Auto-initialize global color palette popover
if (typeof window.initV4GlobalColorPalette === 'function') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', window.initV4GlobalColorPalette);
    } else {
        window.initV4GlobalColorPalette();
    }
}

console.log("[VCTRL INSPECTOR] UI Controller fully loaded and cleaned.");


// Reset transparency badge when any color picker input changes
document.addEventListener('input', function (e) {
    if (!e.target) return;
    const colorIds = {
        'shape-bg-color': 'shape-bg-wrapper',
        'shape-border-color': 'shape-border-wrapper',
        'table-border-color': 'table-border-wrapper',
        'cell-bg-color': 'cell-bg-wrapper',
        'icon-border-color': 'icon-border-wrapper',
        'prop-button-bg-color': 'button-bg-wrapper',
        'prop-button-border-color': 'button-border-wrapper',
        'prop-toggle-color': 'toggle-color-wrapper'
    };
    const wrapperId = colorIds[e.target.id];
    if (wrapperId) {
        const wrapper = document.getElementById(wrapperId);
        if (wrapper) wrapper.classList.remove('transparent-active');
    }
});

// Central inspector event re-binding and initialization (Unified SSOT)
window.initAllInspectorEvents = function () {
    const safeRun = (fn, name) => {
        try { if (typeof fn === 'function') fn(); }
        catch (e) { console.warn("[VCTRL INSPECTOR] " + name + " failed:", e); }
    };

    safeRun(window.rebindInspectorDOM, 'rebindInspectorDOM');
    safeRun(() => window.InspectorAtoms?.bindCheckboxRadioEvents?.(), 'InspectorAtoms.bindCheckboxRadioEvents');
    safeRun(() => window.InspectorAtoms?.bindTextboxTextareaEvents?.(), 'InspectorAtoms.bindTextboxTextareaEvents');
    safeRun(() => window.InspectorAtoms?.bindSearchBarEvents?.(), 'InspectorAtoms.bindSearchBarEvents');
    safeRun(() => window.InspectorAtoms?.bindStepperEvents?.(), 'InspectorAtoms.bindStepperEvents');
    safeRun(() => window.InspectorAtoms?.bindSelectboxEvents?.(), 'InspectorAtoms.bindSelectboxEvents');
    safeRun(() => window.InspectorAtoms?.bindFileuploadEvents?.(), 'InspectorAtoms.bindFileuploadEvents');
    safeRun(() => window.InspectorAtoms?.bindAlertEvents?.(), 'InspectorAtoms.bindAlertEvents');
    safeRun(() => window.InspectorAtoms?.bindButtonEvents?.(), 'InspectorAtoms.bindButtonEvents');
    safeRun(() => window.InspectorAtoms?.bindDatePickerEvents?.(), 'InspectorAtoms.bindDatePickerEvents');
    safeRun(() => (window.InspectorAtoms?.bindToggleEvents || window.initToggleEvents)?.(), 'InspectorAtoms.bindToggleEvents');
    safeRun(() => (window.InspectorAccordion?.bindAccordionEvents || window.InspectorAccordion?.bindEvents || window.initAccordionEvents)?.(), 'InspectorAccordion.bindAccordionEvents');
    safeRun(() => window.InspectorGrid?.bindEvents?.(), 'InspectorGrid.bindEvents');
    safeRun(() => window.InspectorTable?.bindEvents?.(), 'InspectorTable.bindEvents');
    safeRun(() => window.InspectorShapes?.bindEvents?.(), 'InspectorShapes.bindEvents');
    safeRun(window.initCursorEvents || (window.InspectorAtoms && window.InspectorAtoms.initCursorEvents), 'initCursorEvents');
    safeRun(() => window.InspectorRating?.bindEvents?.(), 'InspectorRating.bindEvents');
    safeRun(_bindScrollPinEvents, '_bindScrollPinEvents');
    safeRun(() => window.InspectorObjectLink?.bindEvents?.(), 'InspectorObjectLink.bindEvents');
};

// Backward-compatible global aliases for atom/domain event triggers
window.initCheckboxRadioEvents = () => window.InspectorAtoms?.bindCheckboxRadioEvents?.();
window.initTextboxTextareaEvents = () => window.InspectorAtoms?.bindTextboxTextareaEvents?.();
window.initSearchbarEvents = () => window.InspectorAtoms?.bindSearchBarEvents?.();
window.initStepperEvents = () => window.InspectorAtoms?.bindStepperEvents?.();
window.initSelectboxEvents = () => window.InspectorAtoms?.bindSelectboxEvents?.();
window.initFileuploadEvents = () => window.InspectorAtoms?.bindFileuploadEvents?.();
window.initAlertEvents = () => window.InspectorAtoms?.bindAlertEvents?.();
window.initButtonEvents = () => window.InspectorAtoms?.bindButtonEvents?.();
window.initDatePickerEvents = () => window.InspectorAtoms?.bindDatePickerEvents?.();
window.initAccordionEvents = () => window.InspectorAccordion?.bindAccordionEvents?.();
window.initGridEvents = () => window.InspectorGrid?.bindEvents?.();
window.initToggleEvents = () => window.InspectorAtoms?.bindToggleEvents?.();