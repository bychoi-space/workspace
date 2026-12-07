/**
 * vctrl_core.js - Central Orchestrator for bychoi workspace Studio
 * Responsibility: State management, Message routing, Save/Load orchestration.
 */

console.log("%c [VCTRL CORE] Initializing Engine... ", "background: #6366f1; color: #fff; font-weight: bold; padding: 4px; border-radius: 4px;");

if (!window.DOM) window.DOM = {};

// 1. Global State Management (SSOT)
window.state = {
    currentProject: null,
    activeFile: null,
    projectMetadata: null,
    globalComponents: [],
    tool: 'select',
    transform: { x: 0, y: 0, scale: 1 },
    debugMode: true,
    isDragging: false,
    draggingPinIndex: null,
    dragLayerRect: null,
    startX: 0, startY: 0,
    screens: [],
    connectors: [],
    get isReadOnly() { return (window.ghConfig && window.ghConfig.isReadOnly) || false; },
    hasUnsavedChanges: false,
    isEditing: false,
    editingIndex: -1
};

// Streamlined Engine Script Assembler with In-Memory Caching
let _cachedEngineScriptBlock = null;

window.invalidateEngineScriptCache = function () {
    _cachedEngineScriptBlock = null;
};

// Structured Registry for Inlined Engine Scripts (Order & Dependency SSOT)
const ENGINE_SCRIPT_REGISTRY = [
    { name: 'Common', key: 'v4CommonScript' },
    { name: 'Typography', key: 'v4TypographyScript' },
    { name: 'Undo', key: 'v4UndoScript' },
    { name: 'Table', key: 'v4TableScript' },
    { name: 'TextMeasurer', key: 'v4TextMeasurerScript' },
    { name: 'UIAtoms', key: 'v4UIAtomsScript' },
    { name: 'UIAtomsInputs', key: 'v4UIAtomsInputsScript' },
    { name: 'UIAtomsWebEditor', key: 'v4UIAtomsWebEditorScript' },
    { name: 'UIAtomsCursor', key: 'v4UIAtomsCursorScript' },
    { name: 'UIAtomsRating', key: 'v4UIAtomsRatingScript' },
    { name: 'DesignSystemAtoms', key: 'v4DesignSystemAtomsScript' },
    { name: 'DesignSystemShapesTables', key: 'v4DesignSystemShapesTablesScript' },
    { name: 'DesignSystem', key: 'v4DesignSystemScript' },
    { name: 'ClipboardObjects', key: 'v4ClipboardObjectsScript' },
    { name: 'FormatPainter', key: 'v4FormatPainterScript' },
    { name: 'Shortcuts', key: 'v4ShortcutsScript' },
    { name: 'ObjectShape', key: 'v4ObjectShapeScript' },
    { name: 'ObjectConnector', key: 'v4ObjectConnectorScript' },
    { name: 'DragResize', key: 'v4DragResizeScript' },
    { name: 'PortConnector', key: 'v4PortConnectorScript' },
    { name: 'Grid', key: 'v4GridScript' },
    { name: 'Accordion', key: 'v4AccordionScript' },
    { name: 'Tab', key: 'v4TabScript' },
    { name: 'ResponsiveSmartGuideMath', key: 'v4ResponsiveSmartGuideMathScript' },
    { name: 'ResponsiveSmartGuide', key: 'v4ResponsiveSmartGuideScript' },
    { name: 'ResponsivePins', key: 'v4ResponsivePinsScript' },
    { name: 'IframeStyleExtractor', key: 'v4IframeStyleExtractorScript' },
    { name: 'IframeDimmedLayer', key: 'v4IframeDimmedLayerScript' },
    { name: 'IframeLayering', key: 'v4IframeLayeringScript' },
    { name: 'IframeInserter', key: 'v4IframeInserterScript' },
    { name: 'SelectionAdorner', key: 'v4SelectionAdornerScript' },
    { name: 'ImageCrop', key: 'v4ImageCropScript' },
    { name: 'IframeLink', key: 'v4IframeLinkScript' },
    { name: 'CoreScript', key: 'v4Script' },
    { name: 'ResponsiveMultiselect', key: 'v4ResponsiveMultiselectScript' },
    { name: 'ScrollPin', key: 'v4ScrollPinScript' }
];

function getInlinedEngineScript() {
    if (_cachedEngineScriptBlock && window.__DEV_NO_CACHE__ !== true) {
        return _cachedEngineScriptBlock;
    }
    const assembledParts = ENGINE_SCRIPT_REGISTRY.map(item => {
        const code = window[item.key];
        if (!code) {
            console.warn('[Engine Pipeline] Script missing or empty:', item.name, item.key);
            return '';
        }
        return code;
    });

    _cachedEngineScriptBlock = '<script id="v4-inlined-script">\n' +
        '// Engine Script Initialized: ' + Date.now() + '\n' +
        assembledParts.join('\n') + '\n</script>';
    return _cachedEngineScriptBlock;
}

// --- Screen Loading Sub-modules ---

function _prepareScreenViewport(DOM, fileName) {
    if (DOM.iframe) DOM.iframe.style.pointerEvents = 'auto';
    if (DOM.pinsLayer) DOM.pinsLayer.style.pointerEvents = 'none';
    if (DOM.canvas) DOM.canvas.classList.remove('hand-active');
    if (window.state) {
        window.state.isHandMode = false;
        window.state.isImageCropping = false;
    }
    if (typeof window._syncImageCropUI === 'function') {
        window._syncImageCropUI({ active: false, isCropped: false });
    }

    if (state.isEditing && typeof window.closeActiveEditor === 'function') {
        window.closeActiveEditor(true);
    }

    // Clear residual parent-side component selection from outgoing screen so updateProperties
    // does not treat previous screen's selectedIds as active and force-open a collapsed right sidebar
    if (window.GroupingManager && typeof window.GroupingManager.setSelectedIds === 'function') {
        window.GroupingManager.setSelectedIds([]);
    }
    if (window.ConnectorEngine && typeof window.ConnectorEngine.clearSelection === 'function') {
        try { window.ConnectorEngine.clearSelection(); } catch (_) { }
    }
    if (window.state) {
        window.state.selectedIds = [];
        window.state.linkHotspots = [];
        window.state.isEditing = false;
        window.state.editingIndex = -1;
        window.state.previousEditingIndex = -1;
        window.state._lastInspectorCompId = null;
        window.state.selectedComponent = null;
        window.state.selectedComponentStyles = null;
    }

    if (typeof window.showLoading === 'function') window.showLoading("Loading: " + fileName);
    if (DOM.placeholder) DOM.placeholder.style.display = 'none';
}

