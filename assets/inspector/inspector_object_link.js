/**
 * assets/inspector/inspector_object_link.js
 * Domain Inspector Module: Universal External URL Link Controller (Shapes, Buttons, Images, Illustrations, Icons & Groups)
 * Responsibility:
 * - Synchronizes #object-link-inspector-section and quick toolbar #btn-link-object-action with selected component's data-link-url.
 * - Normalizes external URLs safely (blocking javascript:/vbscript:/data: XSS schemes, auto-prepending https:// on bare domains).
 * - Dispatches BYCHOI_UPDATE_OBJECT_LINK via EditorBus / MessageHub (Gateway 7 compliant, single & multi-selection batch ready).
 */
(function () {
    'use strict';

    console.log("[Inspector Object Link] Domain module loaded.");

    function normalizeExternalLinkUrl(raw) {
        if (raw === null || raw === undefined) return '';
        const str = String(raw).trim();
        if (!str) return '';
        const lower = str.toLowerCase();
        if (lower.indexOf('javascript:') === 0 || lower.indexOf('vbscript:') === 0 || lower.indexOf('data:') === 0) {
            return '';
        }
        if (
            lower.indexOf('https://') === 0 ||
            lower.indexOf('http://') === 0 ||
            lower.indexOf('mailto:') === 0 ||
            lower.indexOf('tel:') === 0
        ) {
            return str;
        }
        if (str.indexOf('//') === 0) {
            return 'https:' + str;
        }
        if (str.indexOf('.') > 0 && str.indexOf(' ') === -1 && str.indexOf(':') === -1) {
            return 'https://' + str;
        }
        return str;
    }

    function getActiveTargetIds() {
        if (window.GroupingManager && typeof window.GroupingManager.getSelectedIds === 'function') {
            const selIds = window.GroupingManager.getSelectedIds();
            if (Array.isArray(selIds) && selIds.length > 0) return selIds;
        }
        if (window.state && Array.isArray(window.state.selectedIds) && window.state.selectedIds.length > 0) {
            return window.state.selectedIds;
        }
        const compId = (window.state && window.state.selectedComponent && window.state.selectedComponent.id) ||
            (window.state && window.state.editingIndex && typeof window.state.editingIndex === 'string' ? window.state.editingIndex : null) ||
            window.activeCompId || null;
        return compId ? [compId] : [];
    }

    function doesSelectionSupportLink(compStyles, editingType) {
        if (!compStyles) {
            const ids = getActiveTargetIds();
            return ids.length > 0 && ids.every(id => typeof id === 'string' && id.indexOf('conn_') !== 0 && id.indexOf('v4-pin-') !== 0);
        }
        if (compStyles.isDescriptionPin || compStyles.isPinMarker || compStyles.isConnector) return false;
        if (compStyles.shapeType === 'line' || editingType === 'line' || editingType === 'pin') return false;
        if (typeof compStyles.supportsLink === 'boolean') return compStyles.supportsLink;

        const allowedTypes = ['shape', 'button', 'illustration', 'icon', 'group', 'comp'];
        if (editingType && allowedTypes.indexOf(editingType) !== -1) {
            if (editingType === 'icon' && (compStyles.isCheckbox || compStyles.isRadio)) return false;
            return true;
        }
        return Boolean(compStyles.linkUrl);
    }

    function updateLocalSelectionLinkState(urlVal) {
        if (!window.state) return;
        if (window.state.selectedComponent) {
            window.state.selectedComponent.linkUrl = urlVal;
        }
        if (window.state.selectedComponentStyles) {
            window.state.selectedComponentStyles.linkUrl = urlVal;
        }
    }

    function updateQuickActionLinkBtn(hasLink, visible) {
        const btnLink = document.getElementById('btn-link-object-action');
        const txtLink = document.getElementById('txt-link-object-action');
        if (!btnLink) return;
        if (typeof visible === 'boolean') {
            btnLink.style.setProperty('display', visible ? 'inline-flex' : 'none', 'important');
        }
        btnLink.classList.toggle('active', !!hasLink);
        btnLink.classList.toggle('is-link-active', !!hasLink);
        btnLink.title = hasLink
            ? '외부 링크 연결됨 (클릭하여 URL 편집 · 캔버스 Ctrl+클릭으로 열기)'
            : '도형·버튼·이미지에 외부 URL 링크 연결';
        if (txtLink) {
            txtLink.textContent = '링크';
        }
    }

    function formatUrlForDisplay(rawUrl) {
        const clean = String(rawUrl || '').trim();
        if (!clean) return '';
        try {
            return decodeURI(clean);
        } catch (_) {
            return clean;
        }
    }

    function updateCardStatusUI(rawUrl) {
        const clean = String(rawUrl || '').trim();
        const hasLink = clean.length > 0;
        const badge = document.getElementById('badge-object-link-status');
        const btnOpen = document.getElementById('btn-object-link-open');
        const btnClear = document.getElementById('btn-object-link-clear');
        const inp = document.getElementById('prop-object-link-url');

        if (badge) {
            badge.classList.toggle('is-linked', hasLink);
            badge.title = hasLink ? '외부 링크 연결됨' : '연결된 링크 없음';
        }
        if (btnOpen) {
            btnOpen.disabled = !hasLink;
        }
        if (btnClear) {
            btnClear.style.display = hasLink ? 'inline-flex' : 'none';
        }
        if (inp) {
            inp.title = hasLink ? formatUrlForDisplay(clean) : '';
        }
        updateQuickActionLinkBtn(hasLink);
    }

    function dispatchLinkUpdate(rawUrl, commit) {
        const targetIds = getActiveTargetIds();
        if (targetIds.length === 0) return '';
        const finalUrl = commit ? normalizeExternalLinkUrl(rawUrl) : String(rawUrl || '').trim();

        const payload = {
            type: 'BYCHOI_UPDATE_OBJECT_LINK',
            id: targetIds[0],
            ids: targetIds,
            url: finalUrl,
            commit: !!commit
        };

        if (typeof window.notifyIframe === 'function') {
            window.notifyIframe(payload);
        } else if (window.EditorBus && typeof window.EditorBus.sendToIframe === 'function') {
            window.EditorBus.sendToIframe(payload);
        }

        updateLocalSelectionLinkState(finalUrl);
        updateCardStatusUI(finalUrl);
        if (typeof window.markAsDirty === 'function') {
            window.markAsDirty();
        }
        return finalUrl;
    }

    function openTestUrl(rawUrl) {
        const finalUrl = normalizeExternalLinkUrl(rawUrl);
        if (!finalUrl) return;
        const lower = finalUrl.toLowerCase();
        if (
            lower.indexOf('https://') !== 0 &&
            lower.indexOf('http://') !== 0 &&
            lower.indexOf('mailto:') !== 0 &&
            lower.indexOf('tel:') !== 0
        ) {
            if (typeof window.showToast === 'function') {
                window.showToast('유효한 http:// 또는 https:// URL을 입력해주세요.', 'warning');
            }
            return;
        }
        try {
            const a = document.createElement('a');
            a.href = finalUrl;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                if (a && a.parentNode) a.parentNode.removeChild(a);
            }, 120);
        } catch (_) {
            window.open(finalUrl, '_blank', 'noopener,noreferrer');
        }
    }

    function focusLinkInput() {
        const sec = document.getElementById('object-link-inspector-section');
        if (sec && sec.style.display === 'none') {
            sec.style.display = 'block';
            const docked = !window.state || window.state.inspectorMode !== 'floating';
            const body = document.getElementById(docked ? 'sidebar-inspector-body' : 'floating-inspector-body');
            if (body && sec.parentElement !== body) {
                body.appendChild(sec);
            }
        }
        const inp = document.getElementById('prop-object-link-url');
        if (inp) {
            if (typeof inp.scrollIntoView === 'function') {
                inp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
            inp.focus();
            inp.select();
        }
    }

    function sync(compStyles, editingType, isNewComp) {
        const sec = document.getElementById('object-link-inspector-section');
        if (window.DOM && sec) {
            window.DOM.objectLinkPropSection = sec;
        }
        const supported = doesSelectionSupportLink(compStyles, editingType);
        const curUrl = (compStyles && typeof compStyles.linkUrl === 'string') ? compStyles.linkUrl : '';

        updateQuickActionLinkBtn(!!(curUrl && curUrl.trim()), supported);

        if (!sec) return;
        if (!supported) {
            sec.style.display = 'none';
            return;
        }

        sec.style.display = 'block';
        const inp = document.getElementById('prop-object-link-url');
        const displayVal = formatUrlForDisplay(curUrl);
        if (inp && (isNewComp || document.activeElement !== inp)) {
            inp.value = displayVal;
        }
        updateCardStatusUI(curUrl);
    }

    let _delegationBound = false;
    function bindEvents() {
        if (_delegationBound) return;
        _delegationBound = true;

        document.addEventListener('input', function (e) {
            if (e.target && e.target.id === 'prop-object-link-url') {
                dispatchLinkUpdate(e.target.value, false);
            }
        });

        document.addEventListener('change', function (e) {
            if (e.target && e.target.id === 'prop-object-link-url') {
                const normalized = dispatchLinkUpdate(e.target.value, true);
                const displayVal = formatUrlForDisplay(normalized);
                if (e.target.value !== displayVal) {
                    e.target.value = displayVal;
                }
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.target && e.target.id === 'prop-object-link-url' && e.key === 'Enter') {
                e.preventDefault();
                const normalized = dispatchLinkUpdate(e.target.value, true);
                e.target.value = formatUrlForDisplay(normalized);
                e.target.blur();
                if (normalized && typeof window.showToast === 'function') {
                    window.showToast('외부 URL 링크가 적용되었습니다.', 'success');
                }
            }
        });

        document.addEventListener('click', function (e) {
            if (!e.target || !e.target.closest) return;

            const btnOpen = e.target.closest('#btn-object-link-open');
            if (btnOpen) {
                e.preventDefault();
                const inp = document.getElementById('prop-object-link-url');
                const val = inp ? inp.value : ((window.state && window.state.selectedComponentStyles && window.state.selectedComponentStyles.linkUrl) || '');
                const normalized = dispatchLinkUpdate(val, true);
                const displayVal = formatUrlForDisplay(normalized);
                if (inp && inp.value !== displayVal) inp.value = displayVal;
                openTestUrl(normalized);
                return;
            }

            const btnClear = e.target.closest('#btn-object-link-clear');
            if (btnClear) {
                e.preventDefault();
                const inp = document.getElementById('prop-object-link-url');
                if (inp) inp.value = '';
                dispatchLinkUpdate('', true);
                if (typeof window.showToast === 'function') {
                    window.showToast('외부 URL 링크가 해제되었습니다.', 'info');
                }
                return;
            }

            const btnQuickLink = e.target.closest('#btn-link-object-action');
            if (btnQuickLink) {
                e.preventDefault();
                focusLinkInput();
            }
        });
    }

    bindEvents();

    window.InspectorObjectLink = {
        sync: sync,
        bindEvents: bindEvents,
        focusLinkInput: focusLinkInput,
        normalizeExternalLinkUrl: normalizeExternalLinkUrl,
        doesSelectionSupportLink: doesSelectionSupportLink,
        updateQuickActionLinkBtn: updateQuickActionLinkBtn
    };
})();
