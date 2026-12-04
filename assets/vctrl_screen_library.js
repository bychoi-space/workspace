/**
 * assets/vctrl_screen_library.js
 * Live Source Screen Library Engine (Parent Side)
 *
 * Architecture (Mode 1 - Live Source Tracking & Pull-on-Import):
 * - Links standard Front / Admin / Common screens by (sourceProjectSlug, sourceFilename) pointer.
 * - Automatically reflects the latest saved state of the source screen without manual re-publishing.
 * - On import, fetches the live screen bundle (HTML + connectors + optional pins) and forks an
 *   independent screen into the current project so historical specs remain 100% isolated.
 */

(function () {
    'use strict';
    console.log("%c [VCTRL SCREEN LIBRARY] Initializing Live Screen Library Engine... ", "background: #4f46e5; color: #fff; font-weight: bold; padding: 4px; border-radius: 4px;");

    let _libraryItems = [];
    let _isLoaded = false;
    let _loadingPromise = null;
    let _activeCategory = 'all';
    let _searchQuery = '';
    let _selectedLibraryId = null;
    let _uiBound = false;
    let _currentRegisterTarget = null;

    function _esc(str) {
        if (typeof window.escapeHtml === 'function') return window.escapeHtml(String(str == null ? '' : str));
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function _escAttr(str) {
        if (typeof window.escapeHtmlAttr === 'function') return window.escapeHtmlAttr(String(str == null ? '' : str));
        return _esc(str).replace(/'/g, '&#39;');
    }

    function _makeSourceKey(projectSlug, filename) {
        return String(projectSlug || '').trim() + '::' + String(filename || '').trim();
    }

    function _formatRelativeOrShortDate(isoStr) {
        if (!isoStr) return '-';
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return '-';
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function _resolveTemplateBadge(templateName, screenType) {
        const t = String(templateName || '').toLowerCase();
        if (t.includes('responsive_pc_mobile')) return 'PC + Mobile';
        if (t.includes('admin_pc_scroll')) return 'Admin Scroll';
        if (t.includes('mobile_compare')) return 'Mobile Dual';
        if (t.includes('admin_modern')) return 'Admin 1600';
        if (t.includes('mobile_ui')) return 'Mobile UI';
        if (t.includes('pc_ui')) return 'PC Frame';
        if (screenType === 'admin') return 'Admin';
        return '1600x900';
    }

    function _resolveCategoryMeta(cat) {
        const c = String(cat || 'front').toLowerCase();
        if (c === 'admin') return { key: 'admin', label: 'ADMIN', korLabel: 'Admin 화면', cls: 'lib-cat-admin', icon: 'admin_panel_settings' };
        if (c === 'common') return { key: 'common', label: 'COMMON', korLabel: '공통 / 기타', cls: 'lib-cat-common', icon: 'dashboard_customize' };
        return { key: 'front', label: 'FRONT', korLabel: 'Front 화면', cls: 'lib-cat-front', icon: 'devices' };
    }

    function _inferDefaultCategory(screenMeta, filename) {
        const type = String((screenMeta && screenMeta.type) || '').toLowerCase();
        const tpl = String((screenMeta && screenMeta.template) || '').toLowerCase();
        const fname = String(filename || '').toLowerCase();
        if (type.includes('admin') || tpl.includes('admin') || fname.includes('admin')) {
            return 'admin';
        }
        if (type === 'cover' || type === 'plan' || type === 'architecture' || type === 'analysis' || type === 'case-study') {
            return 'common';
        }
        return 'front';
    }

    function _generateUniqueImportFilename(sourceFilename) {
        const state = window.state || {};
        let base = String(sourceFilename || 'library_screen').replace(/\.html$/i, '').trim() || 'library_screen';
        const existingSet = new Set();
        if (Array.isArray(state.screens)) {
            state.screens.forEach(s => { if (s && s.name) existingSet.add(s.name.toLowerCase()); });
        }
        if (state.projectMetadata && state.projectMetadata.screens) {
            Object.keys(state.projectMetadata.screens).forEach(k => existingSet.add(k.toLowerCase()));
        }
        if (!existingSet.has((base + '.html').toLowerCase())) {
            return base;
        }
        for (let seq = 2; seq < 1000; seq++) {
            const candidate = `${base}_${seq}`;
            if (!existingSet.has((candidate + '.html').toLowerCase())) {
                return candidate;
            }
        }
        return `${base}_${Date.now() % 1000}`;
    }

    function _prepareImportedHtml(rawHtml, includePins) {
        if (!rawHtml || typeof rawHtml !== 'string') return '';
        try {
            const parser = new DOMParser();
            const doc = parser.parseFromString(rawHtml, 'text/html');
            if (!doc || !doc.documentElement) return rawHtml;

            if (!includePins) {
                doc.querySelectorAll('.pin-marker, .text-marker, [id^="v4-pin-"], .v4-pin-layer').forEach(el => el.remove());
            }

            if (window.ScreenSanitizer && typeof window.ScreenSanitizer.cleanDOM === 'function') {
                window.ScreenSanitizer.cleanDOM(doc.documentElement);
            }

            doc.querySelectorAll('#v4-inlined-style, #v4-responsive-frame-style, #v4-typography-rules, #v4-scroll-pin-style, #v4-cover-theme-fix, #v4-inlined-script').forEach(el => el.remove());

            if (doc.body && !doc.getElementById('v4-inlined-script')) {
                const scriptPlaceholder = doc.createElement('script');
                scriptPlaceholder.id = 'v4-inlined-script';
                scriptPlaceholder.textContent = '\n        /* Dynamic scripts injected */\n    ';
                doc.body.appendChild(scriptPlaceholder);
            }

            return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
        } catch (err) {
            console.warn('[ScreenLibrary] HTML preparation fallback:', err);
            return rawHtml;
        }
    }

    async function refreshLibrary(force = false) {
        if (!force && _isLoaded) return _libraryItems;
        if (_loadingPromise) return _loadingPromise;

        _loadingPromise = (async () => {
            try {
                if (window.WorkspaceSupabase && typeof window.WorkspaceSupabase.listScreenLibrary === 'function') {
                    const list = await window.WorkspaceSupabase.listScreenLibrary();
                    _libraryItems = Array.isArray(list) ? list : [];
                    _isLoaded = true;
                }
            } catch (err) {
                console.warn('[ScreenLibrary] Failed to load screen library:', err);
            } finally {
                _loadingPromise = null;
            }
            _syncTabCountBadge();
            return _libraryItems;
        })();

        return _loadingPromise;
    }

    function getLinkedEntry(projectSlug, filename) {
        const key = _makeSourceKey(projectSlug, filename);
        return _libraryItems.find(item => _makeSourceKey(item.sourceProjectSlug, item.sourceFilename) === key) || null;
    }

    function isScreenLinked(projectSlug, filename) {
        return Boolean(getLinkedEntry(projectSlug, filename));
    }

    function _syncTabCountBadge() {
        const countEl = document.getElementById('add-screen-lib-count');
        if (countEl) {
            countEl.textContent = String(_libraryItems.length || 0);
        }
    }

    function _updatePinOptionHint() {
        const hintEl = document.getElementById('lib-import-pin-hint');
        const excludeCheck = document.getElementById('lib-import-exclude-pins');
        if (!hintEl || !excludeCheck) return;

        const selectedItem = _libraryItems.find(x => x.id === _selectedLibraryId);
        const pinCount = selectedItem ? (Number(selectedItem.pinCount) || 0) : 0;
        if (excludeCheck.checked) {
            hintEl.textContent = pinCount > 0
                ? `원본의 디스크립션 핀 ${pinCount}개를 제외하고 깨끗한 화면 UI만 가져옵니다.`
                : '번호 핀 없이 깨끗한 화면 UI 레이아웃만 가져옵니다.';
        } else {
            hintEl.textContent = pinCount > 0
                ? `원본에 작성된 디스크립션 핀 ${pinCount}개와 상세 설명까지 그대로 복제합니다.`
                : '선택한 원본 화면에는 등록된 번호 핀이 없습니다.';
        }
    }

    function switchAddModalMode(mode) {
        const realModal = document.getElementById('add-screen-modal');
        if (!realModal) return;

        const nextMode = mode === 'library' ? 'library' : 'template';
        realModal.dataset.addMode = nextMode;

        realModal.querySelectorAll('[data-add-mode-tab]').forEach(btn => {
            const isMatch = btn.getAttribute('data-add-mode-tab') === nextMode;
            btn.classList.toggle('active', isMatch);
            btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });

        const tplPane = document.getElementById('add-screen-template-pane');
        const libPane = document.getElementById('add-screen-library-pane');
        if (tplPane) tplPane.style.display = nextMode === 'template' ? '' : 'none';
        if (libPane) libPane.style.display = nextMode === 'library' ? '' : 'none';

        const btnSubmit = document.getElementById('btn-add-screen-submit');
        if (btnSubmit) {
            btnSubmit.textContent = nextMode === 'library' ? '최신 화면 불러오기' : '화면 생성하기';
        }

        if (nextMode === 'library') {
            refreshLibrary(true).then(() => {
                renderLibraryGrid();
            });
        }
    }

    function renderLibraryGrid() {
        const gridEl = document.getElementById('screen-library-grid');
        if (!gridEl) return;

        _syncTabCountBadge();

        const q = _searchQuery.trim().toLowerCase();
        const filtered = _libraryItems.filter(item => {
            if (_activeCategory !== 'all' && item.category !== _activeCategory) {
                return false;
            }
            if (!q) return true;
            const hay = [
                item.libraryTitle,
                item.note,
                item.sourceProjectTitle,
                item.sourceProjectSlug,
                item.sourceFilename,
                item.sourceScreenTitle
            ].join(' ').toLowerCase();
            return hay.includes(q);
        });

        if (filtered.length === 0) {
            const emptyMsg = _libraryItems.length === 0
                ? '등록된 표준 화면이 없습니다. 자주 재사용하는 장바구니·주문서·어드민 화면을 연결해 보세요.'
                : '조건에 일치하는 표준 화면이 없습니다.';
            gridEl.innerHTML = `
                <div class="screen-lib-empty">
                    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <div class="screen-lib-empty-title">${_esc(emptyMsg)}</div>
                    <div class="screen-lib-empty-sub">좌측 화면 목록의 북마크 아이콘 또는 상단 [+ 현재 화면 연결] 버튼으로 즉시 등록할 수 있습니다.</div>
                </div>
            `;
            _updatePinOptionHint();
            return;
        }

        if (_selectedLibraryId && !filtered.some(x => x.id === _selectedLibraryId)) {
            _selectedLibraryId = null;
        }

        gridEl.innerHTML = filtered.map(item => {
            const catMeta = _resolveCategoryMeta(item.category);
            const tplBadge = _resolveTemplateBadge(item.template, item.screenType);
            const isSelected = item.id === _selectedLibraryId;
            const isMissing = item.sourceExists === false;
            const updatedLabel = _formatRelativeOrShortDate(item.sourceUpdatedAt || item.updatedAt);
            const pinCount = Number(item.pinCount) || 0;

            return `
                <div class="screen-lib-card ${isSelected ? 'selected' : ''} ${isMissing ? 'is-missing' : ''}"
                     data-lib-id="${_escAttr(item.id)}"
                     role="button"
                     tabindex="0">
                    <div class="screen-lib-card-top">
                        <div class="screen-lib-badges">
                            <span class="screen-lib-cat-badge ${catMeta.cls}">${catMeta.label}</span>
                            <span class="screen-lib-tpl-badge">${_esc(tplBadge)}</span>
                            ${isMissing ? '<span class="screen-lib-missing-badge">원본 확인 필요</span>' : ''}
                        </div>
                        <div class="screen-lib-card-actions">
                            <button type="button" class="screen-lib-action-btn" data-lib-edit="${_escAttr(item.id)}" title="라이브러리 항목 수정">
                                <span class="material-icons-outlined">edit</span>
                            </button>
                            <button type="button" class="screen-lib-action-btn danger" data-lib-remove="${_escAttr(item.id)}" title="라이브러리 연결 해제 (원본 유지)">
                                <span class="material-icons-outlined">link_off</span>
                            </button>
                        </div>
                    </div>
                    <div class="screen-lib-card-body">
                        <div class="screen-lib-title-row">
                            <span class="material-icons-outlined screen-lib-icon">${catMeta.icon}</span>
                            <span class="screen-lib-title" title="${_escAttr(item.libraryTitle)}">${_esc(item.libraryTitle)}</span>
                        </div>
                        ${item.note ? `<div class="screen-lib-note" title="${_escAttr(item.note)}">${_esc(item.note)}</div>` : ''}
                    </div>
                    <div class="screen-lib-card-meta">
                        <div class="screen-lib-source-line" title="${_escAttr(item.sourceProjectTitle + ' (' + item.sourceProjectSlug + ') / ' + item.sourceFilename)}">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                            </svg>
                            <span class="screen-lib-source-txt">${_esc(item.sourceProjectTitle)} · ${_esc(item.sourceFilename)}</span>
                        </div>
                        <div class="screen-lib-foot-line">
                            <span>최신 수정 ${updatedLabel}</span>
                            <span>핀 ${pinCount}개</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        _updatePinOptionHint();
    }

    function _selectLibraryCard(id) {
        const item = _libraryItems.find(x => x.id === id);
        if (!item) return;

        _selectedLibraryId = id;
        document.querySelectorAll('#screen-library-grid .screen-lib-card').forEach(card => {
            card.classList.toggle('selected', card.getAttribute('data-lib-id') === id);
        });

        const inputTitle = document.getElementById('new-screen-title');
        if (inputTitle && (!inputTitle.value.trim() || inputTitle.dataset.autoFilled !== 'false')) {
            inputTitle.value = item.libraryTitle || item.sourceScreenTitle || '';
            inputTitle.dataset.autoFilled = 'true';
        }

        const inputName = document.getElementById('new-screen-name');
        if (inputName && inputName.dataset.manualEdited !== 'true') {
            inputName.value = _generateUniqueImportFilename(item.sourceFilename);
        }

        _updatePinOptionHint();
    }

    async function handleModalSubmit(btnSubmit) {
        const state = window.state || {};
        if (state.isReadOnly) {
            window.showAuthModal?.();
            return;
        }
        if (!state.currentProject) return;

        const selectedItem = _libraryItems.find(x => x.id === _selectedLibraryId);
        if (!selectedItem) {
            window.Notification?.alert('불러올 표준 화면을 선택해주세요.', '알림', 'warning');
            return;
        }
        if (selectedItem.sourceExists === false) {
            window.Notification?.alert(
                `연결된 원본 화면([${selectedItem.sourceProjectSlug}] ${selectedItem.sourceFilename})을 찾을 수 없습니다.\n원본 화면이 삭제되었거나 파일명이 변경되었는지 확인해주세요.`,
                '원본 화면 없음',
                'error'
            );
            return;
        }

        const inputTitle = document.getElementById('new-screen-title');
        const inputName = document.getElementById('new-screen-name');
        const excludePinsCheck = document.getElementById('lib-import-exclude-pins');
        const includePins = !(excludePinsCheck ? excludePinsCheck.checked : true);

        const displayTitle = (inputTitle && inputTitle.value.trim()) || selectedItem.libraryTitle || '새 화면';
        let rawName = (inputName && inputName.value.trim()) || '';
        if (!rawName) {
            rawName = _generateUniqueImportFilename(selectedItem.sourceFilename);
            if (inputName) inputName.value = rawName;
        }
        const targetFilename = rawName.toLowerCase().endsWith('.html') ? rawName : `${rawName}.html`;

        const existingFiles = (state.screens || []).map(s => s && s.name).filter(Boolean);
        if (existingFiles.some(f => f.toLowerCase() === targetFilename.toLowerCase())) {
            let confirmed = false;
            if (window.Notification && typeof window.Notification.confirm === 'function') {
                confirmed = await window.Notification.confirm(
                    `현재 프로젝트에 '${targetFilename}' 파일이 이미 존재합니다.\n최신 표준 화면으로 덮어쓰시겠습니까?`,
                    '파일 덮어쓰기 확인',
                    'warning'
                );
            } else {
                confirmed = confirm(`현재 프로젝트에 '${targetFilename}' 파일이 이미 존재합니다.\n덮어쓰시겠습니까?`);
            }
            if (!confirmed) return;
        }

        if (typeof window.checkUnsavedChanges === 'function' && !(await window.checkUnsavedChanges())) {
            return;
        }

        if (btnSubmit) {
            btnSubmit.disabled = true;
            btnSubmit.textContent = '최신 화면 불러오는 중...';
        }

        try {
            if (typeof window.showLoading === 'function') {
                window.showLoading(`최신 표준 화면 불러오는 중... (${displayTitle})`);
            }

            const bundle = await window.WorkspaceSupabase.fetchLiveLibraryScreenBundle(
                selectedItem.sourceProjectSlug,
                selectedItem.sourceFilename
            );

            if (!bundle || bundle.__not_found__ || !bundle.htmlContent) {
                throw new Error('원본 화면의 최신 데이터를 불러오지 못했습니다.');
            }

            const preparedHtml = _prepareImportedHtml(bundle.htmlContent, includePins);
            const importedPins = includePins && Array.isArray(bundle.description)
                ? JSON.parse(JSON.stringify(bundle.description))
                : [];
            const importedConnectors = Array.isArray(bundle.connectors)
                ? JSON.parse(JSON.stringify(bundle.connectors))
                : [];

            const nowIso = new Date().toISOString();
            const resolvedType = bundle.type || (selectedItem.category === 'admin' ? 'admin' : 'ui');
            const newScreenMeta = Object.assign({}, bundle.extraMeta || {}, {
                title: displayTitle,
                type: resolvedType,
                template: bundle.template || '',
                version: 0.1,
                defaultTab: includePins ? (bundle.defaultTab || 'description') : 'editor',
                screenDesc: includePins ? (bundle.screenDesc || '') : '',
                connectors: importedConnectors,
                description: importedPins,
                librarySource: {
                    projectSlug: selectedItem.sourceProjectSlug,
                    filename: selectedItem.sourceFilename,
                    libraryTitle: selectedItem.libraryTitle,
                    importedAt: nowIso
                },
                updatedAt: nowIso
            });

            const targetProject = state.currentProject;
            const upsertRes = await window.WorkspaceSupabase.upsertScreenHtml(
                targetProject,
                targetFilename,
                preparedHtml,
                newScreenMeta
            );
            if (!upsertRes || !upsertRes.ok) {
                throw new Error('화면 HTML 저장에 실패했습니다.');
            }

            const finalHtml = typeof upsertRes.html === 'string' ? upsertRes.html : preparedHtml;

            await window.WorkspaceSupabase.saveScreenAtomic(targetProject, targetFilename, {
                skipMetadataCommit: true,
                skipHtmlCommit: true,
                screenTitle: displayTitle,
                version: '0.1',
                connectors: importedConnectors,
                description: importedPins
            });

            if (!state.projectMetadata) {
                state.projectMetadata = { title: targetProject, screens: {}, screenOrder: [] };
            }
            if (!state.projectMetadata.screens) state.projectMetadata.screens = {};
            state.projectMetadata.screens[targetFilename] = newScreenMeta;

            if (!Array.isArray(state.projectMetadata.screenOrder)) {
                state.projectMetadata.screenOrder = Object.keys(state.projectMetadata.screens);
            } else if (!state.projectMetadata.screenOrder.includes(targetFilename)) {
                state.projectMetadata.screenOrder.push(targetFilename);
            }

            if (typeof window.saveProjectMetadata === 'function') {
                await window.saveProjectMetadata(targetProject, state.projectMetadata);
            }

            window.fileContentCache = window.fileContentCache || {};
            window.fileContentCache[`${targetProject}/${targetFilename}`] = finalHtml;
            if (window.PROJECT_SCREEN_STORE) {
                window.PROJECT_SCREEN_STORE[targetFilename] = finalHtml;
            }

            if (!Array.isArray(state.screens)) state.screens = [];
            const existingScreenEntry = state.screens.find(s => s && s.name === targetFilename);
            if (existingScreenEntry) {
                existingScreenEntry.title = displayTitle;
            } else {
                state.screens.push({ name: targetFilename, type: 'file', sha: '', title: displayTitle });
            }

            const addModal = document.getElementById('add-screen-modal');
            if (addModal) addModal.classList.remove('active');
            if (window.DOM && window.DOM.btnAddScreen) {
                window.DOM.btnAddScreen.classList.remove('pulse-attention');
            }

            window.history.pushState(null, '', `viewer.html?project=${encodeURIComponent(targetProject)}&file=${encodeURIComponent(targetFilename)}`);
            if (typeof window.renderScreenList === 'function') {
                window.renderScreenList(state.screens, targetFilename);
            }
            await window.loadScreen(targetFilename);

            if (typeof window.showToast === 'function') {
                window.showToast(`'${displayTitle}' 최신 표준 화면을 불러왔습니다.`, 'success');
            }
        } catch (err) {
            console.error('[ScreenLibrary] Import failed:', err);
            window.Notification?.alert(err.message || '표준 화면 불러오기에 실패했습니다.', '불러오기 오류', 'error');
        } finally {
            if (typeof window.hideLoading === 'function') window.hideLoading();
            if (btnSubmit) {
                btnSubmit.disabled = false;
                const realModal = document.getElementById('add-screen-modal');
                btnSubmit.textContent = (realModal && realModal.dataset.addMode === 'library') ? '최신 화면 불러오기' : '화면 생성하기';
            }
        }
    }

    function openRegisterModal(opts) {
        const state = window.state || {};
        if (state.isReadOnly) {
            window.showAuthModal?.();
            return;
        }

        const modal = document.getElementById('screen-library-register-modal');
        if (!modal) return;

        let sourceSlug = (opts && opts.projectSlug) || state.currentProject || '';
        let sourceFilename = (opts && opts.filename) || (state.activeFile && state.activeFile.name) || '';
        if (!sourceSlug || !sourceFilename) {
            window.Notification?.alert('라이브러리에 연결할 화면을 먼저 선택해주세요.', '알림', 'warning');
            return;
        }

        const existing = (opts && opts.existingEntry) || getLinkedEntry(sourceSlug, sourceFilename);
        const screenMeta = (sourceSlug === state.currentProject && state.projectMetadata && state.projectMetadata.screens)
            ? (state.projectMetadata.screens[sourceFilename] || {})
            : {};

        const projectTitle = (existing && existing.sourceProjectTitle)
            || (sourceSlug === state.currentProject && state.projectMetadata && state.projectMetadata.title)
            || sourceSlug;
        const defaultTitle = (existing && existing.libraryTitle)
            || screenMeta.title
            || (existing && existing.sourceScreenTitle)
            || sourceFilename.replace(/\.html$/i, '');
        const defaultCat = (existing && existing.category) || _inferDefaultCategory(screenMeta, sourceFilename);
        const defaultNote = (existing && existing.note) || '';

        _currentRegisterTarget = {
            id: existing ? existing.id : null,
            sourceSlug: sourceSlug,
            sourceFilename: sourceFilename
        };

        const headerTitleEl = document.getElementById('lib-reg-modal-title');
        const sourceBadgeEl = document.getElementById('lib-reg-source-info');
        const titleInput = document.getElementById('lib-reg-title');
        const noteInput = document.getElementById('lib-reg-note');
        const btnUnlink = document.getElementById('btn-lib-reg-unlink');
        const btnSave = document.getElementById('btn-lib-reg-submit');

        if (headerTitleEl) {
            headerTitleEl.textContent = existing ? '표준 화면 라이브러리 설정 수정' : '표준 화면 라이브러리에 연결';
        }
        if (sourceBadgeEl) {
            sourceBadgeEl.textContent = `${projectTitle} (${sourceSlug}) / ${sourceFilename}`;
        }
        if (titleInput) titleInput.value = defaultTitle;
        if (noteInput) noteInput.value = defaultNote;

        _setRegisterCategoryUI(defaultCat);

        if (btnUnlink) {
            btnUnlink.style.display = existing ? 'inline-flex' : 'none';
        }
        if (btnSave) {
            btnSave.disabled = false;
            btnSave.textContent = existing ? '변경사항 저장' : '라이브러리 연결 저장';
        }

        modal.classList.add('active');
        setTimeout(() => { if (titleInput) titleInput.focus(); }, 40);
    }

    function _setRegisterCategoryUI(cat) {
        const modal = document.getElementById('screen-library-register-modal');
        if (!modal) return;
        const normalized = (cat === 'admin' || cat === 'common') ? cat : 'front';
        modal.dataset.selectedCategory = normalized;
        modal.querySelectorAll('[data-lib-reg-cat]').forEach(btn => {
            const active = btn.getAttribute('data-lib-reg-cat') === normalized;
            btn.classList.toggle('active', active);
        });
    }

    async function _handleSaveRegisterModal() {
        if (!_currentRegisterTarget) return;
        const modal = document.getElementById('screen-library-register-modal');
        const titleInput = document.getElementById('lib-reg-title');
        const noteInput = document.getElementById('lib-reg-note');
        const btnSave = document.getElementById('btn-lib-reg-submit');

        const libTitle = (titleInput && titleInput.value.trim()) || '';
        if (!libTitle) {
            window.Notification?.alert('라이브러리 표시 명칭을 입력해주세요. (예: 장바구니, 주문서)', '알림', 'warning');
            if (titleInput) titleInput.focus();
            return;
        }

        const category = (modal && modal.dataset.selectedCategory) || 'front';
        const note = (noteInput && noteInput.value.trim()) || '';

        if (btnSave) {
            btnSave.disabled = true;
            btnSave.textContent = '저장 중...';
        }

        try {
            await window.WorkspaceSupabase.upsertScreenLibraryItem({
                sourceSlug: _currentRegisterTarget.sourceSlug,
                sourceFilename: _currentRegisterTarget.sourceFilename,
                libraryTitle: libTitle,
                category: category,
                note: note
            });

            await refreshLibrary(true);
            if (modal) modal.classList.remove('active');

            const state = window.state || {};
            if (typeof window.renderScreenList === 'function' && Array.isArray(state.screens)) {
                window.renderScreenList(state.screens, state.activeFile ? state.activeFile.name : '');
            }
            renderLibraryGrid();

            if (typeof window.showToast === 'function') {
                window.showToast(`'${libTitle}' 화면이 표준 라이브러리에 연결되었습니다.`, 'success');
            }
        } catch (err) {
            console.error('[ScreenLibrary] Save failed:', err);
            window.Notification?.alert('표준 화면 라이브러리 저장에 실패했습니다: ' + (err.message || ''), '오류', 'error');
        } finally {
            if (btnSave) {
                btnSave.disabled = false;
                btnSave.textContent = '라이브러리 연결 저장';
            }
        }
    }

    async function _confirmAndUnlinkItem(id, displayTitle) {
        if (!id) return false;
        let confirmed = false;
        const msg = `'${displayTitle || '선택한 화면'}' 항목을 표준 화면 라이브러리에서 연결 해제하시겠습니까?\n(원본 프로젝트의 실제 화면 파일은 삭제되지 않고 안전하게 유지됩니다.)`;
        if (window.Notification && typeof window.Notification.confirm === 'function') {
            confirmed = await window.Notification.confirm(msg, '라이브러리 연결 해제', 'warning');
        } else {
            confirmed = confirm(msg);
        }
        if (!confirmed) return false;

        try {
            await window.WorkspaceSupabase.removeScreenLibraryItem(id);
            if (_selectedLibraryId === id) {
                _selectedLibraryId = null;
            }
            await refreshLibrary(true);

            const regModal = document.getElementById('screen-library-register-modal');
            if (regModal) regModal.classList.remove('active');

            const state = window.state || {};
            if (typeof window.renderScreenList === 'function' && Array.isArray(state.screens)) {
                window.renderScreenList(state.screens, state.activeFile ? state.activeFile.name : '');
            }
            renderLibraryGrid();

            if (typeof window.showToast === 'function') {
                window.showToast('표준 화면 라이브러리 연결이 해제되었습니다.', 'info');
            }
            return true;
        } catch (err) {
            console.error('[ScreenLibrary] Unlink failed:', err);
            window.Notification?.alert('연결 해제 중 오류가 발생했습니다.', '오류', 'error');
            return false;
        }
    }

    function onAddModalOpened(realModal, initialMode = 'template') {
        _bindGlobalDelegatedEvents();
        _selectedLibraryId = null;
        switchAddModalMode(initialMode === 'library' ? 'library' : 'template');
        refreshLibrary(false);
    }

    function _bindGlobalDelegatedEvents() {
        if (_uiBound) return;
        _uiBound = true;

        document.addEventListener('click', async (e) => {
            const t = e.target;
            if (!t || !t.closest) return;

            // 1. Add-Screen Modal Mode Tabs
            const modeTab = t.closest('[data-add-mode-tab]');
            if (modeTab) {
                e.preventDefault();
                switchAddModalMode(modeTab.getAttribute('data-add-mode-tab'));
                return;
            }

            // 2. Category Filter Pills inside Library Pane
            const filterBtn = t.closest('[data-lib-cat-filter]');
            if (filterBtn) {
                e.preventDefault();
                _activeCategory = filterBtn.getAttribute('data-lib-cat-filter') || 'all';
                document.querySelectorAll('[data-lib-cat-filter]').forEach(b => {
                    b.classList.toggle('active', b === filterBtn);
                });
                renderLibraryGrid();
                return;
            }

            // 3. Register Current Active Screen Button inside Library Pane
            if (t.closest('#btn-lib-register-current')) {
                e.preventDefault();
                const st = window.state || {};
                if (!st.activeFile || !st.activeFile.name) {
                    window.Notification?.alert('현재 열려 있는 화면이 없습니다.', '알림', 'warning');
                    return;
                }
                openRegisterModal({
                    projectSlug: st.currentProject,
                    filename: st.activeFile.name
                });
                return;
            }

            // 4. Edit / Unlink Action Buttons on Library Card
            const editBtn = t.closest('[data-lib-edit]');
            if (editBtn) {
                e.preventDefault();
                e.stopPropagation();
                const itemId = editBtn.getAttribute('data-lib-edit');
                const entry = _libraryItems.find(x => x.id === itemId);
                if (entry) {
                    openRegisterModal({
                        projectSlug: entry.sourceProjectSlug,
                        filename: entry.sourceFilename,
                        existingEntry: entry
                    });
                }
                return;
            }

            const removeBtn = t.closest('[data-lib-remove]');
            if (removeBtn) {
                e.preventDefault();
                e.stopPropagation();
                const itemId = removeBtn.getAttribute('data-lib-remove');
                const entry = _libraryItems.find(x => x.id === itemId);
                if (entry) {
                    await _confirmAndUnlinkItem(entry.id, entry.libraryTitle);
                }
                return;
            }

            // 5. Select Library Card
            const libCard = t.closest('.screen-lib-card');
            if (libCard) {
                const itemId = libCard.getAttribute('data-lib-id');
                if (itemId) _selectLibraryCard(itemId);
                return;
            }

            // 6. Register Modal Category Buttons & Footer Actions
            const regCatBtn = t.closest('[data-lib-reg-cat]');
            if (regCatBtn) {
                e.preventDefault();
                _setRegisterCategoryUI(regCatBtn.getAttribute('data-lib-reg-cat'));
                return;
            }

            if (t.closest('#btn-lib-reg-cancel') || t.closest('#btn-lib-reg-close')) {
                e.preventDefault();
                const modal = document.getElementById('screen-library-register-modal');
                if (modal) modal.classList.remove('active');
                return;
            }

            if (t.closest('#btn-lib-reg-submit')) {
                e.preventDefault();
                await _handleSaveRegisterModal();
                return;
            }

            if (t.closest('#btn-lib-reg-unlink')) {
                e.preventDefault();
                if (_currentRegisterTarget && _currentRegisterTarget.id) {
                    const existing = _libraryItems.find(x => x.id === _currentRegisterTarget.id);
                    await _confirmAndUnlinkItem(_currentRegisterTarget.id, existing ? existing.libraryTitle : '');
                }
                return;
            }
        });

        document.addEventListener('input', (e) => {
            if (e.target && e.target.id === 'screen-library-search') {
                _searchQuery = e.target.value || '';
                renderLibraryGrid();
            }
        });

        document.addEventListener('change', (e) => {
            if (e.target && e.target.id === 'lib-import-exclude-pins') {
                _updatePinOptionHint();
            }
        });
    }

    // Kick off non-blocking initial cache warmup once DOM is interactive
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            _bindGlobalDelegatedEvents();
            setTimeout(() => {
                refreshLibrary(false).then(() => {
                    const st = window.state || {};
                    if (typeof window.renderScreenList === 'function' && Array.isArray(st.screens) && st.screens.length > 0) {
                        window.renderScreenList(st.screens, st.activeFile ? st.activeFile.name : '');
                    }
                });
            }, 350);
        });
    } else {
        _bindGlobalDelegatedEvents();
        setTimeout(() => refreshLibrary(false), 350);
    }

    window.ScreenLibraryManager = {
        refreshLibrary: refreshLibrary,
        getItems: () => _libraryItems.slice(),
        getLinkedEntry: getLinkedEntry,
        isScreenLinked: isScreenLinked,
        openRegisterModal: openRegisterModal,
        onAddModalOpened: onAddModalOpened,
        switchAddModalMode: switchAddModalMode,
        renderLibraryGrid: renderLibraryGrid,
        handleModalSubmit: handleModalSubmit
    };
})();