function _detectScreenResponsive(fileName, content) {
    if (!content) return false;

    // Fast-track: Cover templates and process screens are never responsive dual-frame screens
    const scMeta = (state.projectMetadata && state.projectMetadata.screens) ? state.projectMetadata.screens[fileName] : null;
    const scType = scMeta?.type;
    const scTpl = scMeta?.template;
    if (scType === 'cover' || scTpl === 'template_cover.html') return false;

    // Strip scripts and styles to prevent false-positive keyword matches from engine code
    const cleanHtml = content
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

    return Boolean(
        (fileName && (
            fileName.toLowerCase().includes('responsive') ||
            fileName.toLowerCase().includes('mobile_compare') ||
            fileName.toLowerCase().includes('admin_pc')
        )) ||
        cleanHtml.includes('pc-browser-frame') ||
        cleanHtml.includes('class="pc-frame"') ||
        cleanHtml.includes('pc-content-area') ||
        cleanHtml.includes('mobile-compare-page') ||
        cleanHtml.includes('mobile-content-area') ||
        cleanHtml.includes('pc-content-inner') ||
        cleanHtml.includes('mobile-content-inner') ||
        cleanHtml.includes('frame-column') ||
        (scType === 'responsive-ui' ||
            scTpl === 'template_responsive_pc_mobile.html' ||
            scTpl === 'template_admin_pc_scroll.html' ||
            scTpl === 'template_responsive_mobile_compare.html')
    );
}

