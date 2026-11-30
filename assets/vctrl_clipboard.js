/**
 * assets/vctrl_clipboard.js
 * Dedicated clipboard manager for URL copying, dropdown handling, and clipboard fallback operations.
 * Decoupled from vctrl_core.js for single-responsibility and clean event delegation.
 */
(function () {
    'use strict';

    /**
     * Safe asynchronous text copy to system clipboard with fallback (Universal SSOT)
     * @param {string} text - Text to copy
     * @param {string} [successMessage] - Optional toast notification message
     * @returns {Promise<boolean>}
     */
    async function copyTextToClipboard(text, successMessage) {
        if (!text) return false;
        let success = false;

        // 1. Modern Clipboard API (available in secure contexts / https / localhost)
        if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                success = true;
            } catch (err) {
                console.warn('[ClipboardManager] navigator.clipboard.writeText failed, falling back:', err);
            }
        }

        // 2. Universal Fallback (file:// protocol, insecure contexts, or permission denials)
        if (!success) {
            try {
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.top = '-9999px';
                textArea.style.left = '-9999px';
                textArea.style.opacity = '0';
                textArea.setAttribute('readonly', '');
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                success = document.execCommand('copy');
                document.body.removeChild(textArea);
            } catch (fallbackErr) {
                console.error('[ClipboardManager] execCommand fallback failed:', fallbackErr);
                success = false;
            }
        }

        if (success && successMessage) {
            if (typeof window.showToast === 'function') {
                window.showToast(successMessage, 'success');
            } else if (typeof window.showGlobalToast === 'function') {
                window.showGlobalToast(successMessage, 'success');
            }
        }
        return success;
    }

    /**
     * Handles global click events for the URL copy dropdown and menu actions
     * @param {MouseEvent} e - The global click event
     * @returns {boolean} true if handled, false otherwise
     */
    function handleUrlCopyClick(e) {
        if (!e || !e.target) return false;

        const copyUrlBtn = e.target.closest('#btn-copy-project-url');
        const menuCopyProject = e.target.closest('#menu-copy-project-url');
        const menuCopyScreen = e.target.closest('#menu-copy-screen-url');
        const copyMenu = document.getElementById('url-copy-menu');

        // 1. Toggle dropdown button clicked
        if (copyUrlBtn) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.closeAllToolbarPopovers === 'function') {
                window.closeAllToolbarPopovers('url');
            }
            if (copyMenu) {
                const isVisible = copyMenu.style.display === 'flex';
                if (isVisible) {
                    copyMenu.style.display = 'none';
                    copyUrlBtn.classList.remove('active');
                } else {
                    const state = window.state || {};
                    const activeScreen = state.activeFile ? (state.activeFile.name || state.activeFile) : null;
                    const screenItem = document.getElementById('menu-copy-screen-url');
                    const screenSubText = document.getElementById('menu-screen-name-sub');

                    if (activeScreen) {
                        if (screenItem) screenItem.classList.remove('disabled');
                        if (screenSubText) screenSubText.innerText = activeScreen;
                    } else {
                        if (screenItem) screenItem.classList.add('disabled');
                        if (screenSubText) screenSubText.innerText = '선택된 화면 없음';
                    }

                    copyMenu.style.display = 'flex';
                    copyUrlBtn.classList.add('active');
                }
            }
            return true;
        }

        // 2. Copy Project URL clicked
        if (menuCopyProject) {
            e.preventDefault();
            e.stopPropagation();
            if (copyMenu) copyMenu.style.display = 'none';
            const triggerBtn = document.getElementById('btn-copy-project-url');
            if (triggerBtn) triggerBtn.classList.remove('active');

            const state = window.state || {};
            const currentProj = state.currentProject || new URLSearchParams(window.location.search).get('project');
            if (currentProj && typeof window.copyProjectShortUrl === 'function') {
                window.copyProjectShortUrl(currentProj);
            }
            return true;
        }

        // 3. Copy Screen URL clicked
        if (menuCopyScreen) {
            e.preventDefault();
            e.stopPropagation();
            if (menuCopyScreen.classList.contains('disabled')) return true;

            if (copyMenu) copyMenu.style.display = 'none';
            const triggerBtn = document.getElementById('btn-copy-project-url');
            if (triggerBtn) triggerBtn.classList.remove('active');

            const state = window.state || {};
            const currentProj = state.currentProject || new URLSearchParams(window.location.search).get('project');
            const activeScreen = state.activeFile ? (state.activeFile.name || state.activeFile) : null;

            if (currentProj && activeScreen && typeof window.copyProjectShortUrl === 'function') {
                window.copyProjectShortUrl(currentProj, { screenName: activeScreen });
            }
            return true;
        }

        // 4. Clicked outside dropdown - close menu
        if (copyMenu && copyMenu.style.display === 'flex' && !e.target.closest('#url-copy-dropdown-wrapper')) {
            copyMenu.style.display = 'none';
            const triggerBtn = document.getElementById('btn-copy-project-url');
            if (triggerBtn) triggerBtn.classList.remove('active');
        }

        return false;
    }

    // --- 5. Iframe Object & Style Clipboard PostMessage Bridge & Cross-Project Persistence (SSOT) ---
    function notifyIframe(data) {
        if (typeof window.notifyIframe === 'function') {
            window.notifyIframe(data);
        } else {
            const iframe = document.getElementById('main-iframe') || document.getElementById('screen-iframe');
            if (iframe && iframe.contentWindow) {
                iframe.contentWindow.postMessage(data, '*');
            }
        }
    }

    // --- Safe Storage Persistence Helpers for Cross-Project Clipboard ---
    function safeSetStorage(key, value) {
        try {
            if (typeof localStorage === 'undefined') return false;
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            return true;
        } catch (err) {
            console.warn('[ClipboardManager] Storage write failed (Quota or Security):', err);
            return false;
        }
    }

    function safeGetStorage(key, isArrayExpected) {
        try {
            if (typeof localStorage === 'undefined') return null;
            const item = localStorage.getItem(key);
            if (!item) return null;
            const parsed = JSON.parse(item);
            if (isArrayExpected) {
                return Array.isArray(parsed) ? parsed : null;
            }
            return (parsed && typeof parsed === 'object') ? parsed : null;
        } catch (err) {
            console.warn('[ClipboardManager] Storage read failed:', err);
            return null;
        }
    }

    // Initial Startup Hydration from LocalStorage
    try {
        const initialData = safeGetStorage('__bychoi_global_clipboard__', true);
        if (initialData && initialData.length > 0) {
            (window.top || window).__bychoi_global_clipboard__ = initialData;
        }
        const initialStyle = safeGetStorage('__bychoi_global_style_clipboard__', false);
        if (initialStyle) {
            (window.top || window).__bychoi_global_style_clipboard__ = initialStyle;
        }
    } catch (hydrateErr) {
        console.warn('[ClipboardManager] Initial storage hydration error:', hydrateErr);
    }

    // Multi-tab Storage Synchronization
    window.addEventListener('storage', function (e) {
        if (e.key === '__bychoi_global_clipboard__' && e.newValue) {
            try {
                (window.top || window).__bychoi_global_clipboard__ = JSON.parse(e.newValue);
            } catch (err) { }
        } else if (e.key === '__bychoi_global_style_clipboard__' && e.newValue) {
            try {
                (window.top || window).__bychoi_global_style_clipboard__ = JSON.parse(e.newValue);
            } catch (err) { }
        }
    });

    window.addEventListener('message', function (e) {
        const data = e.data;
        if (!data || !data.type) return;

        if (data.type === 'BYCHOI_SAVE_CLIPBOARD') {
            console.log('[ClipboardManager] Parent saving clipboard to Memory & LocalStorage:', data.clipboard);
            let rootWin = window;
            try {
                rootWin = window.top || window;
                rootWin.__bychoi_global_clipboard__ = data.clipboard;
            } catch (err) {
                window.__bychoi_global_clipboard__ = data.clipboard;
            }
            if (data.isExplicitCopy) {
                rootWin.__bychoi_clipboard_source__ = 'internal';
                rootWin.__bychoi_suppressed_img_sig__ = rootWin.__bychoi_last_external_img_sig__ || null;
            }
            safeSetStorage('__bychoi_global_clipboard__', data.clipboard);

        } else if (data.type === 'BYCHOI_REQUEST_CLIPBOARD') {
            let storedData = null;
            try {
                storedData = (window.top || window).__bychoi_global_clipboard__;
            } catch (err) {
                storedData = window.__bychoi_global_clipboard__;
            }

            // Fallback & Hydrate from LocalStorage if in-memory clipboard is empty
            if (!storedData || !Array.isArray(storedData) || storedData.length === 0) {
                storedData = safeGetStorage('__bychoi_global_clipboard__', true) || [];
                try {
                    (window.top || window).__bychoi_global_clipboard__ = storedData;
                } catch (err) {
                    window.__bychoi_global_clipboard__ = storedData;
                }
            }

            console.log('[ClipboardManager] Parent responding to BYCHOI_REQUEST_CLIPBOARD with ' + storedData.length + ' item(s).');
            notifyIframe({
                type: 'BYCHOI_RESPONSE_CLIPBOARD',
                clipboard: storedData
            });

        } else if (data.type === 'BYCHOI_SAVE_STYLE_CLIPBOARD') {
            console.log('[ClipboardManager] Parent saving style clipboard to Memory & LocalStorage:', data.styleClipboard);
            try {
                (window.top || window).__bychoi_global_style_clipboard__ = data.styleClipboard;
            } catch (err) {
                window.__bychoi_global_style_clipboard__ = data.styleClipboard;
            }
            safeSetStorage('__bychoi_global_style_clipboard__', data.styleClipboard);

        } else if (data.type === 'BYCHOI_REQUEST_STYLE_CLIPBOARD') {
            let storedStyle = null;
            try {
                storedStyle = (window.top || window).__bychoi_global_style_clipboard__;
            } catch (err) {
                storedStyle = window.__bychoi_global_style_clipboard__;
            }

            // Fallback & Hydrate from LocalStorage if in-memory style clipboard is empty
            if (!storedStyle) {
                storedStyle = safeGetStorage('__bychoi_global_style_clipboard__', false);
                try {
                    (window.top || window).__bychoi_global_style_clipboard__ = storedStyle;
                } catch (err) {
                    window.__bychoi_global_style_clipboard__ = storedStyle;
                }
            }

            console.log('[ClipboardManager] Parent responding to BYCHOI_REQUEST_STYLE_CLIPBOARD.');
            notifyIframe({
                type: 'BYCHOI_RESPONSE_STYLE_CLIPBOARD',
                styleClipboard: storedStyle
            });
        }
    });

    window.ClipboardManager = {
        copyTextToClipboard: copyTextToClipboard,
        handleUrlCopyClick: handleUrlCopyClick,
        safeGetStorage: safeGetStorage,
        safeSetStorage: safeSetStorage
    };
    window.copyTextToClipboard = copyTextToClipboard;
})();
