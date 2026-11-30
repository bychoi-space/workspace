/**
 * assets/vctrl_iframe_grid.js
 * Modular rendering engine for bychoi workspace Studio (Iframe Side).
 * 
 * [WARNING FOR DEVELOPERS & AI AGENTS]
 * This file is wrapped in an outer template literal (window.v4GridScript = "...").
 * 1. DO NOT use unescaped backticks inside this file.
 * 2. Use double quotes (") or single quotes (') for string literals.
 * 3. If you must use a backtick, it MUST be escaped as backslash-backtick to avoid syntax errors.
 */

window.v4GridScript = `
(function() {
    console.log("[V4 Grid] Module loaded v334 (with column data reordering).");

    var MOCK_LIST = [
        { no: "1024", name: "[\uD574\uC9C0\uC2A4] \uC5EC\uB984 \uB9DE\uC774 \uB9B0\uB128 \uC154\uCE20 \uD2B9\uAC00 \uB77C\uC774\uBE0C", status: "\uBC29\uC1A1\uC811", statusColor: "#10b981", statusBg: "rgba(52,211,153,0.15)", author: "\uAE40\uC5D8\uC5D0\uD504", date: "2026-07-01 11:00:00", price: "89,000\uC680", category: "\uC758\uB958", badge: "BEST", orderNo: "ORD-20260701-01", userId: "user01" },
        { no: "1023", name: "[\uB2E5\uC2A4] \uD504\uB9AC\uBBF8\uC5C4 \uC2E4\uD06C \uD0C0\uC774 \uB2E8\uB3C5 \uB7F0\uCE6D \uC1FC", status: "\uBC29\uC1A1\uC608\uC815", statusColor: "#d97706", statusBg: "rgba(251,191,36,0.15)", author: "\uC774\uB2E5\uC2A4", date: "2026-06-30 18:30:20", price: "125,000\uC680", category: "\uC7A1\uD654", badge: "NEW", orderNo: "ORD-20260630-02", userId: "user02" },
        { no: "1022", name: "[\uB77C\uD478\uB9C8] \uC544\uC6C3\uB3C4\uC5B4 \uBC14\uB78C\uB9C9\uC774 \uD074\uB9AC\uC5B4\uB780\uC2A4 \uC138\uC77C", status: "\uBC29\uC1A1\uC885\uB8CC", statusColor: "#ef4444", statusBg: "rgba(239,68,68,0.1)", author: "\uBC15\uB77C\uD478\uB9C8", date: "2026-06-29 14:15:10", price: "64,000\uC680", category: "\uC544\uC6C3\uB3C4\uC5B4", badge: "SALE", orderNo: "ORD-20260629-03", userId: "user03" },
        { no: "1021", name: "[\uC9C8\uC2A4\uD29C\uC5B4\uD2B8] \uBD04 \uC2E0\uC0C1 \uC2A4\uB2C8\uCEE4\uC988 \uD55C\uC815 \uB77C\uC774\uBE0C", status: "\uBC29\uC1A1\uC811", statusColor: "#10b981", statusBg: "rgba(52,211,153,0.15)", author: "\uCD5C\uC9C8\uC2A4", date: "2026-06-28 10:00:00", price: "158,000\uC680", category: "\uC2E0\uBC1C", badge: "HOT", orderNo: "ORD-20260628-04", userId: "user04" },
        { no: "1020", name: "[\uBC14\uB124\uC0AC\uBE0C\uB828\uB178] \uAC00\uC744 \uCEEC\uB809\uC158 \uB8E9\uBD81 \uACF5\uAC1C \uC0DD\uBC29\uC1A1", status: "\uBC29\uC1A1\uC608\uC815", statusColor: "#d97706", statusBg: "rgba(251,191,36,0.15)", author: "\uC815\uBC14\uB124", date: "2026-06-27 16:45:00", price: "249,000\uC680", category: "\uC758\uB958", badge: "BEST", orderNo: "ORD-20260627-05", userId: "user05" }
    ];

    var isMockValue = function(text, type) {
        if (!text) return true;
        var t = text.trim();
        if (type === "number") {
            return /^\\d+$/.test(t);
        }
        if (type === "order") {
            return t.indexOf("v4-grid-order-group") >= 0 || t.indexOf("btn-order-up") >= 0 || t === "";
        }
        if (type === "image") {
            return t.indexOf("v4-grid-image-box") >= 0 || t.indexOf("img") >= 0 || t === "";
        }
        if (type === "input") {
            return t.indexOf("v4-grid-input") >= 0 || /^\\d+$/.test(t) || t === "";
        }
        if (type === "delete") {
            return t === "\uC0AD\uC81C" || t === "Delete" || t.indexOf("v4-grid-action-btn danger") >= 0 || t.indexOf("v4-grid-delete-box-btn") >= 0 || t === "\u00D7" || t === "\u2715" || t === "X" || t === "x";
        }
        if (type === "status") {
            return t.indexOf("\uBC29\uC1A1\uC811") >= 0 || t.indexOf("\uBC29\uC1A1\uC608\uC815") >= 0 || t.indexOf("\uBC29\uC1A1\uC885\uB8CC") >= 0 || t.indexOf("\uC0C1\uD0DC") >= 0 || t.indexOf("\uC815\uC0C1") >= 0 || t.indexOf("\uB300\uAE30") >= 0;
        }
        if (type === "author") {
            return ["\uAE40\uC5D8\uC5D0\uD504", "\uC774\uB2E5\uC2A4", "\uBC15\uB77C\uD478\uB9C8", "\uCD5C\uC9C8\uC2A4", "\uC815\uBC14\uB124", "\uD64D\uAE38\uB3D9", "\uC774\uC601\uD76C", "\uBC15\uBBFC\uC218", "\uCD5C\uD604\uC6B0", "\uC815\uC218\uC9C4"].indexOf(t) >= 0;
        }
        if (type === "datetime") {
            return t.indexOf("2026-") === 0;
        }
        if (type === "currency") {
            return /^[\\d,]+(\\s*\uC680)?$/.test(t);
        }
        if (type === "action") {
            return t === "\uC0C1\uC138" || t === "\uC218\uC815" || t === "\uAD00\uB9AC" || t === "Detail";
        }
        if (type === "badge") {
            return ["BEST", "NEW", "HOT", "SALE", "VIP", "\uC77C\uBC18", "\uACE8\uB4DC"].indexOf(t) >= 0;
        }
        if (type === "text") {
            var mocks = [
                "[\uD574\uC9C0\uC2A4] \uC5EC\uB984 \uB9DE\uC774 \uB9B0\uB128 \uC154\uCE20 \uD2B9\uAC00 \uB77C\uC774\uBE0C",
                "[\uB2E5\uC2A4] \uD504\uB9AC\uBBF8\uC5C4 \uC2E4\uD06C \uD0C0\uC774 \uB2E8\uB3C5 \uB7F0\uCE6D \uC1FC",
                "[\uB77C\uD478\uB9C8] \uC544\uC6C3\uB3C4\uC5B4 \uBC14\uB78C\uB9C9\uC774 \uD074\uB9AC\uC5B4\uB780\uC2A4 \uC138\uC77C",
                "[\uC9C8\uC2A4\uD29C\uC5B4\uD2B8] \uBD04 \uC2E0\uC0C1 \uC2A4\uB2C8\uCEE4\uC988 \uD55C\uC815 \uB77C\uC774\uBE0C",
                "[\uBC14\uB124\uC0AC\uBE0C\uB828\uB178] \uAC00\uC744 \uCEEC\uB809\uC158 \uB8E9\uBD81 \uACF5\uAC1C \uC0DD\uBC29\uC1A1",
                "[\uAE30\uD68D\uC804] \uC2DC\uC98C \uB9DE\uC774 \uBCA0\uC2A4\uD2B8 \uC0C1\uD488\uC804",
                "[\uD504\uB9AC\uBBF8\uC5C4] \uB2E8\uB3C5 \uBE0C\uB79C\uB4DC \uAE30\uD68D\uC804 \uC1FC",
                "New", "\uC0C8 \uD56d\uBAA9", "Header", "Data", "\uC9C1\uC811 \uC785\uB825 \uAC00\uB2A5"
            ];
            return mocks.indexOf(t) >= 0 || t === "";
        }
        return true;
    };

    var getCellContentForType = function(type, rIdx, col, isClickable, fillMock, isStdV2) {
        if (type === "checkbox") {
            return '<input type="checkbox">';
        }
        if (type === "action") {
            return '<button type="button" class="v4-grid-action-btn"' + (isStdV2 ? ' style="border:1.2px solid #c8c8c8; background:#ffffff; color:#050505; font-size:13px;"' : '') + '>\uC0C1\uC138</button>';
        }
        if (type === "delete") {
            return '<button type="button" class="v4-grid-action-btn danger v4-grid-delete-box-btn" title="\uC0AD\uC81C" style="width:24px; height:24px; min-width:24px; padding:0; display:inline-flex; align-items:center; justify-content:center; border-radius:4px; font-size:15px; font-weight:700; border:1.2px solid #fecaca; background:#ffffff; color:#ef4444; cursor:pointer; line-height:1; box-sizing:border-box;">&times;</button>';
        }
        if (type === "order") {
            var ordBorder = isStdV2 ? '#c8c8c8' : '#cbd5e1';
            var ordCol = isStdV2 ? '#646464' : '#475569';
            return '<div class="v4-grid-order-group" style="display:inline-flex; align-items:center; justify-content:center; gap:3px; vertical-align:middle;"><button type="button" class="v4-grid-order-btn btn-order-up" title="\uC704\uB85C \uC774\uB3D9" style="width:22px; height:22px; padding:0; display:inline-flex; align-items:center; justify-content:center; border-radius:4px; font-size:9px; border:1px solid ' + ordBorder + '; background:#ffffff; color:' + ordCol + '; cursor:pointer; line-height:1; box-sizing:border-box; user-select:none;">\u25B2</button><button type="button" class="v4-grid-order-btn btn-order-down" title="\uC544\uB798\uB85C \uC774\uB3D9" style="width:22px; height:22px; padding:0; display:inline-flex; align-items:center; justify-content:center; border-radius:4px; font-size:9px; border:1px solid ' + ordBorder + '; background:#ffffff; color:' + ordCol + '; cursor:pointer; line-height:1; box-sizing:border-box; user-select:none;">\u25BC</button></div>';
        }
        if (type === "image") {
            var imgBg = isStdV2 ? '#f0f0f0' : '#f1f5f9';
            var imgBorder = isStdV2 ? '#c8c8c8' : '#e2e8f0';
            var imgStroke = isStdV2 ? '#969696' : '#94a3b8';
            return '<div class="v4-grid-image-box" style="width:32px; height:32px; margin:0 auto; display:inline-flex; align-items:center; justify-content:center; vertical-align:middle; background:' + imgBg + '; border:1px solid ' + imgBorder + '; border-radius:6px; overflow:hidden; pointer-events:none; box-sizing:border-box;"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="' + imgStroke + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg></div>';
        }
        if (type === "input") {
            var sampleVal = String(rIdx + 1);
            var inpBorder = isStdV2 ? 'rgb(200,200,200)' : 'rgb(226,232,240)';
            var inpFs = isStdV2 ? '13px' : '12px';
            var inpCol = isStdV2 ? '#050505' : '#0f172a';
            return '<input type="text" class="v4-grid-input" value="' + sampleVal + '" placeholder="\uC785\uB825" style="width:100%; height:26px; padding:0 8px; border:1.6px solid ' + inpBorder + '; border-radius:4px; background:#ffffff; font-size:' + inpFs + '; color:' + inpCol + '; box-sizing:border-box; text-align:inherit; outline:none; user-select:text; cursor:text;">';
        }
        if (!fillMock) {
            return "";
        }
        var data = MOCK_LIST[rIdx % MOCK_LIST.length];
        if (type === "number") {
            return String(1024 - rIdx);
        }
        if (type === "currency") {
            return (data.price || "89,000\uC680");
        }
        if (type === "author") {
            return data.author;
        }
        if (type === "datetime") {
            return data.date;
        }
        if (type === "status") {
            return '<span class="v4-grid-badge" style="background:' + data.statusBg + '; color:' + data.statusColor + ';">' + data.status + '</span>';
        }
        if (type === "badge") {
            var badgeColors = [
                { bg: "#e0f2fe", c: "#0369a1" },
                { bg: "#fef3c7", c: "#b45309" },
                { bg: "#dcfce7", c: "#15803d" },
                { bg: "#f3e8ff", c: "#7e22ce" }
            ];
            var bColor = badgeColors[rIdx % badgeColors.length];
            return '<span class="v4-grid-badge" style="background:' + bColor.bg + '; color:' + bColor.c + ';">' + (data.badge || "BEST") + '</span>';
        }
        if (type === "text") {
            return "";
        }
        return "";
    };

    var getResolvedAlign = function(col) {
        if (col.align && (col.align === "left" || col.align === "center" || col.align === "right")) {
            return col.align;
        }
        if (col.type === "checkbox" || col.type === "order" || col.type === "image" || col.type === "input" || col.type === "action" || col.type === "delete" || col.type === "status" || col.type === "badge") {
            return "center";
        }
        if (col.type === "number" || col.type === "currency") {
            return "right";
        }
        return "left";
    };

    var HIGHLIGHT_PRESETS = {
        "none": { enabled: false },
        "new": { 
            enabled: true, 
            preset: "new",
            border: "#ef4444", 
            bg: "rgba(254, 242, 242, 0.55)", 
            headerBg: "rgba(254, 242, 242, 0.8)",
            badgeText: "NEW", 
            badgeBg: "#ef4444", 
            badgeColor: "#ffffff" 
        },
        "del": { 
            enabled: true, 
            preset: "del",
            border: "#f97316", 
            bg: "rgba(255, 247, 237, 0.65)", 
            headerBg: "rgba(255, 247, 237, 0.85)",
            badgeText: "DEL", 
            badgeBg: "#f97316", 
            badgeColor: "#ffffff" 
        },
        "mod": { 
            enabled: true, 
            preset: "del",
            border: "#f97316", 
            bg: "rgba(255, 247, 237, 0.65)", 
            headerBg: "rgba(255, 247, 237, 0.85)",
            badgeText: "DEL", 
            badgeBg: "#f97316", 
            badgeColor: "#ffffff" 
        },
        "focus": { 
            enabled: true, 
            preset: "focus",
            border: "#2563eb", 
            bg: "rgba(239, 246, 255, 0.65)", 
            headerBg: "rgba(239, 246, 255, 0.85)",
            badgeText: "", 
            badgeBg: "#2563eb", 
            badgeColor: "#ffffff" 
        }
    };

    var getResolvedHighlight = function(col) {
        if (!col || !col.highlight) return null;
        var hl = col.highlight;
        if (typeof hl === "string") {
            if (hl === "mod") hl = "del";
            return HIGHLIGHT_PRESETS[hl] || null;
        }
        if (hl.enabled === false || hl.preset === "none") {
            return null;
        }
        var presetKey = hl.preset;
        if (presetKey === "mod") presetKey = "del";
        var base = (presetKey && HIGHLIGHT_PRESETS[presetKey]) ? HIGHLIGHT_PRESETS[presetKey] : HIGHLIGHT_PRESETS["new"];
        return {
            enabled: true,
            preset: presetKey || "new",
            border: hl.borderColor || base.border,
            bg: hl.bgColor || base.bg,
            headerBg: hl.headerBg || base.headerBg,
            badgeText: (hl.badgeText !== undefined && hl.badgeText !== "MOD") ? hl.badgeText : base.badgeText,
            badgeBg: hl.badgeBg || base.badgeBg,
            badgeColor: hl.badgeColor || base.badgeColor
        };
    };

    var swapChildren = function(parent, idxA, idxB) {
        if (!parent) return;
        var children = Array.from(parent.children);
        if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= children.length || idxB >= children.length) return;
        var minIdx = Math.min(idxA, idxB);
        var maxIdx = Math.max(idxA, idxB);
        var minNode = children[minIdx];
        var maxNode = children[maxIdx];
        var nextOfMax = maxNode.nextSibling;
        parent.insertBefore(maxNode, minNode);
        parent.insertBefore(minNode, nextOfMax);
    };

    // ==========================================
    // Grid Cell Arrow Keyboard Navigation Engine
    // ==========================================
    var isCaretAtStart = function(cell) {
        try {
            var sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return false;
            var range = sel.getRangeAt(0);
            if (!cell.contains(range.startContainer)) return false;

            var preRange = document.createRange();
            preRange.selectNodeContents(cell);
            preRange.setEnd(range.startContainer, range.startOffset);

            var textBefore = (preRange.toString() || "").replace(new RegExp("[\\r\\n\\u200B]+", "g"), "").trim();
            return textBefore.length === 0;
        } catch(err) {
            return false;
        }
    };

    var isCaretAtEnd = function(cell) {
        try {
            var sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return false;
            var range = sel.getRangeAt(0);
            if (!cell.contains(range.endContainer)) return false;

            var postRange = document.createRange();
            postRange.selectNodeContents(cell);
            postRange.setStart(range.endContainer, range.endOffset);

            var clone = postRange.cloneContents();
            if (clone.querySelectorAll) {
                var badges = clone.querySelectorAll("[contenteditable='false']");
                Array.from(badges).forEach(function(b) { b.remove(); });
            }
            var textAfter = (clone.textContent || "").replace(new RegExp("[\\r\\n\\u200B]+", "g"), "").trim();
            return textAfter.length === 0;
        } catch(err) {
            return false;
        }
    };

    var isCaretAtFirstLine = function(cell) {
        try {
            var sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return false;
            var range = sel.getRangeAt(0);
            if (!cell.contains(range.startContainer)) return false;

            var rawText = (cell.innerText || "").trim();
            if (rawText.length === 0) return true;

            var caretRect = null;
            var rects = range.getClientRects();
            if (rects && rects.length > 0) {
                caretRect = rects[0];
            } else {
                caretRect = range.getBoundingClientRect();
            }
            if (!caretRect || caretRect.height === 0) {
                return isCaretAtStart(cell);
            }

            var startRange = document.createRange();
            startRange.selectNodeContents(cell);
            startRange.collapse(true);
            var startRect = startRange.getBoundingClientRect();

            if (!startRect || startRect.height === 0) {
                return true;
            }

            return (caretRect.top <= startRect.top + 8);
        } catch(err) {
            return isCaretAtStart(cell);
        }
    };

    var isCaretAtLastLine = function(cell) {
        try {
            var sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return false;
            var range = sel.getRangeAt(0);
            if (!cell.contains(range.startContainer)) return false;

            var rawText = (cell.innerText || "").trim();
            if (rawText.length === 0) return true;

            var caretRect = null;
            var rects = range.getClientRects();
            if (rects && rects.length > 0) {
                caretRect = rects[0];
            } else {
                caretRect = range.getBoundingClientRect();
            }
            if (!caretRect || caretRect.height === 0) {
                return isCaretAtEnd(cell);
            }

            var endRange = document.createRange();
            endRange.selectNodeContents(cell);
            endRange.collapse(false);
            var endRect = endRange.getBoundingClientRect();

            if (!endRect || endRect.height === 0) {
                return true;
            }

            return (caretRect.bottom >= endRect.bottom - 8);
        } catch(err) {
            return isCaretAtEnd(cell);
        }
    };

    var isEditableCell = function(el) {
        if (!el) return false;
        var type = el.getAttribute("data-type");
        if (type === "checkbox" || type === "action") return false;
        if (el.getAttribute("contenteditable") === "false") return false;
        return el.classList.contains("v4-editable-cell") || el.getAttribute("contenteditable") === "true";
    };

    var findAdjacentGridCell = function(currentCell, direction) {
        var currentTr = currentCell.closest("tr");
        if (!currentTr) return null;
        var table = currentCell.closest("table");
        if (!table) return null;

        var rowCells = Array.from(currentTr.children);
        var colIdx = rowCells.indexOf(currentCell);
        if (colIdx < 0) return null;

        if (direction === "left") {
            for (var i = colIdx - 1; i >= 0; i--) {
                if (isEditableCell(rowCells[i])) {
                    return rowCells[i];
                }
            }
            return null;
        }

        if (direction === "right") {
            for (var j = colIdx + 1; j < rowCells.length; j++) {
                if (isEditableCell(rowCells[j])) {
                    return rowCells[j];
                }
            }
            return null;
        }

        if (direction === "up") {
            var prevTr = currentTr.previousElementSibling;
            if (!prevTr) {
                if (currentTr.parentNode && currentTr.parentNode.tagName === "TBODY") {
                    var theadTr = table.querySelector("thead tr");
                    if (theadTr && theadTr !== currentTr) {
                        prevTr = theadTr;
                    }
                }
            }
            if (prevTr && prevTr.children) {
                if (prevTr.children[colIdx] && isEditableCell(prevTr.children[colIdx])) {
                    return prevTr.children[colIdx];
                }
                for (var offset = 1; offset < prevTr.children.length; offset++) {
                    if (colIdx - offset >= 0 && isEditableCell(prevTr.children[colIdx - offset])) {
                        return prevTr.children[colIdx - offset];
                    }
                    if (colIdx + offset < prevTr.children.length && isEditableCell(prevTr.children[colIdx + offset])) {
                        return prevTr.children[colIdx + offset];
                    }
                }
            }
            return null;
        }

        if (direction === "down") {
            var nextTr = currentTr.nextElementSibling;
            if (!nextTr) {
                if (currentTr.parentNode && currentTr.parentNode.tagName === "THEAD") {
                    nextTr = table.querySelector("tbody tr:first-child");
                }
            }
            if (nextTr && nextTr.children) {
                if (nextTr.children[colIdx] && isEditableCell(nextTr.children[colIdx])) {
                    return nextTr.children[colIdx];
                }
                for (var off = 1; off < nextTr.children.length; off++) {
                    if (colIdx - off >= 0 && isEditableCell(nextTr.children[colIdx - off])) {
                        return nextTr.children[colIdx - off];
                    }
                    if (colIdx + off < nextTr.children.length && isEditableCell(nextTr.children[colIdx + off])) {
                        return nextTr.children[colIdx + off];
                    }
                }
            }
            return null;
        }

        return null;
    };

    var focusGridCellAndSetCaret = function(targetCell, position) {
        if (!targetCell) return;
        targetCell.focus();

        try {
            var sel = window.getSelection();
            if (!sel) return;

            var range = document.createRange();
            var badge = targetCell.querySelector(".v4-col-badge");

            if (position === "start") {
                range.selectNodeContents(targetCell);
                range.collapse(true);
            } else {
                if (badge) {
                    range.setStartBefore(badge);
                    range.collapse(true);
                } else {
                    range.selectNodeContents(targetCell);
                    range.collapse(false);
                }
            }

            sel.removeAllRanges();
            sel.addRange(range);
        } catch(err) {}

        try {
            var wrapper = targetCell.closest(".v4-grid-table-wrapper");
            if (wrapper) {
                var cellRect = targetCell.getBoundingClientRect();
                var wrapRect = wrapper.getBoundingClientRect();
                if (cellRect.left < wrapRect.left) {
                    wrapper.scrollLeft -= (wrapRect.left - cellRect.left + 24);
                } else if (cellRect.right > wrapRect.right) {
                    wrapper.scrollLeft += (cellRect.right - wrapRect.right + 24);
                }
                if (cellRect.top < wrapRect.top) {
                    wrapper.scrollTop -= (wrapRect.top - cellRect.top + 24);
                } else if (cellRect.bottom > wrapRect.bottom) {
                    wrapper.scrollTop += (cellRect.bottom - wrapRect.bottom + 24);
                }
            }
        } catch(scrollErr) {}
    };

    var handleGridCellArrowNavigation = function(e, cell) {
        if (!e || !cell) return false;
        if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return false;

        var key = e.key;
        if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "ArrowUp" && key !== "ArrowDown") {
            return false;
        }

        var direction = null;
        var caretPos = "start";

        if (key === "ArrowLeft") {
            if (isCaretAtStart(cell)) {
                direction = "left";
                caretPos = "end";
            }
        } else if (key === "ArrowRight") {
            if (isCaretAtEnd(cell)) {
                direction = "right";
                caretPos = "start";
            }
        } else if (key === "ArrowUp") {
            if (isCaretAtFirstLine(cell)) {
                direction = "up";
                caretPos = "end";
            }
        } else if (key === "ArrowDown") {
            if (isCaretAtLastLine(cell)) {
                direction = "down";
                caretPos = "start";
            }
        }

        if (!direction) {
            return false;
        }

        var targetCell = findAdjacentGridCell(cell, direction);
        if (targetCell) {
            e.preventDefault();
            e.stopPropagation();
            focusGridCellAndSetCaret(targetCell, caretPos);
            return true;
        } else {
            e.preventDefault();
            e.stopPropagation();
            return true;
        }
    };

    var bindGridCellEvents = function(cell, isHeader, colIdx) {
        if (!cell || cell.dataset.eventsBound) return;
        cell.dataset.eventsBound = "true";

        var getActiveColIndex = function() {
            if (cell.parentNode) {
                var idx = Array.from(cell.parentNode.children).indexOf(cell);
                if (idx >= 0) return idx;
            }
            return (typeof colIdx === "number") ? colIdx : -1;
        };

        var selectParentComponent = function(e) {
            var comp = cell.closest(".bychoi-component");
            if (comp) {
                var isMulti = e ? (e.shiftKey || e.ctrlKey || e.metaKey) : false;
                if (isMulti) {
                    comp.classList.toggle("selected");
                } else {
                    document.querySelectorAll(".bychoi-component").forEach(function(x) { x.classList.remove("selected"); });
                    comp.classList.add("selected");
                }
                if (window.updateHandles) window.updateHandles(comp);
                
                var cIdx = getActiveColIndex();
                var compStyles = (window._getCompStyles ? window._getCompStyles(comp) : {}) || {};
                if (cIdx >= 0) {
                    compStyles.activeColIndex = cIdx;
                }

                var payload = Object.assign({
                    type: "BYCHOI_COMP_SELECTED",
                    shiftKey: isMulti,
                    activeColIndex: cIdx
                }, compStyles);

                if (typeof notifyParent === "function") {
                    notifyParent(payload);
                } else if (window.parent) {
                    window.parent.postMessage(payload, "*");
                }
            }
        };

        cell.addEventListener("mousedown", function(e) {
            var isInput = (e.target && e.target.classList && e.target.classList.contains("v4-grid-input")) || (e.target && e.target.tagName === "INPUT" && e.target.type !== "checkbox");
            var isBtn = (e.target && (e.target.tagName === "BUTTON" || !!e.target.closest("button")));
            if (isInput) {
                e.stopPropagation();
                var comp = cell.closest(".bychoi-component");
                if (comp && !comp.classList.contains("selected")) {
                    document.querySelectorAll(".bychoi-component").forEach(function(x) { x.classList.remove("selected"); });
                    comp.classList.add("selected");
                    if (window.updateHandles) window.updateHandles(comp);
                }
                return;
            }
            if (isBtn) {
                e.stopPropagation();
                selectParentComponent(e);
                return;
            }
            e.stopPropagation();
            selectParentComponent(e);
        });

        cell.addEventListener("click", function(e) {
            var isInput = (e.target && e.target.classList && e.target.classList.contains("v4-grid-input")) || (e.target && e.target.tagName === "INPUT" && e.target.type !== "checkbox");
            var isBtn = (e.target && (e.target.tagName === "BUTTON" || !!e.target.closest("button")));
            if (isInput || isBtn) {
                e.stopPropagation();
                return;
            }
            e.stopPropagation();
            selectParentComponent(e);
        });

        cell.addEventListener("focus", function() {
            cell.classList.add("active-cell-editing");
            var cIdx = getActiveColIndex();
            var comp = cell.closest(".bychoi-component");
            if (cIdx >= 0) {
                var msg = {
                    type: "BYCHOI_GRID_COL_FOCUSED",
                    compId: comp ? comp.id : null,
                    activeColIndex: cIdx
                };
                if (typeof notifyParent === "function") {
                    notifyParent(msg);
                } else if (window.parent) {
                    window.parent.postMessage(msg, "*");
                }
            }
        });

        cell.addEventListener("blur", function() {
            cell.classList.remove("active-cell-editing");
        });

        cell.addEventListener("keydown", function(e) {
            if (e.target && e.target.classList && e.target.classList.contains("v4-grid-input")) {
                e.stopPropagation();
                return;
            }
            if (e.key === "Escape" || e.code === "Escape") {
                e.stopPropagation();
                cell.blur();
                return;
            }

            // Arrow key navigation between cells when boundary reached
            if (handleGridCellArrowNavigation(e, cell)) {
                return;
            }

            // Stop propagation so global shortcuts (Delete/Backspace/Arrows/Space) do not delete or move component
            e.stopPropagation();
        });

        cell.addEventListener("keyup", function(e) {
            if (e.target && e.target.classList && e.target.classList.contains("v4-grid-input")) {
                e.stopPropagation();
                return;
            }
            e.stopPropagation();
        });

        if (isHeader) {
            cell.addEventListener("input", function() {
                if (typeof markDirty === "function") markDirty();
                try {
                    var gridContainer = cell.closest(".v4-grid-container");
                    if (gridContainer) {
                        var currentIdx = getActiveColIndex();
                        var cols = JSON.parse(gridContainer.getAttribute("data-columns") || "[]");
                        if (currentIdx >= 0 && cols[currentIdx]) {
                            var badgeEl = cell.querySelector(".v4-col-badge");
                            var cleanName = cell.innerText.replace(" \u21C5", "").replace("\u21C5", "").replace(" ⇅", "").replace("⇅", "").trim();
                            if (badgeEl && badgeEl.innerText) {
                                cleanName = cleanName.replace(badgeEl.innerText, "").trim();
                            }
                            cols[currentIdx].name = cleanName;
                            gridContainer.setAttribute("data-columns", JSON.stringify(cols));
                        }
                    }
                } catch(err) {}
            });
        } else {
            cell.addEventListener("input", function() {
                cell.setAttribute("data-user-modified", "true");
                if (typeof markDirty === "function") markDirty();
            });
        }
    };

    var bindTableCheckboxInteractions = function(table) {
        if (!table || table.dataset.checkboxEventsBound) return;
        table.dataset.checkboxEventsBound = "true";

        var theadChk = table.querySelector("thead th.v4-grid-check-col input[type='checkbox']");
        var syncRowSelection = function(chk) {
            var tr = chk.closest("tr");
            if (tr) {
                if (chk.checked) {
                    tr.classList.add("v4-grid-row-selected");
                } else {
                    tr.classList.remove("v4-grid-row-selected");
                }
            }
        };

        if (theadChk) {
            theadChk.addEventListener("change", function(e) {
                e.stopPropagation();
                var isChecked = theadChk.checked;
                var tbodyChks = table.querySelectorAll("tbody td[data-type='checkbox'] input[type='checkbox']");
                tbodyChks.forEach(function(c) {
                    c.checked = isChecked;
                    syncRowSelection(c);
                });
                if (typeof markDirty === "function") markDirty();
            });
        }

        table.addEventListener("change", function(e) {
            if (e.target && e.target.tagName === "INPUT" && e.target.type === "checkbox") {
                var td = e.target.closest("td[data-type='checkbox']");
                if (td) {
                    syncRowSelection(e.target);
                    if (theadChk) {
                        var allChks = Array.from(table.querySelectorAll("tbody td[data-type='checkbox'] input[type='checkbox']"));
                        var allChecked = allChks.length > 0 && allChks.every(function(c) { return c.checked; });
                        theadChk.checked = allChecked;
                    }
                    if (typeof markDirty === "function") markDirty();
                }
            }
        });
    };

    var bindGridInteractiveControls = function(table) {
        if (!table || table.dataset.interactiveControlsBound) return;
        table.dataset.interactiveControlsBound = "true";

        table.addEventListener("input", function(e) {
            if (e.target && e.target.classList && e.target.classList.contains("v4-grid-input")) {
                e.target.setAttribute("value", e.target.value);
                var td = e.target.closest("td");
                if (td) td.setAttribute("data-user-modified", "true");
                if (typeof markDirty === "function") markDirty();
            }
        });

        table.addEventListener("change", function(e) {
            if (e.target && e.target.classList && e.target.classList.contains("v4-grid-input")) {
                e.target.setAttribute("value", e.target.value);
                var td = e.target.closest("td");
                if (td) td.setAttribute("data-user-modified", "true");
                if (typeof markDirty === "function") markDirty();
            }
        });

        table.addEventListener("click", function(e) {
            var btnUp = e.target.closest(".btn-order-up");
            var btnDown = e.target.closest(".btn-order-down");
            var btnDel = e.target.closest(".v4-grid-delete-box-btn");

            if (btnUp) {
                e.preventDefault();
                e.stopPropagation();
                var tr = btnUp.closest("tr");
                if (tr && tr.previousElementSibling) {
                    var prev = tr.previousElementSibling;
                    tr.parentNode.insertBefore(tr, prev);
                    if (typeof markDirty === "function") markDirty();
                }
                return;
            }

            if (btnDown) {
                e.preventDefault();
                e.stopPropagation();
                var tr = btnDown.closest("tr");
                if (tr && tr.nextElementSibling) {
                    var next = tr.nextElementSibling;
                    tr.parentNode.insertBefore(next, tr);
                    if (typeof markDirty === "function") markDirty();
                }
                return;
            }

            if (btnDel) {
                e.preventDefault();
                e.stopPropagation();
                var tr = btnDel.closest("tr");
                if (tr && tr.parentNode) {
                    var tbody = tr.parentNode;
                    var allRows = tbody.querySelectorAll("tr");
                    if (allRows.length > 1) {
                        tr.remove();
                        var newCount = tbody.querySelectorAll("tr").length;
                        var container = table.closest(".v4-grid-container");
                        if (container) {
                            container.setAttribute("data-row-count", String(newCount));
                            syncGridComponentHeight(container, container.getAttribute("data-row-height") || "40px", newCount, container.getAttribute("data-pagination") !== "false");
                        }
                        if (typeof markDirty === "function") markDirty();
                        if (typeof notifyParent === "function") {
                            notifyParent({ type: "BYCHOI_UPDATE_GRID_PROPERTIES", rowCount: newCount });
                        }
                    }
                }
                return;
            }
        });
    };

    var updateGridColgroup = function(table, columns) {
        var colgroup = table.querySelector("colgroup");
        if (!colgroup) return;
        var cols = Array.from(colgroup.querySelectorAll("col"));
        while (cols.length < columns.length) {
            var newCol = document.createElement("col");
            colgroup.appendChild(newCol);
            cols.push(newCol);
        }
        while (cols.length > columns.length) {
            colgroup.removeChild(cols.pop());
        }
        columns.forEach(function(col, idx) {
            var w = col.width;
            if (!w) {
                w = (col.type === "checkbox" ? "50px" : (col.type === "order" ? "70px" : (col.type === "image" ? "70px" : (col.type === "delete" ? "60px" : (col.type === "input" ? "90px" : (col.type === "number" || col.type === "action" ? "80px" : (col.type === "text" ? "200px" : "120px")))))));
            } else {
                w = w.trim();
                if (/^\\d+$/.test(w) || /^\\d*\\.\\d+$/.test(w)) {
                    w = w + "px";
                }
            }
            cols[idx].style.width = w;
        });
    };

    var updateGridThead = function(table, columns, rowHeightVal, isStdV2) {
        var thead = table.querySelector("thead");
        if (!thead) return;
        var headerRow = thead.querySelector("tr");
        if (!headerRow) return;

        var stdBorder = isStdV2 ? "1.6px solid #c8c8c8" : "1.6px solid rgb(226, 232, 240)";
        var stdHeadBg = isStdV2 ? "#f0f0f0" : "#f8fafc";
        var stdHeadColor = isStdV2 ? "#050505" : "#334155";
        var stdFontSize = isStdV2 ? "13px" : "12px";

        headerRow.style.setProperty("height", rowHeightVal, "important");
        headerRow.style.setProperty("min-height", rowHeightVal, "important");
        if (isStdV2) {
            headerRow.style.borderBottom = stdBorder;
            headerRow.style.background = stdHeadBg;
        }
        var ths = Array.from(headerRow.querySelectorAll("th"));
        while (ths.length < columns.length) {
            var newTh = document.createElement("th");
            newTh.className = "v4-grid-cell v4-editable-cell";
            newTh.contentEditable = "true";
            newTh.style.display = "table-cell";
            newTh.style.verticalAlign = "middle";
            newTh.style.boxSizing = "border-box";
            newTh.style.fontSize = stdFontSize;
            newTh.style.fontWeight = "500";
            newTh.style.color = stdHeadColor;
            headerRow.appendChild(newTh);
            ths.push(newTh);
        }
        while (ths.length > columns.length) {
            headerRow.removeChild(ths.pop());
        }
        
        columns.forEach(function(col, idx) {
            var th = ths[idx];
            var color = th.style.color;
            var fontSize = th.style.fontSize;
            var fontFamily = th.style.fontFamily;
            var align = getResolvedAlign(col);
            var w = col.width;
            if (!w) {
                w = (col.type === "checkbox" ? "50px" : (col.type === "order" ? "70px" : (col.type === "image" ? "70px" : (col.type === "delete" ? "60px" : (col.type === "input" ? "90px" : (col.type === "number" || col.type === "action" ? "80px" : (col.type === "text" ? "200px" : "120px")))))));
            } else {
                w = w.trim();
                if (/^\\d+$/.test(w) || /^\\d*\\.\\d+$/.test(w)) {
                    w = w + "px";
                }
            }

            th.style.setProperty("width", w, "important");
            th.style.setProperty("min-width", w, "important");
            th.style.setProperty("max-width", w, "important");
            th.style.borderRight = stdBorder;
            th.style.setProperty("text-align", "center", "important");
            th.style.setProperty("padding", col.type === "checkbox" ? "0" : "0 8px", "important");
            th.style.fontWeight = "500";
            th.style.color = stdHeadColor;
            th.style.setProperty("height", rowHeightVal, "important");
            th.style.setProperty("min-height", rowHeightVal, "important");
            th.style.setProperty("vertical-align", "middle", "important");
            th.setAttribute("data-align", "center");

            var hl = getResolvedHighlight(col);
            if (hl && hl.enabled) {
                th.classList.add("v4-grid-col-highlight");
                th.style.removeProperty("background");
                th.style.setProperty("background-color", hl.headerBg || hl.bg, "important");
                th.style.setProperty("box-shadow", "inset 0 2px 0 0 " + hl.border + ", inset 2px 0 0 0 " + hl.border + ", inset -2px 0 0 0 " + hl.border, "important");
            } else {
                th.classList.remove("v4-grid-col-highlight");
                th.style.removeProperty("box-shadow");
                th.style.removeProperty("background");
                th.style.removeProperty("background-color");
                th.style.setProperty("background-color", stdHeadBg, "important");
            }

            if (col.type === "checkbox") {
                th.className = "v4-grid-cell v4-grid-check-col" + (hl && hl.enabled ? " v4-grid-col-highlight" : "");
                th.contentEditable = "false";
                th.setAttribute("data-type", "checkbox");
                if (!th.querySelector("input[type='checkbox']")) {
                    th.innerHTML = '<input type="checkbox">';
                }
                bindGridCellEvents(th, true, idx);
            } else {
                th.className = "v4-grid-cell v4-editable-cell" + (hl && hl.enabled ? " v4-grid-col-highlight" : "");
                th.contentEditable = "true";
                th.setAttribute("data-type", col.type);
                var badgeHtml = "";
                if (hl && hl.enabled && hl.badgeText) {
                    badgeHtml = '<span class="v4-col-badge" contenteditable="false" style="background:' + hl.badgeBg + '; color:' + hl.badgeColor + ';">' + hl.badgeText + '</span>';
                }
                var desiredHtml = (col.name || "") + badgeHtml;
                var existingBadge = th.querySelector(".v4-col-badge");
                var existingText = th.innerText.replace(" \u21C5", "").replace("\u21C5", "").replace(" ⇅", "").replace("⇅", "").trim();
                if (existingBadge && existingBadge.innerText) {
                    existingText = existingText.replace(existingBadge.innerText, "").trim();
                }
                var hasLegacyArrow = th.innerHTML.indexOf("\u21C5") >= 0 || th.innerHTML.indexOf("⇅") >= 0;
                if (hasLegacyArrow || existingText !== (col.name || "") || (!existingBadge !== !badgeHtml) || (existingBadge && existingBadge.innerText !== (hl ? hl.badgeText : ""))) {
                    th.innerHTML = desiredHtml;
                }
                bindGridCellEvents(th, true, idx);
            }

            if (color) th.style.setProperty("color", color, "important");
            if (fontSize) th.style.setProperty("font-size", fontSize, "important");
            if (fontFamily) th.style.setProperty("font-family", fontFamily, "important");
        });
    };

    var updateGridTbody = function(table, columns, rowCount, rowHeightVal, isZebra, fillMock, isStdV2) {
        var tbody = table.querySelector("tbody");
        if (!tbody) return;

        var stdBorder = isStdV2 ? "1.6px solid #c8c8c8" : "1.6px solid rgb(226,232,240)";
        var stdFontSize = isStdV2 ? "13px" : "12px";
        var stdTextColor = isStdV2 ? "#050505" : "#0f172a";

        var rows = Array.from(tbody.querySelectorAll("tr"));
        while (rows.length < rowCount) {
            var newRow = document.createElement("tr");
            newRow.style.setProperty("height", rowHeightVal, "important");
            newRow.style.setProperty("min-height", rowHeightVal, "important");
            newRow.style.background = "#ffffff";
            newRow.style.boxSizing = "border-box";
            tbody.appendChild(newRow);
            rows.push(newRow);
        }
        while (rows.length > rowCount) {
            tbody.removeChild(rows.pop());
        }
        
        rows.forEach(function(row, rIdx) {
            row.style.borderBottom = stdBorder;
            row.style.setProperty("height", rowHeightVal, "important");
            row.style.setProperty("min-height", rowHeightVal, "important");
            if (!isZebra) {
                row.style.background = "#ffffff";
            } else {
                row.style.removeProperty("background");
            }
            
            var tds = Array.from(row.querySelectorAll("td"));
            while (tds.length < columns.length) {
                var newTd = document.createElement("td");
                newTd.className = "v4-grid-cell v4-editable-cell";
                newTd.contentEditable = "true";
                newTd.style.display = "table-cell";
                newTd.style.verticalAlign = "middle";
                newTd.style.boxSizing = "border-box";
                newTd.style.fontSize = stdFontSize;
                if (isStdV2) newTd.style.color = stdTextColor;
                row.appendChild(newTd);
                tds.push(newTd);
            }
            while (tds.length > columns.length) {
                row.removeChild(tds.pop());
            }
            
            columns.forEach(function(col, cIdx) {
                var td = tds[cIdx];
                var align = getResolvedAlign(col);
                td.style.borderRight = stdBorder;
                td.style.setProperty("height", rowHeightVal, "important");
                td.style.setProperty("min-height", rowHeightVal, "important");
                td.style.setProperty("vertical-align", "middle", "important");
                td.style.setProperty("box-sizing", "border-box", "important");
                var isZeroPad = (col.type === "checkbox" || ((col.type === "order" || col.type === "image" || col.type === "delete") && align === "center"));
                td.style.setProperty("padding", isZeroPad ? "0" : "0 8px", "important");
                td.style.setProperty("text-align", align, "important");
                td.setAttribute("data-align", align);

                var hl = getResolvedHighlight(col);
                if (hl && hl.enabled) {
                    td.classList.add("v4-grid-col-highlight");
                    td.style.removeProperty("background");
                    td.style.setProperty("background-color", hl.bg, "important");
                    if (rIdx === rows.length - 1) {
                        td.style.setProperty("box-shadow", "inset 0 -2px 0 0 " + hl.border + ", inset 2px 0 0 0 " + hl.border + ", inset -2px 0 0 0 " + hl.border, "important");
                    } else {
                        td.style.setProperty("box-shadow", "inset 2px 0 0 0 " + hl.border + ", inset -2px 0 0 0 " + hl.border, "important");
                    }
                } else {
                    td.classList.remove("v4-grid-col-highlight");
                    td.style.removeProperty("box-shadow");
                    td.style.removeProperty("background");
                    td.style.removeProperty("background-color");
                }

                var isClickable = !!col.clickable && col.type !== "checkbox" && col.type !== "action" && col.type !== "delete" && col.type !== "image" && col.type !== "input" && col.type !== "order";
                td.setAttribute("data-clickable", isClickable ? "true" : "false");
                if (isClickable) {
                    td.classList.add("v4-grid-clickable-cell");
                    td.style.setProperty("color", "#2563eb", "important");
                    td.style.setProperty("cursor", "pointer", "important");
                } else {
                    td.classList.remove("v4-grid-clickable-cell");
                    td.style.removeProperty("cursor");
                    if (td.style.color === "rgb(37, 99, 235)" || td.style.color === "#2563eb") {
                        td.style.removeProperty("color");
                    }
                }

                var prevType = td.getAttribute("data-type");
                if (!prevType && (td.classList.contains("v4-grid-check-col") || td.querySelector("input[type='checkbox']"))) {
                    prevType = "checkbox";
                    td.setAttribute("data-type", "checkbox");
                }

                bindGridCellEvents(td, false, cIdx);

                var isUserModified = td.getAttribute("data-user-modified") === "true";
                var currentText = td.innerText || "";
                var shouldOverwrite = false;

                if (prevType !== col.type) {
                    shouldOverwrite = true;
                } else if (fillMock && (!isUserModified && (isMockValue(currentText, prevType) || td.innerHTML === ""))) {
                    shouldOverwrite = true;
                } else if (td.innerHTML === "" && (col.type === "checkbox" || col.type === "action" || col.type === "delete" || col.type === "order" || col.type === "image" || col.type === "input")) {
                    shouldOverwrite = true;
                }

                if (shouldOverwrite) {
                    var isPrevHl = td.classList.contains("v4-grid-col-highlight");
                    var bg = isPrevHl ? "" : (td.style.background || td.style.backgroundColor);
                    var color = td.style.color;
                    var fontSize = td.style.fontSize;
                    var fontFamily = td.style.fontFamily;

                    td.setAttribute("data-type", col.type);
                    var hlClass = (hl && hl.enabled) ? " v4-grid-col-highlight" : "";
                    if (col.type === "checkbox") {
                        td.className = "v4-grid-cell" + hlClass;
                        td.contentEditable = "false";
                        td.innerHTML = '<input type="checkbox">';
                    } else if (col.type === "action") {
                        td.className = "v4-grid-cell" + hlClass;
                        td.contentEditable = "false";
                        td.innerHTML = getCellContentForType("action", rIdx, col, false, true, isStdV2);
                    } else if (col.type === "delete") {
                        td.className = "v4-grid-cell" + hlClass;
                        td.contentEditable = "false";
                        td.innerHTML = getCellContentForType("delete", rIdx, col, false, true, isStdV2);
                    } else if (col.type === "order") {
                        td.className = "v4-grid-cell" + hlClass;
                        td.contentEditable = "false";
                        td.innerHTML = getCellContentForType("order", rIdx, col, false, true, isStdV2);
                    } else if (col.type === "image") {
                        td.className = "v4-grid-cell" + hlClass;
                        td.contentEditable = "false";
                        td.innerHTML = getCellContentForType("image", rIdx, col, false, true, isStdV2);
                    } else if (col.type === "input") {
                        td.className = "v4-grid-cell" + hlClass;
                        td.contentEditable = "false";
                        var existingInp = td.querySelector("input.v4-grid-input");
                        var currentVal = (existingInp && isUserModified) ? existingInp.value : String(rIdx + 1);
                        var inpBorder = isStdV2 ? 'rgb(200,200,200)' : 'rgb(226,232,240)';
                        var inpFs = isStdV2 ? '13px' : '12px';
                        var inpCol = isStdV2 ? '#050505' : '#0f172a';
                        td.innerHTML = '<input type="text" class="v4-grid-input" value="' + currentVal + '" placeholder="\uC785\uB825" style="width:100%; height:26px; padding:0 8px; border:1.6px solid ' + inpBorder + '; border-radius:4px; background:#ffffff; font-size:' + inpFs + '; color:' + inpCol + '; box-sizing:border-box; text-align:inherit; outline:none; user-select:text; cursor:text;">';
                    } else {
                        td.className = "v4-grid-cell v4-editable-cell" + (isClickable ? " v4-grid-clickable-cell" : "") + hlClass;
                        td.contentEditable = "true";
                        td.style.color = isStdV2 && !isClickable ? stdTextColor : "";
                        td.style.fontWeight = "";
                        td.style.fontSize = isStdV2 ? stdFontSize : "";
                        td.innerHTML = getCellContentForType(col.type, rIdx, col, isClickable, fillMock || (prevType !== col.type), isStdV2);
                    }

                    if (!hl || !hl.enabled) {
                        if (bg && !isPrevHl) td.style.setProperty("background", bg, "important");
                    }
                    if (col.type === "status" || col.type === "badge" || col.type === "checkbox") {
                        if (color) td.style.setProperty("color", color, "important");
                        if (fontSize) td.style.setProperty("font-size", fontSize, "important");
                        if (fontFamily) td.style.setProperty("font-family", fontFamily, "important");
                    }
                }
            });
        });
        bindGridInteractiveControls(table);
    };

    var buildFreshGridHtml = function(columns, rowCount, showPagination, rowHeightVal, isZebra, totalColWidth, isStdV2) {
        var stdBorder = isStdV2 ? "1.6px solid #c8c8c8" : "1.6px solid rgb(226,232,240)";
        var stdHeadBg = isStdV2 ? "#f0f0f0" : "#f8fafc";
        var stdHeadColor = isStdV2 ? "#050505" : "#334155";
        var stdBodyColor = isStdV2 ? "#050505" : "#0f172a";
        var stdFontSize = isStdV2 ? "13px" : "12px";
        var stdZebraBg = isStdV2 ? "#fafafa" : "#f8fafc";
        var stdFooterColor = isStdV2 ? "#646464" : "#64748b";

        var colgroupHtml = "<colgroup>";
        columns.forEach(function(col) {
            var w = col.width;
            if (!w) {
                w = (col.type === "checkbox" ? "50px" : (col.type === "order" ? "70px" : (col.type === "image" ? "70px" : (col.type === "delete" ? "60px" : (col.type === "input" ? "90px" : (col.type === "number" || col.type === "action" ? "80px" : (col.type === "text" ? "200px" : "120px")))))));
            } else {
                w = w.trim();
                if (/^\\d+$/.test(w) || /^\\d*\\.\\d+$/.test(w)) {
                    w = w + "px";
                }
            }
            colgroupHtml += '<col style="width:' + w + ';">';
        });
        colgroupHtml += "</colgroup>";
        
        var headerHtml = '<tr style="height:' + rowHeightVal + ' !important; background:' + stdHeadBg + '; border-bottom:' + stdBorder + '; box-sizing:border-box;">';
        columns.forEach(function(col, index) {
            var borderRight = " border-right:" + stdBorder + ";";
            var align = getResolvedAlign(col);
            var hl = getResolvedHighlight(col);
            var hlClass = (hl && hl.enabled) ? " v4-grid-col-highlight" : "";
            var hlBg = (hl && hl.enabled) ? (hl.headerBg || hl.bg) : stdHeadBg;
            var hlShadow = (hl && hl.enabled) ? " box-shadow: inset 0 2px 0 0 " + hl.border + ", inset 2px 0 0 0 " + hl.border + ", inset -2px 0 0 0 " + hl.border + " !important;" : "";
            var badgeHtml = "";
            if (hl && hl.enabled && hl.badgeText) {
                badgeHtml = '<span class="v4-col-badge" contenteditable="false" style="background:' + hl.badgeBg + '; color:' + hl.badgeColor + ';">' + hl.badgeText + '</span>';
            }

            if (col.type === "checkbox") {
                headerHtml += '<th class="v4-grid-cell v4-grid-check-col' + hlClass + '" data-type="checkbox" data-align="center" style="display:table-cell; vertical-align:middle; text-align:center !important; height:' + rowHeightVal + ' !important;' + borderRight + hlShadow + ' box-sizing:border-box; padding:0; font-weight:normal; position:sticky; top:0; z-index:10; background:' + hlBg + ';"><input type="checkbox"></th>';
            } else {
                headerHtml += '<th class="v4-grid-cell v4-editable-cell' + hlClass + '" contenteditable="true" data-type="' + col.type + '" data-align="center" style="display:table-cell; vertical-align:middle; text-align:center !important; height:' + rowHeightVal + ' !important; padding:0 8px;' + borderRight + hlShadow + ' box-sizing:border-box; font-size:' + stdFontSize + '; font-weight:500; color:' + stdHeadColor + '; user-select:none; position:sticky; top:0; z-index:10; background:' + hlBg + ';">' + (col.name || "") + badgeHtml + "</th>";
            }
        });
        headerHtml += "</tr>";
        
        var bodyHtml = "";
        for (var i = 0; i < rowCount; i++) {
            var borderBottom = stdBorder;
            var rowBg = (!isZebra || i % 2 === 0) ? "#ffffff" : stdZebraBg;
            
            bodyHtml += '<tr style="height:' + rowHeightVal + ' !important; border-bottom:' + borderBottom + '; box-sizing:border-box; background:' + rowBg + ';">';
            
            columns.forEach(function(col, colIndex) {
                var borderRight = " border-right:" + stdBorder + ";";
                var align = getResolvedAlign(col);
                var heightStyle = " height:" + rowHeightVal + " !important; min-height:" + rowHeightVal + " !important; vertical-align:middle !important; box-sizing:border-box !important;";
                var isClickable = !!col.clickable && col.type !== "checkbox" && col.type !== "action" && col.type !== "delete" && col.type !== "image" && col.type !== "input" && col.type !== "order";
                var clickableAttr = ' data-clickable="' + (isClickable ? "true" : "false") + '"';
                var clickableClass = isClickable ? " v4-grid-clickable-cell" : "";
                var clickableStyle = isClickable ? " color:#2563eb !important; cursor:pointer !important;" : "";
                var cellContent = getCellContentForType(col.type, i, col, isClickable, true, isStdV2);

                var hl = getResolvedHighlight(col);
                var hlClass = (hl && hl.enabled) ? " v4-grid-col-highlight" : "";
                var hlBgStyle = "";
                var hlShadowStyle = "";
                if (hl && hl.enabled) {
                    hlBgStyle = " background:" + hl.bg + " !important;";
                    var shadow = (i === rowCount - 1)
                        ? "inset 0 -2px 0 0 " + hl.border + ", inset 2px 0 0 0 " + hl.border + ", inset -2px 0 0 0 " + hl.border
                        : "inset 2px 0 0 0 " + hl.border + ", inset -2px 0 0 0 " + hl.border;
                    hlShadowStyle = " box-shadow:" + shadow + " !important;";
                }
                
                if (col.type === "checkbox") {
                    bodyHtml += '<td class="v4-grid-cell' + hlClass + '" data-type="checkbox" data-align="center"' + clickableAttr + ' style="display:table-cell; vertical-align:middle; text-align:center !important;' + heightStyle + borderRight + hlBgStyle + hlShadowStyle + ' padding:0;"><input type="checkbox"></td>';
                } else if (col.type === "order" || col.type === "image" || col.type === "delete") {
                    var padZeroOr8 = (align === "center") ? "0" : "0 8px";
                    bodyHtml += '<td class="v4-grid-cell' + hlClass + '" data-type="' + col.type + '" data-align="' + align + '"' + clickableAttr + ' style="display:table-cell; vertical-align:middle; text-align:' + align + ' !important;' + heightStyle + borderRight + hlBgStyle + hlShadowStyle + ' padding:' + padZeroOr8 + ';">' + cellContent + '</td>';
                } else if (col.type === "action" || col.type === "input") {
                    bodyHtml += '<td class="v4-grid-cell' + hlClass + '" data-type="' + col.type + '" data-align="' + align + '"' + clickableAttr + ' style="display:table-cell; vertical-align:middle; text-align:' + align + ' !important;' + heightStyle + borderRight + hlBgStyle + hlShadowStyle + ' padding:0 8px;">' + cellContent + '</td>';
                } else {
                    bodyHtml += '<td class="v4-grid-cell v4-editable-cell' + clickableClass + hlClass + '" contenteditable="true" data-type="' + col.type + '" data-align="' + align + '"' + clickableAttr + ' style="display:table-cell; vertical-align:middle; text-align:' + align + " !important;" + heightStyle + " padding:0 8px;" + borderRight + hlBgStyle + hlShadowStyle + " font-size:" + stdFontSize + "; " + (isClickable ? clickableStyle : "color:" + stdBodyColor + "; font-weight:500;") + '">' + cellContent + '</td>';
                }
            });
            bodyHtml += "</tr>";
        }
        
        var displayFooter = showPagination ? "flex" : "none";
        var tableHeight = showPagination ? "calc(100% - 36px)" : "100%";
        
        var tableContainerHtml = '<div class="v4-grid-table-wrapper" style="width:100%; height:' + tableHeight + '; overflow:auto; box-sizing:border-box;">' +
                                 '<table style="width:' + totalColWidth + 'px; min-width:' + totalColWidth + 'px; table-layout:fixed; border-collapse:collapse; background:#ffffff; box-sizing:border-box;">' +
                                 colgroupHtml +
                                 "<thead>" + headerHtml + "</thead>" +
                                 '<tbody style="box-sizing:border-box;">' + bodyHtml + "</tbody>" +
                                 "</table>" +
                                 "</div>";
                                 
        var footerHtml = '<div class="v4-grid-footer" style="height:36px; padding:0 12px; display:' + displayFooter + '; align-items:center; justify-content:space-between; background:' + stdHeadBg + '; border-top:' + stdBorder + '; box-sizing:border-box; width:100%; flex-shrink:0;">' +
                         '<span style="font-size:12px; color:' + stdFooterColor + '; font-family:inherit;">1/27</span>' +
                         '<div class="v4-grid-pages" style="font-size:12px; color:' + stdFooterColor + '; cursor:pointer; font-family:inherit;">\u25C0 1 2 3 4 5 \u25B6</div>' +
                         '<span style="font-size:12px; color:' + stdFooterColor + '; font-family:inherit;">Page Size 100</span>' +
                         '</div>';
        
        return tableContainerHtml + footerHtml;
    };

    var syncGridComponentHeight = function(container, rowHeightVal, rowCount, showPagination) {
        var compEl = container.closest(".bychoi-component");
        if (compEl) {
            if (!compEl.style.height) {
                var rowHNum = parseInt(rowHeightVal) || 40;
                var headerH = 40;
                var footerH = showPagination ? 36 : 0;
                var calculatedHeight = headerH + (rowCount * rowHNum) + footerH;
                compEl.style.height = calculatedHeight + "px";
            }
            if (window.updateHandles) window.updateHandles(compEl);
        }
    };

    window.renderGrid = function(container, columns, rowCount, showPagination, rowHeight, showZebra, fillMock) {
        if (!container) return;
        
        container.setAttribute("data-columns", JSON.stringify(columns));
        container.setAttribute("data-row-count", rowCount);
        container.setAttribute("data-pagination", showPagination ? "true" : "false");
        if (rowHeight !== undefined) {
            container.setAttribute("data-row-height", rowHeight);
        }
        if (showZebra !== undefined) {
            container.setAttribute("data-zebra", showZebra ? "true" : "false");
        }
        var rowHeightVal = container.getAttribute("data-row-height") || "40px";
        if (/^\\d+$/.test(String(rowHeightVal).trim())) {
            rowHeightVal = String(rowHeightVal).trim() + "px";
        }
        var isZebra = container.getAttribute("data-zebra") === "true";

        var totalColWidth = 0;
        columns.forEach(function(col) {
            var w = col.width;
            var fallbackW = (col.type === "checkbox" ? 50 : (col.type === "order" ? 70 : (col.type === "image" ? 70 : (col.type === "delete" ? 60 : (col.type === "input" ? 90 : (col.type === "number" || col.type === "action" ? 80 : (col.type === "text" ? 200 : 120)))))));
            if (!w) {
                w = fallbackW;
            } else {
                w = parseInt(w) || fallbackW;
            }
            totalColWidth += w;
        });

        var isStdV2 = !!(container.getAttribute("data-v4-std") === "2" || (container.closest && container.closest('[data-v4-std="2"]')));
        var table = container.querySelector("table");
        if (table) {
            table.style.setProperty("height", "auto", "important");
            table.style.setProperty("width", totalColWidth + "px", "important");
            table.style.setProperty("min-width", totalColWidth + "px", "important");
            table.style.setProperty("table-layout", "fixed", "important");

            updateGridColgroup(table, columns);
            updateGridThead(table, columns, rowHeightVal, isStdV2);
            updateGridTbody(table, columns, rowCount, rowHeightVal, isZebra, fillMock, isStdV2);
            
            var footer = container.querySelector(".v4-grid-footer");
            if (footer) {
                footer.style.display = showPagination ? "flex" : "none";
                if (isStdV2) {
                    footer.style.background = "#f0f0f0";
                    footer.style.borderTop = "1.6px solid #c8c8c8";
                }
            }
            var wrapper = container.querySelector(".v4-grid-table-wrapper");
            if (wrapper) {
                wrapper.style.height = showPagination ? "calc(100% - 36px)" : "100%";
            }
            
            bindTableCheckboxInteractions(table);
            bindGridInteractiveControls(table);
            syncGridComponentHeight(container, rowHeightVal, rowCount, showPagination);
            return;
        }

        // Fresh Container Builder
        container.innerHTML = buildFreshGridHtml(columns, rowCount, showPagination, rowHeightVal, isZebra, totalColWidth, isStdV2);

        var renderedTable = container.querySelector("table");
        if (renderedTable) {
            bindTableCheckboxInteractions(renderedTable);
            bindGridInteractiveControls(renderedTable);
            var allThs = Array.from(renderedTable.querySelectorAll("thead th"));
            allThs.forEach(function(th, idx) {
                bindGridCellEvents(th, true, idx);
            });
            var allTds = Array.from(renderedTable.querySelectorAll("tbody td"));
            allTds.forEach(function(td, idx) {
                bindGridCellEvents(td, false, idx % columns.length);
            });
        }

        syncGridComponentHeight(container, rowHeightVal, rowCount, showPagination);
    };

    var PRESETS = {
        standard: [
            { name: "", type: "checkbox", width: "60px", align: "center" },
            { name: "\uBC88\uD638", type: "number", width: "80px", align: "center" },
            { name: "\uD56d\uBAA9\uBA85", type: "text", width: "460px", align: "center" }
        ],
        product: [
            { name: "", type: "checkbox", width: "50px", align: "center" },
            { name: "\uC0C1\uD488\uCF54\uB4DC", type: "number", width: "100px", align: "center" },
            { name: "\uC0C1\uD488\uBA85", type: "text", width: "260px", align: "left", clickable: true },
            { name: "\uCE74\uD14C\uACE0\uB9AC", type: "text", width: "120px", align: "left" },
            { name: "\uD310\uB9E4\uAC00", type: "currency", width: "120px", align: "right" },
            { name: "\uC804\uC2DC\uC0C1\uD0DC", type: "status", width: "100px", align: "center" },
            { name: "\uAD00\uB9AC", type: "action", width: "90px", align: "center" }
        ],
        order: [
            { name: "", type: "checkbox", width: "50px", align: "center" },
            { name: "\uC8FC\uBB38\uBC88\uD638", type: "text", width: "150px", align: "center", clickable: true },
            { name: "\uC8FC\uBB38\uC77C\uC2DC", type: "datetime", width: "160px", align: "center" },
            { name: "\uC8FC\uBB38\uC790", type: "author", width: "100px", align: "left" },
            { name: "\uACB0\uC81C\uAE08\uC561", type: "currency", width: "130px", align: "right" },
            { name: "\uC8FC\uBB38\uC0C1\uD0DC", type: "status", width: "110px", align: "center" },
            { name: "\uAD00\uB9AC", type: "action", width: "90px", align: "center" }
        ],
        user: [
            { name: "", type: "checkbox", width: "50px", align: "center" },
            { name: "\uD68C\uC680\uBC88\uD638", type: "number", width: "90px", align: "right" },
            { name: "\uD68C\uC680\uBA85", type: "author", width: "120px", align: "left", clickable: true },
            { name: "\uAC00\uC785\uC77C\uC2DC", type: "datetime", width: "160px", align: "center" },
            { name: "\uD68C\uC680\uB4F1\uAE09", type: "badge", width: "100px", align: "center" },
            { name: "\uACC4\uC815\uC0C1\uD0DC", type: "status", width: "100px", align: "center" },
            { name: "\uAD00\uB9AC", type: "action", width: "90px", align: "center" }
        ]
    };

    var initExistingGridEvents = function() {
        document.querySelectorAll(".v4-grid-container").forEach(function(container) {
            var isStdV2 = !!(container.getAttribute("data-v4-std") === "2" || (container.closest && container.closest('[data-v4-std="2"]')));
            var table = container.querySelector("table");
            if (table) {
                bindTableCheckboxInteractions(table);
                bindGridInteractiveControls(table);
                var allThs = Array.from(table.querySelectorAll("thead th"));
                allThs.forEach(function(th, idx) {
                    if (isStdV2) {
                        th.style.setProperty("text-align", "center", "important");
                        th.setAttribute("data-align", "center");
                    }
                    bindGridCellEvents(th, true, idx);
                });
                var allTds = Array.from(table.querySelectorAll("tbody td"));
                var colCount = allThs.length || 1;
                allTds.forEach(function(td, idx) {
                    bindGridCellEvents(td, false, idx % colCount);
                });
            }
        });
    };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initExistingGridEvents);
    } else {
        initExistingGridEvents();
    }

    window.v4MessageHandlers = window.v4MessageHandlers || {};
    window.v4MessageHandlers["BYCHOI_UPDATE_GRID_PROPERTIES"] = function(d) {
        var s = null;
        if (d && d.id) {
            var el = document.getElementById(d.id);
            if (el) {
                s = el.closest(".bychoi-component") || el;
            }
        }
        if (!s) {
            s = document.querySelector(".bychoi-component.selected") || 
                (document.querySelector(".selected-cell") ? document.querySelector(".selected-cell").closest(".bychoi-component") : null);
        }
        if (!s) return;
        var container = s.classList.contains("v4-grid-container") ? s : (s.querySelector(".v4-grid-container") || s.closest(".v4-grid-container"));
        if (!container) return;
        var comp = container.closest(".bychoi-component") || s;

        if (window.V4UndoManager) window.V4UndoManager.saveState();
        
        var currentCols = [];
        var rawCols = container.getAttribute("data-columns");
        if (rawCols) {
            try {
                currentCols = JSON.parse(rawCols);
            } catch(e) {}
        }
        if (!currentCols || currentCols.length === 0) {
            currentCols = PRESETS.standard;
        }

        var fillMock = false;
        if (d.preset && PRESETS[d.preset]) {
            currentCols = JSON.parse(JSON.stringify(PRESETS[d.preset]));
            if (d.preset !== "standard") {
                fillMock = true;
            }
        }
        if (d.fillMock !== undefined) {
            fillMock = !!d.fillMock;
        }
        
        var rawRowCount = container.getAttribute("data-row-count");
        var rowCount = (rawRowCount !== null && rawRowCount !== "") ? parseInt(rawRowCount, 10) : 5;
        if (isNaN(rowCount)) rowCount = 5;
        var showPagination = container.getAttribute("data-pagination") !== "false";
        var showZebra = container.getAttribute("data-zebra") === "true";
        
        if (d.columns !== undefined) {
            currentCols = d.columns;
        }
        if (d.headers !== undefined) {
            d.headers.forEach(function(headerText, index) {
                if (currentCols[index]) {
                    currentCols[index].name = headerText;
                }
            });
        }
        if (d.rowCount !== undefined) {
            var parsedRowCount = parseInt(d.rowCount, 10);
            rowCount = isNaN(parsedRowCount) ? 5 : Math.min(20, Math.max(0, parsedRowCount));
        }
        if (d.pagination !== undefined) {
            showPagination = !!d.pagination;
        }
        if (d.zebra !== undefined) {
            showZebra = !!d.zebra;
        }
        if (d.bg !== undefined) {
            container.style.backgroundColor = d.bg;
        }
        if (d.border !== undefined) {
            container.style.borderColor = d.border;
        }
        if (d.width !== undefined) {
            comp.style.setProperty("width", d.width + "px", "important");
            if (window.updateHandles) window.updateHandles(comp);
        }
        if (d.height !== undefined) {
            comp.style.setProperty("height", d.height + "px", "important");
            if (window.updateHandles) window.updateHandles(comp);
        }
        
        var targetRowHeight = d.rowHeight;
        if (targetRowHeight !== undefined) {
            container.setAttribute("data-row-height", targetRowHeight);
        } else {
            targetRowHeight = container.getAttribute("data-row-height");
        }

        if (typeof d.deleteColumn === "number") {
            var delIdx = d.deleteColumn;
            var tblDel = container.querySelector("table");
            if (tblDel) {
                var colgrpDel = tblDel.querySelector("colgroup");
                if (colgrpDel && colgrpDel.children[delIdx]) colgrpDel.removeChild(colgrpDel.children[delIdx]);
                var thdDel = tblDel.querySelector("thead tr");
                if (thdDel && thdDel.children[delIdx]) thdDel.removeChild(thdDel.children[delIdx]);
                var tbdDel = tblDel.querySelector("tbody");
                if (tbdDel) {
                    var rwsDel = Array.from(tbdDel.querySelectorAll("tr"));
                    rwsDel.forEach(function(rw) {
                        if (rw.children[delIdx]) rw.removeChild(rw.children[delIdx]);
                    });
                }
            }
        }

        if (d.moveColumn && typeof d.moveColumn.from === "number" && typeof d.moveColumn.to === "number") {
            var fromIdx = d.moveColumn.from;
            var toIdx = d.moveColumn.to;
            var tbl = container.querySelector("table");
            if (tbl) {
                var reorderChildren = function(parent) {
                    if (!parent) return;
                    var oldChildren = Array.from(parent.children);
                    if (fromIdx < 0 || toIdx < 0 || fromIdx >= oldChildren.length || toIdx >= oldChildren.length) return;
                    var targetOrder = [];
                    for (var i = 0; i < oldChildren.length; i++) targetOrder.push(i);
                    var temp = targetOrder[fromIdx];
                    targetOrder[fromIdx] = targetOrder[toIdx];
                    targetOrder[toIdx] = temp;
                    targetOrder.forEach(function(idx) {
                        if (oldChildren[idx]) parent.appendChild(oldChildren[idx]);
                    });
                };
                var colgrp = tbl.querySelector("colgroup");
                if (colgrp) reorderChildren(colgrp);
                var thd = tbl.querySelector("thead tr");
                if (thd) reorderChildren(thd);
                var tbd = tbl.querySelector("tbody");
                if (tbd) {
                    var rws = Array.from(tbd.querySelectorAll("tr"));
                    rws.forEach(function(rw) {
                        reorderChildren(rw);
                    });
                }
            }
        }

        if (window.renderGrid) {
            window.renderGrid(container, currentCols, rowCount, showPagination, targetRowHeight, showZebra, fillMock);
        }
        
        if (typeof window.enforceDesignSystem === "function") window.enforceDesignSystem();
        if (typeof window.markDirty === "function") window.markDirty();
        
        if (typeof window._getCompStyles === "function" && window.parent) {
            window.parent.postMessage(Object.assign({
                type: "BYCHOI_COMP_SELECTED"
            }, window._getCompStyles(comp)), "*");
        }
    };
})();
`;