function _compileScreenHtml(content, fileName, isResponsive) {
    let finalContent = (typeof window.upgradeBychoiMarkupNamespace === 'function')
        ? window.upgradeBychoiMarkupNamespace(content)
        : content;

    // Ensure Pretendard Variable WebFont CDN is loaded in iframe head
    const pretendardCdnTag = '<link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css">';
    if (!finalContent.includes('pretendard') && finalContent.includes('</head>')) {
        finalContent = finalContent.replace('</head>', pretendardCdnTag + '\n</head>');
    }

    // Inject/Update Styles
    const styleBlock = '<style id="v4-inlined-style">\n' + window.v4Styles + '\n</style>';
    if (finalContent.includes('id="v4-inlined-style"')) {
        finalContent = finalContent.replace(/<style id="v4-inlined-style">[\s\S]*?<\/style>/i, styleBlock);
    } else if (finalContent.includes('</head>')) {
        finalContent = finalContent.replace('</head>', styleBlock + '\n</head>');
    }

    // Inject Scoped Responsive Frame Styles ONLY into authentic Responsive templates/screens
    if (isResponsive && window.responsiveFrameStyles) {
        const scopedBlock = '<style id="v4-responsive-frame-style">\n' + window.responsiveFrameStyles + '\n</style>';
        finalContent = finalContent.replace(/<style id="v4-responsive-frame-style">[\s\S]*?<\/style>/gi, '');
        finalContent = finalContent.replace('</head>', scopedBlock + '\n</head>');
    } else {
        // Enforce cleanup if non-responsive screen retained leftover responsive frame style
        finalContent = finalContent.replace(/<style id="v4-responsive-frame-style">[\s\S]*?<\/style>/gi, '');
    }

    // Inject/Update Script
    const scriptBlock = getInlinedEngineScript();
    finalContent = finalContent.replace(/<script id="v4-inlined-script">[\s\S]*?<\/script>/gi, '');

    // Fast and safe script stripping loop to prevent ReDoS / catastrophic backtracking on large HTML screens
    const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
    const keywords = [
        'V4UndoManager', 'reorderAllPins', 'v4Script', 'v4ShortcutsScript',
        'v4DesignSystemAtomsScript', 'v4DesignSystemShapesTablesScript', 'v4DesignSystemScript', 'v4TextMeasurerScript', 'v4UIAtomsScript', 'v4UIAtomsInputsScript', 'v4UIAtomsCursorScript',
        'v4CommonScript', 'v4ObjectTextScript', 'v4ObjectShapeScript',
        'v4ObjectTableScript', 'v4ObjectConnectorScript', 'v4ConnectorScript',
        'v4GridScript', 'v4AccordionScript', 'v4TabScript', 'v4ResponsivePinsScript', 'spawnResponsiveDualPins',
        'v4IframeDimmedLayerScript', 'V4DimmedLayer',
        'v4ImageCropScript', 'V4ImageCropEngine',
        'v4IframeLinkScript', 'openExternalUrlInNewTab',
        'BYCHOI_GROUP_SELECTED', 'GroupingManager', 'renderGrid', 'renderTabs'
    ];
    finalContent = finalContent.replace(scriptRegex, (match, scriptBody) => {
        if (/data-keep\s*=\s*["']true["']|id\s*=\s*["']ia-tree-script["']/i.test(match)) return match;
        const shouldStrip = keywords.some(keyword => scriptBody.includes(keyword));
        return shouldStrip ? '' : match;
    });

    // Inject the fresh script block right before </body>
    if (finalContent.includes('</body>')) {
        finalContent = finalContent.replace('</body>', scriptBlock + '\n</body>');
    } else {
        finalContent += '\n' + scriptBlock;
    }

    // Auto-update Project Cover template metadata upon loading
    const isCoverScreen = (state.projectMetadata && state.projectMetadata.screens && state.projectMetadata.screens[fileName]?.type === 'cover') || finalContent.includes('cover-jira-id') || finalContent.includes('cover-version');
    if (isCoverScreen && state.projectMetadata) {
        finalContent = syncCoverMetadata(finalContent, state.projectMetadata, false, fileName);
    }

    // Stamp transient shell theme onto <html ...> for zero-flash responsive frame label contrast (stripped on save by ScreenSanitizer)
    const initShellTheme = (window.ThemeManager && typeof window.ThemeManager.getEffectiveTheme === 'function')
        ? window.ThemeManager.getEffectiveTheme()
        : (document.documentElement.getAttribute('data-theme') || 'dark');
    finalContent = finalContent.replace(/\sdata-shell-theme=["'][^"']*["']/gi, '');
    finalContent = finalContent.replace(/<html\b/i, '<html data-shell-theme="' + (initShellTheme === 'light' ? 'light' : 'dark') + '"');

    return finalContent;
}

function _mountScreenIframe(iframe, finalContent, isResponsive, DOM) {
    if (window.DOM && !window.DOM.iframe) window.DOM.iframe = iframe;
    if (isResponsive) {
        iframe.classList.add('borderless-artboard');
    } else {
        iframe.classList.remove('borderless-artboard');
    }

    // Dynamic Screen-Aware Viewport: detect canvas width/height from screen HTML or fallback to 1600x900
    let screenW = 1600;
    let screenH = 900;
    const pageMatch = finalContent.match(/(?:\.page|\.artboard)\s*\{[^\x7D]*width:\s*(\d+)px[^}]*height:\s*(\d+)px/i);
    if (pageMatch) {
        screenW = parseInt(pageMatch[1], 10) || 1600;
        screenH = parseInt(pageMatch[2], 10) || 900;
    } else {
        const widthMatch = finalContent.match(/(?:\.page|\.artboard)\s*\{[^}]*width:\s*(\d+)px/i);
        if (widthMatch) screenW = parseInt(widthMatch[1], 10) || 1600;
    }

    iframe.style.width = screenW + 'px';
    iframe.style.height = screenH + 'px';
    const wrapper = (DOM && DOM.artboardWrapper) || document.getElementById('artboard-wrapper');
    if (wrapper) {
        wrapper.style.width = screenW + 'px';
        wrapper.style.height = screenH + 'px';
    }

    iframe.srcdoc = finalContent;
    iframe.style.display = 'block';

    const loadTimeout = setTimeout(() => {
        if (typeof window.hideLoading === 'function') window.hideLoading();
    }, 3000);

    iframe.onload = () => {
        clearTimeout(loadTimeout);
        if (typeof window.hideLoading === 'function') window.hideLoading();
        iframe.onload = null;

        if (iframe.contentWindow) {
            const curTheme = (window.ThemeManager && typeof window.ThemeManager.getEffectiveTheme === 'function')
                ? window.ThemeManager.getEffectiveTheme()
                : (document.documentElement.getAttribute('data-theme') || 'dark');
            const roFlag = Boolean(state.isReadOnly);
            if (window.MessageHub) {
                MessageHub.send(iframe.contentWindow, 'BYCHOI_SYNC_SHELL_THEME', { theme: curTheme });
                MessageHub.send(iframe.contentWindow, 'BYCHOI_SYNC_READONLY_STATE', { isReadOnly: roFlag });
            } else {
                iframe.contentWindow.postMessage({ type: 'BYCHOI_SYNC_SHELL_THEME', theme: curTheme }, '*');
                iframe.contentWindow.postMessage({ type: 'BYCHOI_SYNC_READONLY_STATE', isReadOnly: roFlag }, '*');
            }
            if (typeof window.syncFullscreenStateToIframe === 'function') {
                window.syncFullscreenStateToIframe();
            }
        }

        if (isResponsive && iframe.contentWindow) {
            const isGridVisible = localStorage.getItem('responsive_grid_visible') !== 'false';
            setTimeout(() => {
                if (window.MessageHub) {
                    MessageHub.send(iframe.contentWindow, 'BYCHOI_SET_RESPONSIVE_GRID', { visible: isGridVisible });
                }
            }, 80);
        }

        // Import legacy or responsive description pins ONCE, then render sidebar list
        if (isResponsive && iframe.contentWindow) {
            const descList = state.activeFile?.meta?.description || [];
            setTimeout(() => {
                if (window.MessageHub) {
                    MessageHub.send(iframe.contentWindow, 'BYCHOI_IMPORT_RESPONSIVE_PINS', { pins: descList });
                }
            }, 80);
        } else {
            const legacyPins = (state.activeFile?.meta?.description || []).filter(p => p.type === 'pin' || p.type === 'text' || p.text || p.html);
            if (iframe.contentWindow) {
                setTimeout(() => {
                    iframe.contentWindow.postMessage({ type: 'BYCHOI_IMPORT_PINS', pins: legacyPins }, '*');
                }, 80);
            }
        }
        if (typeof window.renderDescriptionList === 'function') {
            setTimeout(window.renderDescriptionList, 100);
        }
        if (window.InspectorDimmedLayer && typeof window.InspectorDimmedLayer.queryIframeState === 'function') {
            setTimeout(window.InspectorDimmedLayer.queryIframeState, 100);
        }

        setTimeout(() => {
            if (typeof window.centerView === 'function') {
                window.centerView();
                console.log('[INIT] Layout settled, ran centerView.');
            }
        }, 150);
    };
}

function _updateViewerProjectHeader(DOM) {
    const fileNameEl = (DOM && DOM.fileName) || document.getElementById('file-name-display');
    const projTitle = (state.projectMetadata && state.projectMetadata.title) || state.currentProject || '';
    if (fileNameEl) {
        fileNameEl.innerText = projTitle;
        fileNameEl.title = projTitle;
    }

    const catBadgeEl = document.getElementById('viewer-project-category-badge');
    if (catBadgeEl && typeof window.resolveProjectCategory === 'function') {
        const cat = window.resolveProjectCategory(state.currentProject, state.projectMetadata);
        if (cat) {
            catBadgeEl.style.setProperty('--cat-accent-dark', cat.accentColor || '#818cf8');
            catBadgeEl.style.setProperty('--cat-accent-light', cat.lightAccent || cat.accentColor || '#4f46e5');
            catBadgeEl.innerHTML = `
                <span class="viewer-cat-dot" aria-hidden="true"></span>
                <span class="viewer-cat-text">${cat.badge || cat.shortName || ''}</span>
            `;
            catBadgeEl.title = `과제 분류: ${cat.name || cat.badge}`;
            catBadgeEl.style.display = 'inline-flex';
        }
    }
}

window.addEventListener('bychoi:themechange', function (e) {
    const iframe = (window.DOM && window.DOM.iframe) || document.getElementById('main-iframe');
    if (iframe && iframe.contentWindow) {
        const nextTheme = (e && e.detail && e.detail.theme) ? e.detail.theme : (document.documentElement.getAttribute('data-theme') || 'dark');
        if (window.MessageHub) {
            MessageHub.send(iframe.contentWindow, 'BYCHOI_SYNC_SHELL_THEME', { theme: nextTheme });
        } else {
            iframe.contentWindow.postMessage({ type: 'BYCHOI_SYNC_SHELL_THEME', theme: nextTheme }, '*');
        }
    }
});

function _syncScreenStateAndMetadata(fileName, content, DOM) {
    let scMeta = (state.projectMetadata.screens || {})[fileName] || {};
    if (!scMeta.description || !Array.isArray(scMeta.description)) {
        scMeta.description = (typeof scMeta.description === 'string' && scMeta.description.trim())
            ? [{ text: scMeta.description, x: 50, y: 50 }]
            : [];
    }
    if (!scMeta.connectors || !Array.isArray(scMeta.connectors)) scMeta.connectors = [];

    state.activeFile = {
        name: fileName,
        size: (content.length / 1024).toFixed(1) + ' KB',
        meta: scMeta
    };
    state.connectors = scMeta.connectors;

    _updateViewerProjectHeader(DOM);

    if (document.body) {
        document.body.classList.toggle('is-readonly', Boolean(state.isReadOnly));
    }

    if (typeof window.updateProperties === 'function') window.updateProperties();

    if (state.isReadOnly) {
        const hasPins = Array.isArray(scMeta.description) && scMeta.description.length > 0;
        const isWideDesktop = window.innerWidth > 960;
        if (typeof window.switchSidebarTab === 'function') {
            window.switchSidebarTab('description', { autoOpen: hasPins && isWideDesktop });
        }
    } else {
        const targetTab = (scMeta.defaultTab === 'description') ? 'description' : 'editor';
        if (typeof window.switchSidebarTab === 'function') {
            window.switchSidebarTab(targetTab, { autoOpen: false });
        }
    }

    setTimeout(() => { if (typeof window.centerView === 'function') window.centerView(); }, 150);
    if (window.ResolutionEngine && typeof window.ResolutionEngine.syncScreenList === 'function') {
        window.ResolutionEngine.syncScreenList();
    }
}

// --- Core Screen Loader Coordinator ---
window.loadScreen = async function (fileName) {
    const DOM = window.DOM || {};
    _prepareScreenViewport(DOM, fileName);

    let content = await fetchProjectFileContent(state.currentProject, fileName);
    if (!content) {
        if (typeof window.hideLoading === 'function') window.hideLoading();
        if (DOM.placeholder) DOM.placeholder.style.display = 'flex';
        if (DOM.placeholderTxt) DOM.placeholderTxt.innerText = "파일을 불러오지 못했습니다.";
        return;
    }

    if (window.AutoSaveEngine && typeof window.AutoSaveEngine.registerRemoteBaseline === 'function') {
        window.AutoSaveEngine.registerRemoteBaseline(state.currentProject, fileName, content);
    }

    let recoveredDraft = null;
    if (window.AutoSaveEngine && typeof window.AutoSaveEngine.recoverDraftIfValid === 'function') {
        try {
            recoveredDraft = await window.AutoSaveEngine.recoverDraftIfValid(state.currentProject, fileName, content);
            if (recoveredDraft && recoveredDraft.htmlContent) {
                content = recoveredDraft.htmlContent;
            }
        } catch (err) {
            console.warn("[AutoSave] Draft recovery check skipped:", err);
        }
    }

    const isResponsive = _detectScreenResponsive(fileName, content);
    state.isCurrentResponsiveScreen = isResponsive;

    const btnResponsiveGrid = document.getElementById('btn-toggle-responsive-grid');
    if (btnResponsiveGrid) {
        if (isResponsive) {
            btnResponsiveGrid.style.display = 'inline-flex';
            const isGridVisible = localStorage.getItem('responsive_grid_visible') !== 'false';
            if (typeof window.updateResponsiveGridBtnUI === 'function') {
                window.updateResponsiveGridBtnUI(isGridVisible);
            }
        } else {
            btnResponsiveGrid.style.display = 'none';
        }
    }

    const finalContent = _compileScreenHtml(content, fileName, isResponsive);
    const iframe = (DOM && DOM.iframe) || document.getElementById('main-iframe');
    if (iframe) {
        _mountScreenIframe(iframe, finalContent, isResponsive, DOM);
    }

    _syncScreenStateAndMetadata(fileName, content, DOM);

    if (window.AutoSaveEngine && typeof window.AutoSaveEngine.onScreenLoaded === 'function') {
        window.AutoSaveEngine.onScreenLoaded(state.currentProject, fileName, content, recoveredDraft);
    }
};

// Screen deletion is managed by vctrl_screen_manager.js (SSOT). Fallback guard maintained.
if (typeof window.handleDeleteScreen !== 'function') {
    window.handleDeleteScreen = (name, sha) => window.ScreenManager?.handleDeleteScreen?.(name, sha);
}

// Component insertion is managed by assets/vctrl_component_inserter.js (SSOT).

// Pin & Text Creation Lifecycle Engine (Decoupled to assets/vctrl_annotation_pins.js SSOT)
window.getCascadedPosition = function (startX, startY) {
    if (window.AnnotationPins && typeof window.AnnotationPins.getCascadedPosition === 'function') {
        return window.AnnotationPins.getCascadedPosition(startX, startY);
    }
    return { x: startX || 120, y: startY || 300 };
};

window.handleTextCreation = function () {
    if (window.AnnotationPins && typeof window.AnnotationPins.handleTextCreation === 'function') {
        return window.AnnotationPins.handleTextCreation();
    }
};

window.handleTextboxCreation = function () {
    if (window.AnnotationPins && typeof window.AnnotationPins.handleTextboxCreation === 'function') {
        return window.AnnotationPins.handleTextboxCreation();
    }
};


// --- Storage & Saving Engine SSOT (Decoupled to assets/vctrl_storage.js) ---
window.getIframeHTML = function (opts) {
    if (window.StorageEngine && typeof window.StorageEngine.getIframeHTML === 'function') {
        return window.StorageEngine.getIframeHTML(opts);
    }
    return Promise.resolve(null);
};

window.handleGlobalSave = function (explicitReason) {
    if (window.StorageEngine && typeof window.StorageEngine.handleGlobalSave === 'function') {
        return window.StorageEngine.handleGlobalSave(explicitReason);
    }
    return Promise.resolve();
};


// --- MessageHub & Core Router SSOT (Decoupled to assets/vctrl_core_router.js) ---


// --- Virtual Undo Manager Proxy (Parent to Child bridge) ---
window.V4UndoManager = {
    saveState: function () {
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow && window.MessageHub) {
            MessageHub.send(iframe.contentWindow, 'BYCHOI_SAVE_UNDO');
        }
    },
    undo: function () {
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow) {
            if (window.MessageHub) MessageHub.send(iframe.contentWindow, 'BYCHOI_TRIGGER_UNDO');
            else iframe.contentWindow.postMessage({ type: 'BYCHOI_TRIGGER_UNDO' }, '*');
        }
    },
    redo: function () {
        const iframe = document.getElementById('main-iframe');
        if (iframe && iframe.contentWindow) {
            if (window.MessageHub) MessageHub.send(iframe.contentWindow, 'BYCHOI_TRIGGER_REDO');
            else iframe.contentWindow.postMessage({ type: 'BYCHOI_TRIGGER_REDO' }, '*');
        }
    }
};

window.handleVersionedSave = async function () {
    if (state.isReadOnly) return window.showAuthModal?.();
    if (!window.Notification || typeof window.Notification.prompt !== 'function') {
        return window.handleGlobalSave();
    }
    const curVer = (state.projectMetadata && state.projectMetadata.version !== undefined)
        ? (parseFloat(state.projectMetadata.version) || 0.1)
        : 0.1;
    const nextVerPreview = (curVer + 0.1).toFixed(1);
    const reason = await window.Notification.prompt(
        `새 버전(v${nextVerPreview})으로 기록할 주요 변경 사유를 입력해주세요.`,
        '',
        `버전 이력 남기며 저장 (v${curVer} → v${nextVerPreview})`,
        true
    );
    if (reason === null) return;
    const cleanReason = String(reason || '').trim();
    if (!cleanReason) {
        if (typeof window.showToast === 'function') {
            window.showToast('변경 사유를 입력해야 버전 이력이 함께 기록됩니다.', 'warning');
        }
        return;
    }
    await window.handleGlobalSave(cleanReason);
};

window.toggleShortcutHelpPopover = function (forceState) {
    const popover = document.getElementById('shortcut-help-popover');
    const btn = document.getElementById('btn-shortcut-help');
    if (!popover) return false;
    const currentlyOpen = popover.style.display === 'block';
    const nextOpen = (typeof forceState === 'boolean') ? forceState : !currentlyOpen;
    popover.style.display = nextOpen ? 'block' : 'none';
    if (btn) {
        btn.classList.toggle('active', nextOpen);
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    }
    return nextOpen;
};

// 3. Central Event Helpers
window.markAsDirty = function () {
    // Sync connectors to iframe for Undo support
    const iframe = document.getElementById('main-iframe');
    if (iframe && iframe.contentWindow && window.state && window.state.connectors) {
        MessageHub.send(iframe.contentWindow, 'BYCHOI_SYNC_CONNECTORS', { connectors: window.state.connectors });
    }

    // Continuously reset idle debounce timers on every edit (MUST run before hasUnsavedChanges early return)
    if (window.AutoSaveEngine && typeof window.AutoSaveEngine.notifyModification === 'function') {
        window.AutoSaveEngine.notifyModification();
    }

    if (state.hasUnsavedChanges) return;
    state.hasUnsavedChanges = true;
    console.log("[Status] Unsaved changes detected.");

    // Calm UI Feedback (Harmonized with AutoSaveEngine badge)
    const btnSave = document.getElementById('btn-global-save');
    if (btnSave) {
        btnSave.classList.add('has-unsaved');
    }
};


window.markAsClean = function () {
    state.hasUnsavedChanges = false;
    const btnSave = document.getElementById('btn-global-save');
    if (btnSave) {
        btnSave.classList.remove('has-unsaved');
        btnSave.style.boxShadow = "";
    }
};

window.checkUnsavedChanges = async function () {
    if (!state.hasUnsavedChanges) return true;
    if (!state.isReadOnly && window.AutoSaveEngine && typeof window.AutoSaveEngine.stageOutgoingScreenBeforeSwitch === 'function') {
        const staged = await window.AutoSaveEngine.stageOutgoingScreenBeforeSwitch();
        if (staged) return true;
    }
    const confirmed = await Notification.confirm("저장되지 않은 수정사항이 있습니다. 무시하고 이동하시겠습니까?", "알림", "warning");
    if (confirmed) {
        markAsClean();
        return true;
    }
    return false;
};

// 5. Navigation Protection
window.addEventListener('beforeunload', (e) => {
    const hasPendingBgSync = Boolean(window.AutoSaveEngine && typeof window.AutoSaveEngine.hasPendingCloudSync === 'function' && window.AutoSaveEngine.hasPendingCloudSync());
    if (state.hasUnsavedChanges || hasPendingBgSync) {
        e.preventDefault();
        e.returnValue = '';
    }
});


// 6. Initial Bootstrap
window.checkEnvironment = function () {
    if (window.location.protocol === 'file:') {
        console.warn("[ENV] Running on file:// protocol. Direct iframe DOM access is blocked. Using MessageHub.");
    }
};

/**
 * Phase 2 Decomposition: Initializes project metadata, global components, and screen lists
 */
async function _initProjectMetadataAndScreens(project, fileNameParam) {
    const [metadata, globalComps] = await Promise.all([
        fetchProjectMetadata(project),
        (typeof fetchGlobalComponents === 'function') ? fetchGlobalComponents() : Promise.resolve([])
    ]);
    state.projectMetadata = metadata || {};
    state.globalComponents = globalComps || [];
    _updateViewerProjectHeader(window.DOM);

    // Synthesize screen list from metadata.json to ensure instant loading without waiting for directory API (CORS/Proxy safe)
    const order = state.projectMetadata.screenOrder || [];
    const metaScreens = state.projectMetadata.screens || {};
    const initialScreens = Object.keys(metaScreens).map(name => ({
        name: name,
        type: 'file',
        sha: metaScreens[name].sha || ''
    })).sort((a, b) => {
        const indexA = order.indexOf(a.name);
        const indexB = order.indexOf(b.name);
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    state.screens = initialScreens;

    let fileName = fileNameParam;
    if (!fileName && state.screens.length > 0) {
        fileName = state.screens[0].name;
        const newUrl = new URL(window.location);
        newUrl.searchParams.set('file', fileName);
        window.history.replaceState({}, '', newUrl);
    }

    if (typeof renderScreenList === 'function') renderScreenList(state.screens, fileName);
    if (window.ResolutionEngine && typeof window.ResolutionEngine.syncScreenList === 'function') {
        window.ResolutionEngine.syncScreenList();
    }
    if (typeof renderAtomicLibrary === 'function') renderAtomicLibrary();
    if (typeof initQuillEditor === 'function') initQuillEditor();
    if (typeof initResponsiveGridToggle === 'function') initResponsiveGridToggle();

    return { fileName, order };
}

/**
 * Phase 2 Decomposition: Fetches repository contents asynchronously to sync SHAs and screen lists
 */
function _startBackgroundScreenSync(project, order, currentFileName) {
    listContents(project).then(contents => {
        if (contents && contents.length > 0) {
            const repoScreens = contents.filter(i => i.type === 'file' && i.name.endsWith('.html'));
            let changed = false;
            repoScreens.forEach(rs => {
                const existing = state.screens.find(s => s.name === rs.name);
                if (existing) {
                    if (existing.sha !== rs.sha) {
                        existing.sha = rs.sha;
                        changed = true;
                    }
                } else {
                    state.screens.push({
                        name: rs.name,
                        type: 'file',
                        sha: rs.sha
                    });
                    changed = true;
                }
            });
            if (changed) {
                state.screens.sort((a, b) => {
                    const indexA = order.indexOf(a.name);
                    const indexB = order.indexOf(b.name);
                    if (indexA === -1 && indexB === -1) return 0;
                    if (indexA === -1) return 1;
                    if (indexB === -1) return -1;
                    return indexA - indexB;
                });
                if (typeof renderScreenList === 'function') {
                    renderScreenList(state.screens, state.activeFile?.name || currentFileName);
                }
            }
        }
    }).catch(err => console.warn("[V4 Core] Background listContents failed:", err));
}

window.closeAllToolbarPopovers = function (exceptKey) {
    if (exceptKey !== 'url') {
        const copyMenu = document.getElementById('url-copy-menu');
        const copyBtn = document.getElementById('btn-copy-project-url');
        if (copyMenu && copyMenu.style.display !== 'none') copyMenu.style.display = 'none';
        if (copyBtn) copyBtn.classList.remove('active');
    }
    if (exceptKey !== 'save') {
        const saveDropdown = document.getElementById('global-save-dropdown');
        const splitBtn = document.getElementById('btn-global-save-menu');
        if (saveDropdown && saveDropdown.style.display !== 'none') saveDropdown.style.display = 'none';
        if (splitBtn) splitBtn.setAttribute('aria-expanded', 'false');
    }
    if (exceptKey !== 'shortcut') {
        const shortcutPopover = document.getElementById('shortcut-help-popover');
        if (shortcutPopover && shortcutPopover.style.display === 'block') {
            window.toggleShortcutHelpPopover(false);
        }
    }
    if (exceptKey !== 'meta') {
        const metaPop = document.getElementById('project-meta-popover-card');
        const metaTrg = document.getElementById('btn-project-meta-popover');
        if (metaPop && metaPop.classList.contains('is-open')) {
            metaPop.classList.remove('is-open');
            if (metaTrg) {
                metaTrg.classList.remove('active');
                metaTrg.setAttribute('aria-expanded', 'false');
            }
        }
    }
};

/**
 * Phase 2 Decomposition: Attaches global click delegation handlers for modals, templates, export, and save
 */
function _bindGlobalClickDelegates() {
    console.log("[INIT] Attaching global listeners...");
    document.addEventListener('click', async (e) => {
        // Close floating toolbar popovers when clicking outside their respective anchors (runs BEFORE early-return handlers)
        const saveDropdown = document.getElementById('global-save-dropdown');
        const saveSplitGroup = document.getElementById('save-split-group');
        if (saveDropdown && saveDropdown.style.display === 'block' && (!saveSplitGroup || !saveSplitGroup.contains(e.target))) {
            window.closeAllToolbarPopovers('url');
        }
        const shortcutPopover = document.getElementById('shortcut-help-popover');
        const shortcutAnchor = document.getElementById('shortcut-help-anchor');
        if (shortcutPopover && shortcutPopover.style.display === 'block' && (!shortcutAnchor || !shortcutAnchor.contains(e.target))) {
            window.toggleShortcutHelpPopover(false);
        }

        // 0-1. URL Copy Dropdown & Action Handlers (Delegated to vctrl_clipboard.js)
        if (window.ClipboardManager && typeof window.ClipboardManager.handleUrlCopyClick === 'function') {
            if (window.ClipboardManager.handleUrlCopyClick(e)) return;
        }

        // 0-2. PDF Export Button
        if (e.target && e.target.closest('#btn-export-project-pdf')) {
            const currentProj = (typeof state !== 'undefined' && state && state.currentProject)
                ? state.currentProject
                : new URLSearchParams(window.location.search).get('project');
            if (currentProj) {
                if (typeof exportProjectToPDF === 'function') {
                    exportProjectToPDF(currentProj, state.projectMetadata || null);
                } else if (window.Notification && typeof window.Notification.alert === 'function') {
                    window.Notification.alert("PDF 변환 모듈이 로드되지 않았습니다.", "오류", "error");
                }
            } else if (window.Notification && typeof window.Notification.alert === 'function') {
                window.Notification.alert("열려있는 프로젝트가 없습니다.", "알림", "warning");
            }
            return;
        }

        // 0-3. Toolbar Undo / Redo / Shortcut Guide
        if (e.target && e.target.closest('#btn-toolbar-undo')) {
            e.preventDefault();
            if (!state.isReadOnly && window.V4UndoManager) window.V4UndoManager.undo();
            return;
        }
        if (e.target && e.target.closest('#btn-toolbar-redo')) {
            e.preventDefault();
            if (!state.isReadOnly && window.V4UndoManager) window.V4UndoManager.redo();
            return;
        }
        if (e.target && e.target.closest('#btn-shortcut-help')) {
            e.preventDefault();
            e.stopPropagation();
            window.closeAllToolbarPopovers('shortcut');
            window.toggleShortcutHelpPopover();
            return;
        }

        // 1. Global Save Button & Split Save Menu
        if (e.target && e.target.closest('#btn-global-save-menu')) {
            e.preventDefault();
            e.stopPropagation();
            window.closeAllToolbarPopovers('save');
            if (saveDropdown) {
                const nextOpen = saveDropdown.style.display !== 'block';
                saveDropdown.style.display = nextOpen ? 'block' : 'none';
                const splitBtn = document.getElementById('btn-global-save-menu');
                if (splitBtn) splitBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
            }
            return;
        }
        if (e.target && e.target.closest('#menu-save-quick')) {
            e.preventDefault();
            if (saveDropdown) saveDropdown.style.display = 'none';
            handleGlobalSave();
            return;
        }
        if (e.target && e.target.closest('#menu-save-with-version')) {
            e.preventDefault();
            if (saveDropdown) saveDropdown.style.display = 'none';
            window.handleVersionedSave();
            return;
        }
        if (e.target && e.target.closest('#btn-global-save')) {
            handleGlobalSave();
            return;
        }

        // 1b. Empty Placeholder Add Screen CTA
        if (e.target && e.target.closest('#btn-placeholder-add-screen')) {
            e.preventDefault();
            _openAddScreenModalClean();
            return;
        }

        // 2. Submit Add Screen Button
        if (e.target && e.target.closest('#btn-add-screen-submit')) {
            e.preventDefault();
            const btnSubmit = e.target.closest('#btn-add-screen-submit');
            const addModalEl = document.getElementById('add-screen-modal');
            if (addModalEl && addModalEl.dataset.addMode === 'library' && window.ScreenLibraryManager && typeof window.ScreenLibraryManager.handleModalSubmit === 'function') {
                await window.ScreenLibraryManager.handleModalSubmit(btnSubmit);
                return;
            }

            const selectedCard = document.querySelector('.template-card.selected');
            if (!selectedCard) {
                window.Notification?.alert("템플릿을 선택해주세요.", "알림", "warning");
                return;
            }

            const inputTitle = document.getElementById('new-screen-title');
            const inputName = document.getElementById('new-screen-name');
            const displayTitle = inputTitle?.value?.trim() || '';
            let screenName = inputName?.value?.trim() || '';

            if (!screenName && selectedCard.dataset.defaultName) {
                screenName = _generateCleanTemplateFilename(selectedCard.dataset.defaultName);
                if (inputName) inputName.value = screenName;
            }

            if (!screenName) {
                window.Notification?.alert("화면 파일명을 입력해주세요.", "알림", "warning");
                return;
            }

            const finalDisplayTitle = displayTitle || screenName.replace(/\.html$/i, '');

            // Stage any unsaved edits on the outgoing screen before creating & switching in-place
            if (typeof window.checkUnsavedChanges === 'function' && !(await window.checkUnsavedChanges())) {
                return;
            }

            btnSubmit.disabled = true;
            btnSubmit.innerText = "생성 중...";

            const template = selectedCard.dataset.template;
            const success = await createScreenFromTemplate(state.currentProject, screenName, template, {
                PROJECT_TITLE: state.projectMetadata.title || '',
                PROJECT_NAME: state.projectMetadata.title || '',
                SCREEN_NAME: finalDisplayTitle,
                VERSION: '0.1',
                AUTHOR: state.projectMetadata.assignee || '-',
                DATE: state.projectMetadata.period || new Date().toLocaleDateString('ko-KR')
            }, msg => {
                const placeholderTxt = document.getElementById('placeholder-txt');
                if (placeholderTxt) placeholderTxt.innerText = msg;
            });

            if (success) {
                const targetFilename = screenName.toLowerCase().endsWith('.html') ? screenName : `${screenName}.html`;
                if (typeof fetchProjectMetadata === 'function') {
                    const refreshedMeta = await fetchProjectMetadata(state.currentProject);
                    if (refreshedMeta) state.projectMetadata = refreshedMeta;
                }
                if (!Array.isArray(state.screens)) state.screens = [];
                if (!state.screens.some(s => s && s.name === targetFilename)) {
                    state.screens.push({ name: targetFilename, type: 'file', sha: '', title: finalDisplayTitle });
                }

                const addModal = document.getElementById('add-screen-modal');
                if (addModal) addModal.classList.remove('active');
                btnSubmit.disabled = false;
                btnSubmit.innerText = "화면 생성하기";
                if (window.DOM && window.DOM.btnAddScreen) {
                    window.DOM.btnAddScreen.classList.remove('pulse-attention');
                }

                window.history.pushState(null, '', `viewer.html?project=${encodeURIComponent(state.currentProject)}&file=${encodeURIComponent(targetFilename)}`);
                if (typeof window.renderScreenList === 'function') {
                    window.renderScreenList(state.screens, targetFilename);
                }
                await window.loadScreen(targetFilename);
                if (typeof window.showToast === 'function') {
                    window.showToast("새 화면이 추가되었습니다.", "success");
                }
            } else {
                window.Notification?.alert("화면 생성에 실패했습니다.", "오류", "error");
                btnSubmit.disabled = false;
                btnSubmit.innerText = "화면 생성하기";
            }
            return;
        }

        // 3. Template Card Selection
        if (e.target && e.target.closest('.template-card')) {
            const card = e.target.closest('.template-card');
            document.querySelectorAll('.template-card').forEach(c => {
                c.classList.remove('selected');
                c.classList.remove('active');
            });
            card.classList.add('selected');
            card.classList.add('active');

            const inputName = document.getElementById('new-screen-name');
            if (inputName && inputName.dataset.manualEdited !== 'true') {
                const defaultName = card.dataset.defaultName || "new_screen";
                inputName.value = _generateCleanTemplateFilename(defaultName);
            }

            const inputTitle = document.getElementById('new-screen-title');
            if (inputTitle && (!inputTitle.value.trim() || inputTitle.dataset.autoFilled !== 'false')) {
                const tplNameEl = card.querySelector('.template-name');
                const tplLabel = tplNameEl ? tplNameEl.textContent.trim() : '';
                if (tplLabel) {
                    inputTitle.value = tplLabel;
                    inputTitle.dataset.autoFilled = 'true';
                }
            }
        }

        // 4. Cancel Edit Screen Button
        if (e.target && e.target.closest('#btn-edit-screen-cancel')) {
            e.preventDefault();
            const editModal = document.getElementById('edit-screen-modal');
            if (editModal) editModal.classList.remove('active');
        }

        // 5. Cancel Add Screen Button
        if (e.target && e.target.closest('#btn-add-screen-cancel')) {
            e.preventDefault();
            const addModal = document.getElementById('add-screen-modal');
            if (addModal) addModal.classList.remove('active');
        }

        // 6. Cancel Copy Screen Button
        if (e.target && e.target.closest('#btn-copy-screen-cancel')) {
            e.preventDefault();
            const copyModal = document.getElementById('copy-screen-modal');
            if (copyModal) copyModal.classList.remove('active');
        }
    });
}

function _generateCleanTemplateFilename(defaultBase) {
    const cleanBase = (defaultBase || 'new_screen').replace(/\.html$/i, '').trim() || 'new_screen';
    const existingSet = new Set();
    if (Array.isArray(state.screens)) {
        state.screens.forEach(s => { if (s && s.name) existingSet.add(s.name.toLowerCase()); });
    }
    if (state.projectMetadata && state.projectMetadata.screens) {
        Object.keys(state.projectMetadata.screens).forEach(k => existingSet.add(k.toLowerCase()));
    }
    if (!existingSet.has((cleanBase + '.html').toLowerCase())) {
        return cleanBase;
    }
    for (let seq = 2; seq < 1000; seq++) {
        const candidate = `${cleanBase}_${seq}`;
        if (!existingSet.has((candidate + '.html').toLowerCase())) {
            return candidate;
        }
    }
    return `${cleanBase}_${Date.now() % 1000}`;
}

function _openAddScreenModalClean(initialMode = 'template') {
    if (state.isReadOnly) return window.showAuthModal?.();
    const realModal = document.getElementById('add-screen-modal');
    if (!realModal) return;

    const inputTitle = document.getElementById('new-screen-title');
    const inputName = document.getElementById('new-screen-name');
    if (inputTitle) {
        inputTitle.value = '';
        inputTitle.dataset.autoFilled = 'true';
        if (!inputTitle.dataset.boundAutoTrack) {
            inputTitle.dataset.boundAutoTrack = '1';
            inputTitle.addEventListener('input', () => {
                inputTitle.dataset.autoFilled = inputTitle.value.trim() ? 'false' : 'true';
            });
        }
    }
    if (inputName) {
        inputName.value = '';
        inputName.dataset.manualEdited = 'false';
        if (!inputName.dataset.boundManualTrack) {
            inputName.dataset.boundManualTrack = '1';
            inputName.addEventListener('input', () => {
                inputName.dataset.manualEdited = inputName.value.trim() ? 'true' : 'false';
            });
        }
    }
    realModal.querySelectorAll('.template-card.selected, .template-card.active').forEach(c => {
        c.classList.remove('selected');
        c.classList.remove('active');
    });

    if (window.ScreenLibraryManager && typeof window.ScreenLibraryManager.onAddModalOpened === 'function') {
        window.ScreenLibraryManager.onAddModalOpened(realModal, initialMode === 'library' ? 'library' : 'template');
    }

    realModal.classList.add('active');
    setTimeout(() => { if (inputTitle) inputTitle.focus(); }, 40);
}
window.openAddScreenModal = _openAddScreenModalClean;

/**
 * Phase 2 Decomposition: Attaches core toolbar, sidebar, and view toggle events
 */
function _bindCoreToolbarAndSidebarEvents(DOM) {
    if (DOM.btnToggleLeft) DOM.btnToggleLeft.onclick = () => {
        if (typeof window.toggleSidebar === 'function') {
            window.toggleSidebar('left');
            return;
        }
        const collapsed = DOM.sidebarLeft.classList.toggle('collapsed');
        const icon = DOM.btnToggleLeft.querySelector('span');
        if (icon) icon.innerText = collapsed ? 'menu_open' : 'chevron_left';
        setTimeout(() => { if (typeof window.centerView === 'function') window.centerView(); }, 400);
    };
    if (DOM.btnToggleRight) DOM.btnToggleRight.onclick = () => {
        if (typeof window.toggleSidebar === 'function') {
            window.toggleSidebar('right');
            return;
        }
        const collapsed = DOM.sidebarRight.classList.toggle('collapsed');
        const icon = DOM.btnToggleRight.querySelector('span');
        if (icon) icon.innerText = collapsed ? 'chevron_left' : 'chevron_right';
        DOM.btnToggleRight.classList.toggle('active', !collapsed);
        setTimeout(() => { if (typeof window.centerView === 'function') window.centerView(); }, 400);
    };

    if (DOM.btnFullscreen) DOM.btnFullscreen.onclick = () => { if (typeof window.toggleFullscreen === 'function') window.toggleFullscreen(); };
    if (DOM.btnFullscreenExit) DOM.btnFullscreenExit.onclick = () => { if (typeof window.toggleFullscreen === 'function') window.toggleFullscreen(true); };

    const tabBtns = (DOM && DOM.tabBtns) || document.querySelectorAll('.tab-btn, .sidebar-tab-btn');
    if (tabBtns) {
        tabBtns.forEach(btn => {
            btn.onclick = () => { if (typeof window.switchSidebarTab === 'function') window.switchSidebarTab(btn.dataset.tab); };
        });
    }

    // RESTORED: Sidebar Tool Buttons (Text, etc.)
    if (DOM.sidebarToolBtns) {
        DOM.sidebarToolBtns.forEach(btn => {
            const tool = btn.dataset.tool;
            if (tool) {
                btn.onclick = () => {
                    if (tool === 'text') {
                        if (typeof window.handleTextboxCreation === 'function') window.handleTextboxCreation();
                    } else if (typeof window.setTool === 'function') {
                        window.setTool(tool);
                    }
                };
            }
        });
    }

    // RESTORED: Top Bar Tool Buttons
    if (DOM.btnSelect) DOM.btnSelect.onclick = () => window.setTool?.('select');
    if (DOM.btnHand) DOM.btnHand.onclick = () => window.setTool?.('hand');
    if (typeof window.initResponsiveGridToggle === 'function') window.initResponsiveGridToggle();

    // RESTORED: Add Screen Modal Logic
    if (DOM.btnAddScreen) {
        DOM.btnAddScreen.onclick = () => _openAddScreenModalClean();
    }
    if (DOM.btnCancelAdd) {
        DOM.btnCancelAdd.onclick = () => {
            const realModal = document.getElementById('add-screen-modal');
            if (realModal) realModal.classList.remove('active');
        };
    }

    // Unified Global Keyboard Shortcuts & Event Proxying (Decoupled to assets/vctrl_parent_shortcuts.js)
    if (window.ParentShortcuts && typeof window.ParentShortcuts.init === 'function') {
        window.ParentShortcuts.init();
    }

    // Browser Back / Forward Navigation Sync for In-Place history.pushState Routing
    if (!window._bychoiPopstateBound) {
        window._bychoiPopstateBound = true;
        window.addEventListener('popstate', async () => {
            const params = new URLSearchParams(window.location.search);
            const targetFile = params.get('file') || params.get('screen') || (Array.isArray(state.screens) && state.screens[0] ? state.screens[0].name : '');
            if (!targetFile || (state.activeFile && state.activeFile.name === targetFile)) return;
            if (!state.isReadOnly && window.AutoSaveEngine && typeof window.AutoSaveEngine.stageOutgoingScreenBeforeSwitch === 'function') {
                await window.AutoSaveEngine.stageOutgoingScreenBeforeSwitch();
            }
            if (typeof window.updateActiveScreenInUI === 'function') {
                window.updateActiveScreenInUI(targetFile);
            }
            if (typeof window.loadScreen === 'function') {
                await window.loadScreen(targetFile);
            }
        });
    }
}

window.init = async function () {
    try {
        const DOM = window.DOM || {};
        console.log("[INIT] Initialization started...");
        checkEnvironment();

        const params = new URLSearchParams(window.location.search);
        let project = params.get('project');
        if (!project || project === 'Default_Project' || project.trim() === '') {
            console.log("[INIT] No valid project specified. Redirecting to Dashboard index.html...");
            window.location.replace('index.html');
            return;
        }
        let fileName = params.get('file') || params.get('screen');

        state.currentProject = project;
        console.log("[INIT] Target Project:", project);

        // Fetch metadata, components, and synthesize screens
        const initResult = await _initProjectMetadataAndScreens(project, fileName);
        fileName = initResult.fileName;

        if (document.body) {
            document.body.classList.toggle('is-readonly', Boolean(state.isReadOnly));
        }

        const btnPlaceholderAdd = document.getElementById('btn-placeholder-add-screen');
        if (btnPlaceholderAdd) {
            btnPlaceholderAdd.style.display = state.isReadOnly ? 'none' : '';
        }

        if (fileName) {
            await loadScreen(fileName);
        } else {
            if (DOM.placeholderTxt) {
                DOM.placeholderTxt.innerText = state.isReadOnly ? "등록된 화면이 없습니다." : "프로젝트 스크린을 추가해주세요.";
            }
            if (DOM.btnAddScreen && !state.isReadOnly) DOM.btnAddScreen.classList.add('pulse-attention');
        }

        // Asynchronously sync repository contents in background
        const order = initResult.order || [];
        _startBackgroundScreenSync(project, order, fileName);

        // Attach global listeners and UI controls
        _bindGlobalClickDelegates();
        _bindCoreToolbarAndSidebarEvents(DOM);

        // Default Left Sidebar State: Always start collapsed on initial entry
        try { localStorage.removeItem('bychoi_left_sidebar_open'); } catch (_) { }
        if (typeof window.toggleSidebar === 'function') {
            window.toggleSidebar('left', false, true);
        }

    } catch (err) {
        console.error("Initialization failed:", err);
    }
};

window.toggleResponsiveGrid = function () {
    if (!state.isCurrentResponsiveScreen) return;
    const isCurrentlyVisible = localStorage.getItem('responsive_grid_visible') !== 'false';
    const newVisible = !isCurrentlyVisible;
    localStorage.setItem('responsive_grid_visible', newVisible ? 'true' : 'false');

    const iframe = (DOM && DOM.iframe) || document.getElementById('main-iframe');
    if (iframe && iframe.contentWindow) {
        if (window.MessageHub) {
            MessageHub.send(iframe.contentWindow, 'BYCHOI_SET_RESPONSIVE_GRID', { visible: newVisible });
        } else {
            iframe.contentWindow.postMessage({ type: 'BYCHOI_SET_RESPONSIVE_GRID', visible: newVisible }, '*');
        }
    }
    if (typeof window.updateResponsiveGridBtnUI === 'function') {
        window.updateResponsiveGridBtnUI(newVisible);
    }
};

window.updateResponsiveGridBtnUI = function (visible) {
    const btn = document.getElementById('btn-toggle-responsive-grid');
    const icon = document.getElementById('icon-responsive-grid');
    if (!btn) return;
    if (visible) {
        btn.classList.add('active');
        if (icon) icon.innerText = 'grid_on';
        btn.title = '격자무늬 끄기 (Shift + G)';
    } else {
        btn.classList.remove('active');
        if (icon) icon.innerText = 'grid_off';
        btn.title = '격자무늬 켜기 (Shift + G)';
    }
};

window.initResponsiveGridToggle = function () {
    const btn = document.getElementById('btn-toggle-responsive-grid');
    if (btn) {
        btn.onclick = () => {
            if (typeof window.toggleResponsiveGrid === 'function') {
                window.toggleResponsiveGrid();
            }
        };
    }
};

window.DEBUG_MODE = false;
if (window.CoreRouter && typeof window.CoreRouter.init === 'function') {
    window.CoreRouter.init();
} else if (window.MessageHub && typeof window.MessageHub.init === 'function') {
    window.MessageHub.init();
}
document.addEventListener('DOMContentLoaded', () => {
    window.init();
});

// Global Safety Guard: Ensure lingering drag guides are cleared on mouseup/pointerup, but preserve active selection SmartGuide
['mouseup', 'pointerup'].forEach(evtType => {
    window.addEventListener(evtType, () => {
        if (window.SmartGuide) {
            // If a component selection guide is currently active, preserve it for its full duration!
            if (window.SmartGuide.selectionTimer || window.SmartGuide.pendingSelection) {
                return;
            }
            window.SmartGuide.clearGuides(false);
        }
    });
});
