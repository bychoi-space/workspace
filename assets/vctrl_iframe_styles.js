// --- Core CSS Constants for V4 Iframe Injection ---
window.v4Styles = `
:root { 
    --v4-primary: #6366f1; 
    --v4-accent: #00e5ff; 
    --v4-bg-dark: #0f172a; 
    --v4-panel-bg: rgba(30, 41, 59, 0.7); 
    --v4-border: rgba(255, 255, 255, 0.15); 
    --v4-text-main: #ffffff; 
    --v4-text-dim: #94a3b8;
    --v4-text-color: #0f172a;
    --v4-font-size: 12px;
    --v4-font-weight: 400;
    --v4-font-family: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif;
    --v4-placeholder-color: #94a3b8;
}
body, .page, .bychoi-component { 
    -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none; 
    font-family: var(--v4-font-family) !important; 
    -webkit-font-smoothing: subpixel-antialiased !important; 
    text-rendering: geometricPrecision !important; 
    font-synthesis: none;
}
.bychoi-component img {
    -webkit-user-drag: none;
    -khtml-user-drag: none;
    -moz-user-drag: none;
    -o-user-drag: none;
    user-drag: none;
    pointer-events: auto;
}
.v4-editable-cell, [contenteditable="true"] { 
    -webkit-user-select: text; -moz-user-select: text; -ms-user-select: text; user-select: text; 
    font-family: inherit !important; 
    -webkit-font-smoothing: subpixel-antialiased !important; 
    text-rendering: geometricPrecision !important; 
    font-synthesis: none;
}
.bychoi-component { 
    position: absolute; cursor: pointer;
    box-sizing: border-box; z-index: 100;
}
html[data-v4-present-mode="true"] .bychoi-component:not(.pin-marker):not([data-link-url]) {
    cursor: default !important;
}
html[data-v4-present-mode="true"] .bychoi-component:not(.pin-marker):not([data-link-url]) * {
    cursor: default !important;
}
html[data-v4-present-mode="true"] .bychoi-component[data-link-url]:not([data-link-url=""]),
html[data-v4-present-mode="true"] .bychoi-component[data-link-url]:not([data-link-url=""]) *,
html[data-ctrl-down="true"] .bychoi-component[data-link-url]:not([data-link-url=""]),
html[data-ctrl-down="true"] .bychoi-component[data-link-url]:not([data-link-url=""]) * {
    cursor: pointer !important;
}
html[data-v4-present-mode="true"] .bychoi-component[data-link-url]:not([data-link-url=""]) {
    transition: filter 0.15s ease;
}
html[data-v4-present-mode="true"] .bychoi-component[data-link-url]:not([data-link-url=""]):hover {
    filter: brightness(0.97);
}
.bychoi-component:not([data-scroll-fixed]) {
    transform: none !important; /* Kill legacy centering drift */
}
.bychoi-component[data-scroll-fixed="top"],
.bychoi-component[data-scroll-fixed="bottom"],
.bychoi-component[data-scroll-fixed="custom"],
.bychoi-component[data-scroll-fixed="floating"],
.bychoi-component[data-scroll-fixed="sticky"],
.bychoi-component[data-scroll-fixed="sticky-bottom"],
.bychoi-group[data-scroll-fixed="top"],
.bychoi-group[data-scroll-fixed="bottom"],
.bychoi-group[data-scroll-fixed="custom"],
.bychoi-group[data-scroll-fixed="floating"],
.bychoi-group[data-scroll-fixed="sticky"],
.bychoi-group[data-scroll-fixed="sticky-bottom"] {
    z-index: 100000;
    will-change: transform;
}
.bychoi-component.selected { outline: 2px solid #6366f1; }
.bychoi-component.bychoi-group.selected { outline: 2px solid #10b981 !important; }
.bychoi-component[data-scroll-fixed].selected::after,
.bychoi-group[data-scroll-fixed].selected::after {
    position: absolute;
    right: 0;
    background: #00e5ff;
    color: #0f172a;
    font-size: 9px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 3px;
    pointer-events: none;
    z-index: 35000;
    letter-spacing: -0.2px;
    box-shadow: 0 2px 6px rgba(0, 229, 255, 0.4);
}
.bychoi-component[data-scroll-fixed="top"].selected::after,
.bychoi-group[data-scroll-fixed="top"].selected::after {
    content: 'PIN TOP';
    top: -18px;
}
.bychoi-component[data-scroll-fixed="bottom"].selected::after,
.bychoi-group[data-scroll-fixed="bottom"].selected::after {
    content: 'PIN BOTTOM';
    top: -18px;
}
.bychoi-component[data-scroll-fixed="custom"].selected::after,
.bychoi-component[data-scroll-fixed="floating"].selected::after,
.bychoi-group[data-scroll-fixed="custom"].selected::after,
.bychoi-group[data-scroll-fixed="floating"].selected::after {
    content: 'FLOATING';
    top: -18px;
}
.bychoi-component[data-scroll-fixed="sticky"].selected::after,
.bychoi-group[data-scroll-fixed="sticky"].selected::after {
    content: 'STICKY';
    top: -18px;
}
.bychoi-component[data-scroll-fixed="sticky-bottom"].selected::after,
.bychoi-group[data-scroll-fixed="sticky-bottom"].selected::after {
    content: 'STICKY BOTTOM';
    top: -18px;
}
/* --- Scroll Pin Divider Separation Lines (Zero-Reflow Box-Shadow, Active When Pinned) --- */
.bychoi-component[data-scroll-divider="bottom"][data-scroll-divider-active="true"],
.bychoi-group[data-scroll-divider="bottom"][data-scroll-divider-active="true"] {
    box-shadow: 0 1px 0 0 #e2e8f0 !important;
}
.bychoi-component[data-scroll-divider="top"][data-scroll-divider-active="true"],
.bychoi-group[data-scroll-divider="top"][data-scroll-divider-active="true"] {
    box-shadow: 0 -1px 0 0 #e2e8f0 !important;
}
/* --- Legacy Handle Safety Nullification --- */
.bychoi-drag-handle,
.bychoi-resizer { 
    display: none !important; 
    opacity: 0 !important; 
    visibility: hidden !important; 
    pointer-events: none !important; 
}
.bychoi-component .bychoi-component .bychoi-delete-trigger,
.bychoi-in-group .bychoi-delete-trigger,
.pin-marker > .bychoi-delete-trigger,
.pin-marker > .bychoi-connector-port { display: none !important; }
.bychoi-delete-trigger { position: absolute; top: -12px; right: -12px; width: 24px; height: 24px; background: #ef4444; color: #fff; border-radius: 50%; display: none !important; align-items: center; justify-content: center; cursor: pointer; border: 2px solid #fff; z-index: 330000; font-size: 14px; font-weight: bold; }
.bychoi-component:hover .bychoi-delete-trigger, .bychoi-component.selected .bychoi-delete-trigger { display: none !important; }
.v4-premium-table { table-layout: fixed; border-collapse: collapse; border: 1.6px solid #cbd5e1 !important; font-family: inherit; }
.v4-premium-table th { padding: 14px 16px; text-align: left; border: 1.6px solid #cbd5e1 !important; font-weight: 400; font-size: 12px; color: var(--v4-text-color, #0f172a); white-space: nowrap; }
.v4-grid-table-wrapper { width: 100% !important; overflow-x: auto !important; overflow-y: auto !important; box-sizing: border-box !important; }
.v4-grid-container table { table-layout: fixed !important; border-collapse: collapse !important; box-sizing: border-box !important; }
.v4-grid-table-wrapper::-webkit-scrollbar { width: 6px; height: 6px; }
.v4-grid-table-wrapper::-webkit-scrollbar-track { background: #f1f5f9; }
.v4-grid-table-wrapper::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
.v4-grid-table-wrapper::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
.v4-grid-container table th, .v4-grid-container table td { border-right: 1.6px solid rgb(226, 232, 240) !important; line-height: 1.2 !important; padding: 0 8px !important; vertical-align: middle !important; box-sizing: border-box !important; }
.v4-grid-container table td[data-type="checkbox"], .v4-grid-container table th[data-type="checkbox"], .v4-grid-container table td.v4-grid-check-col, .v4-grid-container table th.v4-grid-check-col { padding: 0 !important; text-align: center !important; }
.v4-grid-container table td[data-type="checkbox"] input[type="checkbox"], .v4-grid-container table th[data-type="checkbox"] input[type="checkbox"] { width: 14px !important; height: 14px !important; margin: auto !important; vertical-align: middle !important; cursor: pointer !important; }
.v4-grid-container table td *, .v4-grid-container table th * { margin: 0 !important; padding: 0 !important; line-height: inherit !important; }
.v4-grid-container table tr { border-bottom: 1.6px solid rgb(226, 232, 240) !important; transition: background-color 0.15s ease !important; }
.v4-grid-container[data-zebra="true"] table tbody tr:nth-child(even) { background-color: #f8fafc !important; }
.v4-grid-container table tbody tr:hover { background-color: rgba(241, 245, 249, 0.7) !important; }
.v4-grid-container table tbody tr.v4-grid-row-selected { background-color: rgba(239, 246, 255, 0.9) !important; }
.v4-grid-container td.v4-grid-cell { font-size: 12px !important; font-family: inherit !important; color: var(--v4-text-color, #0f172a) !important; font-weight: 400 !important; }
.v4-grid-container table td[data-clickable="true"], .v4-grid-container table td.v4-grid-clickable-cell { color: #2563eb !important; cursor: pointer !important; }
.v4-grid-container table td[data-clickable="true"]:hover, .v4-grid-container table td.v4-grid-clickable-cell:hover { color: #1d4ed8 !important; text-decoration: underline !important; }
.v4-grid-container table td[data-clickable="true"] *, .v4-grid-container table td.v4-grid-clickable-cell * { cursor: pointer !important; }
.v4-grid-container th.v4-grid-cell { font-size: 12px !important; font-family: inherit !important; color: var(--v4-text-color, #0f172a) !important; font-weight: 400 !important; position: sticky !important; top: 0 !important; z-index: 10 !important; background: #f8fafc !important; }
.v4-grid-action-btn { display: inline-flex !important; align-items: center !important; justify-content: center !important; padding: 2px 8px !important; border-radius: 12px !important; font-size: 11px !important; border: 1.2px solid rgb(203, 213, 225) !important; background: #ffffff !important; cursor: pointer !important; color: #334155 !important; font-family: inherit !important; line-height: 1.2 !important; box-sizing: border-box !important; }
.v4-grid-action-btn:hover { background: #f1f5f9 !important; border-color: #94a3b8 !important; }
.v4-grid-action-btn.danger { border-color: #fecaca !important; background: #fef2f2 !important; color: #ef4444 !important; }
.v4-grid-action-btn.danger:hover { background: #fee2e2 !important; border-color: #f87171 !important; color: #dc2626 !important; }
.v4-grid-delete-box-btn { width: 24px !important; height: 24px !important; min-width: 24px !important; padding: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; border-radius: 4px !important; font-size: 15px !important; font-weight: 700 !important; border: 1.2px solid #fecaca !important; background: #ffffff !important; color: #ef4444 !important; cursor: pointer !important; line-height: 1 !important; box-sizing: border-box !important; transition: all 0.15s ease !important; }
.v4-grid-delete-box-btn:hover { background: #fee2e2 !important; border-color: #f87171 !important; color: #dc2626 !important; }
.v4-grid-order-group { display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important; vertical-align: middle !important; }
.v4-grid-order-btn { width: 22px !important; height: 22px !important; padding: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; border-radius: 4px !important; font-size: 9px !important; border: 1px solid #cbd5e1 !important; background: #ffffff !important; color: #475569 !important; cursor: pointer !important; line-height: 1 !important; box-sizing: border-box !important; transition: all 0.15s ease !important; user-select: none !important; }
.v4-grid-order-btn:hover { background: #f1f5f9 !important; border-color: #94a3b8 !important; color: #0f172a !important; }
.v4-grid-input { width: 100% !important; height: 26px !important; padding: 0 8px !important; border: 1.6px solid rgb(226, 232, 240) !important; border-radius: 4px !important; background: #ffffff !important; font-size: 12px !important; color: #0f172a !important; box-sizing: border-box !important; text-align: inherit !important; outline: none !important; font-family: inherit !important; user-select: text !important; pointer-events: auto !important; cursor: text !important; transition: border-color 0.15s ease, box-shadow 0.15s ease !important; }
.v4-grid-input:focus { border-color: #6e56cf !important; box-shadow: 0 0 0 2px rgba(110, 86, 207, 0.15) !important; }
.v4-grid-image-box { width: 32px !important; height: 32px !important; margin: 0 auto !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; vertical-align: middle !important; background: #f1f5f9 !important; border: 1px solid #e2e8f0 !important; border-radius: 6px !important; overflow: hidden !important; pointer-events: none !important; box-sizing: border-box !important; }
.v4-grid-badge { display: inline-block !important; padding: 2px 6px !important; border-radius: 4px !important; font-size: 11px !important; font-weight: 600 !important; line-height: 1.2 !important; }
.v4-col-badge { display: inline-block !important; font-size: 9px !important; font-weight: 700 !important; line-height: 1 !important; padding: 2px 5px !important; border-radius: 3px !important; margin-left: 4px !important; vertical-align: middle !important; letter-spacing: 0.5px !important; pointer-events: none !important; user-select: none !important; }
.v4-grid-container table th.v4-grid-col-highlight { z-index: 11 !important; }
.v4-grid-container table td.v4-grid-col-highlight { position: relative !important; }
.v4-shape { position: relative; border-width: 1.6px !important; border-style: solid !important; border-color: rgb(200, 200, 200); transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; background: rgb(255, 255, 255); color: var(--v4-text-color, #0f172a); font-size: 12px; font-weight: 400; font-family: inherit; }
.v4-shape-text-content, .v4-shape-text-overlay, .v4-shape .v4-editable-cell { padding-top: var(--v4-shape-pad-top, 5px) !important; padding-right: var(--v4-shape-pad-right, 10px) !important; padding-bottom: var(--v4-shape-pad-bottom, 5px) !important; padding-left: var(--v4-shape-pad-left, 10px) !important; padding: var(--v4-shape-pad-top, 5px) var(--v4-shape-pad-right, 10px) var(--v4-shape-pad-bottom, 5px) var(--v4-shape-pad-left, 10px) !important; margin: 0 !important; display: flex !important; align-items: center !important; justify-content: center !important; text-align: center !important; box-sizing: border-box !important; flex-direction: column !important; }
.v4-shape-rect > .v4-editable-cell, .v4-shape-circle > .v4-editable-cell, .v4-shape-pattern-grid > .v4-editable-cell, .v4-shape-wave > .v4-editable-cell, .v4-shape-webpage > .v4-editable-cell, .v4-shape > .v4-shape-text-content { width: 100% !important; height: 100% !important; }
.v4-shape-webpage { border-radius: 8px; display: flex !important; flex-direction: column !important; align-items: stretch !important; justify-content: flex-start !important; }
.v4-shape-webpage .v4-webpage-header { width: 100% !important; height: 26px !important; min-height: 26px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; padding: 0 10px !important; box-sizing: border-box !important; flex-shrink: 0 !important; pointer-events: none !important; user-select: none !important; }
.v4-shape-webpage .v4-webpage-url-bar { flex: 1 !important; max-width: 55% !important; height: 12px !important; border-radius: 6px !important; background: rgba(0, 0, 0, 0.05) !important; border: 1px solid rgba(0, 0, 0, 0.04) !important; margin: 0 auto !important; }
.v4-shape-webpage > .v4-editable-cell { flex: 1 1 auto !important; width: 100% !important; height: calc(100% - 26px) !important; }
.v4-shape-diamond > .v4-editable-cell, .v4-shape-diamond > .v4-shape-text-overlay { width: 60% !important; height: 60% !important; }
.v4-shape-arrow > .v4-editable-cell, .v4-shape-arrow > .v4-shape-text-overlay { width: 50% !important; height: 40% !important; }
.v4-shape-triangle > .v4-editable-cell, .v4-shape-triangle > .v4-shape-text-overlay { width: 100% !important; height: 60% !important; }
.v4-shape-text-content p:not([style*="line-height"]), .v4-shape-text-overlay p:not([style*="line-height"]), .v4-shape .v4-editable-cell p:not([style*="line-height"]) { margin: 0 !important; padding: 0 !important; line-height: 1 !important; text-align: inherit !important; display: block !important; width: 100% !important; transform: translateY(var(--v4-text-adjust-y, 0px)) !important; word-break: break-word !important; }
.v4-shape-text-content p[style*="line-height"], .v4-shape-text-overlay p[style*="line-height"], .v4-shape .v4-editable-cell p[style*="line-height"] { margin: 0 !important; padding: 0 !important; text-align: inherit !important; display: block !important; width: 100% !important; transform: translateY(var(--v4-text-adjust-y, 0px)) !important; word-break: break-word !important; }
.v4-shape-text-content span:not([style*="line-height"]), .v4-shape-text-overlay span:not([style*="line-height"]), .v4-shape .v4-editable-cell span:not([style*="line-height"]) { line-height: inherit !important; display: inline-block !important; }
.v4-shape-text-content .ql-container { border: none !important; padding: 0 !important; margin: 0 !important; height: 100% !important; width: 100% !important; display: flex !important; align-items: center !important; justify-content: center !important; }
.v4-shape-text-content .ql-editor { padding: 0 !important; margin: 0 !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; text-align: center !important; min-height: unset !important; height: 100% !important; width: 100% !important; line-height: 1 !important; }
.bychoi-component .v4-editable-cell { line-height: 1 !important; }
.v4-editable-cell:focus { outline: 2px solid #6366f1; }
th.v4-editable-cell:focus, td.v4-editable-cell:focus { outline-offset: -2px !important; }
:not(th):not(td).v4-editable-cell:focus { background: rgba(99, 102, 241, 0.05) !important; }
.selected-cell:not(.v4-ia-tree-table td):not(.v4-ia-tree-table th) {
    outline: 1.6px dashed #6366f1 !important;
    outline-offset: -1.6px !important;
    background-color: rgba(99, 102, 241, 0.08) !important;
}
.bychoi-icon { 
    width: 100%; height: 100%; 
    display: inline-block; 
    pointer-events: none; 
}
.v4-logo-img { width: 100%; height: 100%; object-fit: contain; pointer-events: none; display: block; }
img.bychoi-icon { width: 100%; height: 100%; padding: 8px; box-sizing: border-box; object-fit: contain; }
.v4-shape-triangle, .v4-directional-shape { transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important; transform-origin: center center !important; }
.v4-shape-triangle { clip-path: none !important; border: none !important; }
.v4-shape-arrow { transform: none !important; border: none !important; width: 100% !important; height: 100% !important; }
.v4-shape-arrow svg { width: 100% !important; height: 100% !important; display: block !important; }
.v4-shape-triangle[data-direction="up"], .v4-directional-shape[data-direction="up"] { transform: rotate(0deg) !important; }
.v4-shape-triangle[data-direction="right"], .v4-directional-shape[data-direction="right"] { transform: rotate(90deg) !important; }
.v4-shape-triangle[data-direction="down"], .v4-directional-shape[data-direction="down"] { transform: rotate(180deg) !important; }
.v4-shape-triangle[data-direction="left"], .v4-directional-shape[data-direction="left"] { transform: rotate(270deg) !important; }

/* Counter-rotate text elements to keep them horizontal and clean */
.v4-shape-triangle .v4-editable-cell, .v4-shape-triangle .v4-shape-text-overlay,
.v4-directional-shape .v4-editable-cell, .v4-directional-shape .v4-shape-text-overlay { transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important; transform-origin: center center !important; }

.v4-shape-triangle[data-direction="up"] .v4-editable-cell, .v4-shape-triangle[data-direction="up"] .v4-shape-text-overlay,
.v4-directional-shape[data-direction="up"] .v4-editable-cell, .v4-directional-shape[data-direction="up"] .v4-shape-text-overlay { transform: rotate(0deg) !important; }

.v4-shape-triangle[data-direction="right"] .v4-editable-cell, .v4-shape-triangle[data-direction="right"] .v4-shape-text-overlay,
.v4-directional-shape[data-direction="right"] .v4-editable-cell, .v4-directional-shape[data-direction="right"] .v4-shape-text-overlay { transform: rotate(-90deg) !important; }

.v4-shape-triangle[data-direction="down"] .v4-editable-cell, .v4-shape-triangle[data-direction="down"] .v4-shape-text-overlay,
.v4-directional-shape[data-direction="down"] .v4-editable-cell, .v4-directional-shape[data-direction="down"] .v4-shape-text-overlay { transform: rotate(-180deg) !important; }

.v4-shape-triangle[data-direction="left"] .v4-editable-cell, .v4-shape-triangle[data-direction="left"] .v4-shape-text-overlay,
.v4-directional-shape[data-direction="left"] .v4-editable-cell, .v4-directional-shape[data-direction="left"] .v4-shape-text-overlay { transform: rotate(-270deg) !important; }
.v4-shape-diamond { border: none !important; }
.v4-shape-wave { border: none !important; }
.v4-shape-line { position: relative; border: none !important; background: transparent !important; overflow: visible !important; }
.v4-shape-line svg { width: 100% !important; height: 100% !important; overflow: visible !important; pointer-events: none !important; }
html:not([data-v4-present-mode="true"]) .v4-shape-line::before {
    content: "";
    position: absolute;
    background: transparent;
    cursor: pointer;
}
html:not([data-v4-present-mode="true"]) .v4-shape-line:not([data-line-dir="vertical"])::before {
    top: -8px;
    bottom: -8px;
    left: -2px;
    right: -2px;
}
html:not([data-v4-present-mode="true"]) .v4-shape-line[data-line-dir="vertical"]::before {
    left: -8px;
    right: -8px;
    top: -2px;
    bottom: -2px;
}
.v4-shape-pattern-grid { 
    background-color: #ffffff !important; 
    background-image: 
        linear-gradient(45deg, rgba(0, 0, 0, 0.08) 25%, transparent 25%, transparent 75%, rgba(0, 0, 0, 0.08) 75%, rgba(0, 0, 0, 0.08)), 
        linear-gradient(-45deg, rgba(0, 0, 0, 0.08) 25%, transparent 25%, transparent 75%, rgba(0, 0, 0, 0.08) 75%, rgba(0, 0, 0, 0.08)) !important; 
    background-size: 12px 12px !important; 
    border-radius: 0px; 
    overflow: hidden !important;
}
/* Reset background for new SVG/Custom atoms to prevent sprite leakage */
svg.bychoi-icon, div.v4-checkbox.bychoi-icon, div.v4-radio.bychoi-icon { background-image: none !important; }
/* Slim Line Icon Standard (stroke-width 1.2) */
svg.bychoi-icon:not(.v4-logo-img),
svg.bychoi-icon:not(.v4-logo-img) path,
svg.bychoi-icon:not(.v4-logo-img) circle,
svg.bychoi-icon:not(.v4-logo-img) rect,
svg.bychoi-icon:not(.v4-logo-img) line,
svg.bychoi-icon:not(.v4-logo-img) polyline,
svg.bychoi-icon:not(.v4-logo-img) polygon,
.v4-searchbar-icon-wrap svg,
.v4-searchbar-icon-wrap svg * {
    stroke-width: 1.2 !important;
}
.v4-searchbar-text:empty::before {
    content: attr(data-placeholder);
    color: #94a3b8 !important;
    pointer-events: none;
    display: block;
}

/* --- Tab Atom Component Styles --- */
.v4-tab-container {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: row;
    background: #ffffff;
    border: 1.6px solid rgb(226, 232, 240) !important;
    border-radius: 8px;
    overflow: hidden;
    box-sizing: border-box;
}
.v4-tab-item {
    flex: 1 1 0;
    min-width: 0;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    cursor: pointer;
    box-sizing: border-box;
    border-right: 1.6px solid rgb(226, 232, 240);
    background: #f8fafc;
    transition: background-color 0.15s ease;
    padding: 0 8px;
    user-select: none;
}
.v4-tab-item:last-child {
    border-right: none !important;
}
.v4-tab-item:hover:not(.active) {
    background: #f1f5f9;
}
.v4-tab-item.active {
    background: #ffffff;
}
.v4-tab-indicator {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: #2563eb;
    display: none;
    border-radius: 2px 2px 0 0;
}
.v4-tab-item.active .v4-tab-indicator {
    display: block;
}
.v4-tab-text {
    font-size: 12px;
    font-family: inherit;
    color: #64748b;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    outline: none;
    pointer-events: auto;
}
.v4-tab-item.active .v4-tab-text {
    color: #0f172a;
    font-weight: 600;
}

/* Unified Disabled State for 11 Target Atoms (Shape BG: #c8c8c8, Text/Control: #969696, Border: #969696 / #b0b0b0) */

/* 1. Reset outer containers so background does not fill outer bounding boxes */
.v4-checkbox-container[data-disabled="true"],
.v4-radio-container[data-disabled="true"],
.v4-stepper-container[data-disabled="true"],
.v4-datepicker-container[data-disabled="true"],
.bychoi-component[data-disabled="true"] {
    background: transparent !important;
    background-color: transparent !important;
    border-color: transparent !important;
}

/* 2. Target specific atom input/shape elements for gray fill #c8c8c8 */
.v4-textbox-container[data-disabled="true"],
.v4-textarea-container[data-disabled="true"],
.v4-stepper-container[data-disabled="true"] .v4-stepper-control,
.v4-stepper-container[data-disabled="true"] .v4-stepper-dec,
.v4-stepper-container[data-disabled="true"] .v4-stepper-inc,
.v4-stepper-container[data-disabled="true"] .v4-stepper-value,
.v4-stepper-container[data-disabled="true"] .v4-stepper-action,
.v4-selectbox-header[data-disabled="true"],
.v4-selectbox-container[data-disabled="true"] .v4-selectbox-header,
.v4-fileupload-button[data-disabled="true"],
.v4-fileupload-container[data-disabled="true"] .v4-fileupload-button,
.v4-datepicker-container[data-disabled="true"] .v4-dp-fields,
.v4-datepicker-container[data-disabled="true"] .v4-dp-preset-btn,
.v4-toggle-track[data-disabled="true"],
.v4-toggle-container[data-disabled="true"] .v4-toggle-track,
.v4-accordion-container[data-disabled="true"],
.v4-checkbox[data-disabled="true"],
.v4-checkbox-container[data-disabled="true"] .v4-checkbox,
.v4-radio[data-disabled="true"],
.v4-radio-container[data-disabled="true"] .v4-radio,
.v4-searchbar-container[data-disabled="true"] {
    background-color: #c8c8c8 !important;
    background: #c8c8c8 !important;
    border-color: #969696 !important;
}

/* 3. Target text, controls, icons, dots, chevrons for dark gray #969696 */
[data-disabled="true"] .v4-checkbox-text,
[data-disabled="true"] .v4-radio-text,
[data-disabled="true"] .v4-textbox-text,
[data-disabled="true"] .v4-textbox-input,
[data-disabled="true"] .v4-textbox-placeholder,
[data-disabled="true"] .v4-textarea-text,
[data-disabled="true"] .v4-textarea-input,
[data-disabled="true"] .v4-textarea-placeholder,
[data-disabled="true"] .v4-searchbar-text,
[data-disabled="true"] .v4-stepper-value,
[data-disabled="true"] .v4-stepper-dec,
[data-disabled="true"] .v4-stepper-inc,
[data-disabled="true"] .v4-stepper-action,
[data-disabled="true"] .v4-accordion-title-text,
[data-disabled="true"] .v4-accordion-chevron,
[data-disabled="true"] .v4-accordion-item,
[data-disabled="true"] .v4-radio-dot,
[data-disabled="true"] .v4-checkbox-check,
[data-disabled="true"] .v4-toggle-knob,
[data-disabled="true"] .v4-toggle-thumb,
[data-disabled="true"] .v4-dp-date-field,
[data-disabled="true"] .v4-dp-time-field,
[data-disabled="true"] .v4-dp-separator,
[data-disabled="true"] .v4-dp-preset-btn {
    color: #969696 !important;
    border-color: #969696 !important;
}

.v4-datepicker-container[data-disabled="true"] {
    pointer-events: none !important;
    cursor: not-allowed !important;
}

[data-disabled="true"] .v4-radio-dot,
[data-disabled="true"] .v4-toggle-knob,
[data-disabled="true"] .v4-toggle-thumb {
    background-color: #969696 !important;
    background: #969696 !important;
}

[data-disabled="true"] svg,
[data-disabled="true"] svg path,
[data-disabled="true"] svg polyline,
[data-disabled="true"] svg line,
[data-disabled="true"] svg circle {
    stroke: #969696 !important;
}

[data-disabled="true"] .v4-searchbar-text:empty::before,
[data-disabled="true"] .v4-textbox-text:empty::before,
[data-disabled="true"] .v4-textarea-text:empty::before {
    color: #969696 !important;
}
.v4-textbox-container[data-disabled="true"],
.v4-textbox-container[data-disabled="true"] *,
.v4-textarea-container[data-disabled="true"],
.v4-textarea-container[data-disabled="true"] * {
    cursor: not-allowed !important;
}
.v4-selectbox-container { display: flex !important; flex-direction: column !important; box-sizing: border-box !important; position: relative !important; width: 100% !important; height: 100% !important; }
.v4-selectbox-header { width: 100% !important; flex-shrink: 0 !important; display: flex !important; align-items: center !important; justify-content: space-between !important; box-sizing: border-box !important; }
.v4-selectbox-container[data-dropdown-active="false"] .v4-selectbox-header { height: 100% !important; }
.v4-selectbox-container[data-dropdown-active="true"] .v4-selectbox-header { height: 30px !important; min-height: 30px !important; border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important; }
.v4-selectbox-container[data-dropdown-active="true"] svg { transform: rotate(180deg); }
.v4-selectbox-container[data-dropdown-active="false"] .v4-selectbox-options { display: none !important; }
.v4-selectbox-container[data-dropdown-active="true"] .v4-selectbox-options { display: block !important; }
.v4-selectbox-options { position: relative !important; top: 0 !important; left: 0 !important; right: 0 !important; background-color: var(--v4-component-bg, #ffffff) !important; border: 1.6px solid var(--v4-border-color, #cccccc) !important; border-top: none !important; border-radius: 0 0 8px 8px !important; box-sizing: border-box !important; width: 100% !important; flex: 1 !important; margin-top: 0 !important; z-index: 10 !important; overflow: hidden !important; box-shadow: 0 4px 6px rgba(0,0,0,0.05) !important; }
.v4-selectbox-option { height: 30px !important; min-height: 30px !important; max-height: 30px !important; flex-shrink: 0 !important; padding: 0 12px !important; display: flex !important; align-items: center !important; font-size: 12px !important; color: var(--v4-text-color, #0f172a) !important; border-bottom: 1.6px solid var(--v4-disabled-bg, #f3f4f6) !important; box-sizing: border-box !important; user-select: none !important; cursor: pointer !important; transition: background-color 0.15s ease !important; }
.v4-selectbox-option:hover { background-color: var(--v4-disabled-bg, #f3f4f6) !important; }
.v4-selectbox-option.active { background-color: rgba(99, 102, 241, 0.08) !important; color: var(--v4-accent-color, #4f46e5) !important; font-weight: 600 !important; }
.v4-selectbox-option.active:hover { background-color: rgba(99, 102, 241, 0.14) !important; }
.v4-selectbox-option .v4-option-check { margin-left: auto !important; color: var(--v4-accent-color, #4f46e5) !important; font-size: 13px !important; font-weight: bold !important; line-height: 1 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; }
.v4-selectbox-option:last-child { border-bottom: none !important; }
.v4-fileupload-container[data-selected="true"] .v4-fileupload-delete { display: block !important; }
.v4-fileupload-delete:hover { color: #ef4444 !important; }
.v4-fileupload-button:hover { background-color: #f9fafb !important; border-color: #babcbe !important; }

/* Text Marker Integration - Unified px Top-Left (same as shapes/atoms) */
.text-marker, .v4-text-box, .v4-text-shape { 
    position: absolute; padding: 0 !important; border-radius: 0px !important; 
    border: 1.6px solid transparent; font-size: 12px; font-weight: 400; font-family: inherit; line-height: 1.2; 
    white-space: nowrap !important; cursor: grab; pointer-events: auto; z-index: 100; 
    transition: box-shadow 0.2s, background 0.2s;
    min-width: unset; min-height: unset; background: transparent; 
    box-shadow: none; box-sizing: border-box;
    color: var(--v4-text-color, #0f172a); text-align: left;
    width: auto;
}
.text-marker .v4-editable-cell, .v4-text-box .v4-editable-cell, .v4-text-shape .v4-editable-cell { padding: var(--v4-text-shape-pad-y, 2px) 3px !important; margin: 0 !important; display: flex !important; flex-direction: column !important; align-items: center; justify-content: center; text-align: inherit; box-sizing: border-box !important; line-height: 1 !important; width: 100% !important; height: 100% !important; white-space: nowrap !important; }
.text-marker .v4-editable-cell p:not([style*="line-height"]), .v4-text-box .v4-editable-cell p:not([style*="line-height"]), .v4-text-shape .v4-editable-cell p:not([style*="line-height"]) { margin: 0 !important; padding: 0 !important; line-height: 1.2 !important; display: block !important; width: 100% !important; text-align: inherit !important; transform: translateY(var(--v4-text-adjust-y, 0px)) !important; white-space: nowrap !important; }
.text-marker .v4-editable-cell p[style*="line-height"], .v4-text-box .v4-editable-cell p[style*="line-height"], .v4-text-shape .v4-editable-cell p[style*="line-height"] { margin: 0 !important; padding: 0 !important; display: block !important; width: 100% !important; text-align: inherit !important; transform: translateY(var(--v4-text-adjust-y, 0px)) !important; white-space: nowrap !important; }
.text-marker .v4-editable-cell *, .v4-text-box .v4-editable-cell *, .v4-text-shape .v4-editable-cell * { white-space: nowrap !important; }
.text-marker:hover, .v4-text-box:hover, .v4-text-shape:hover { box-shadow: none; }
.text-marker.selected, .v4-text-box.selected, .v4-text-shape.selected { outline: 2px solid var(--v4-primary) !important; box-shadow: none; z-index: 10001; }

/* Tier 6: Dedicated Pin Layer */
.v4-pin-layer {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    pointer-events: none !important;
    z-index: 250000 !important;
}
.v4-pin-layer > .pin-marker,
.v4-pin-layer > .text-marker {
    pointer-events: auto !important;
}

/* Premium Pin Marker Styling */
.pin-marker,
.bychoi-component.pin-marker {
    position: absolute !important;
    width: 20px !important;
    height: 20px !important;
    background: linear-gradient(135deg, #ef4444, #dc2626) !important;
    color: #ffffff !important;
    border-radius: 50% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    border: 1.5px solid #ffffff !important;
    box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4) !important;
    font-family: inherit !important;
    font-weight: 500 !important;
    font-size: 12px !important;
    line-height: 1 !important;
    z-index: 200000 !important;
    cursor: grab !important;
    box-sizing: border-box !important;
    pointer-events: auto !important;
}
.pin-marker .pin-number-badge,
.bychoi-component.pin-marker .pin-number-badge {
    color: #ffffff !important;
    font-weight: 500 !important;
    font-size: 12px !important;
    font-family: inherit !important;
    line-height: 1 !important;
}
.pin-marker.selected,
.bychoi-component.pin-marker.selected {
    outline: none !important;
    box-shadow: 0 0 0 3px #ffffff, 0 0 0 5px #ef4444, 0 4px 14px rgba(239, 68, 68, 0.6) !important;
    z-index: 200005 !important;
}
.pin-marker:hover,
.bychoi-component.pin-marker:hover {
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.6) !important;
    background: linear-gradient(135deg, #f87171, #ef4444) !important;
    z-index: 200005 !important;
}
.pin-marker[data-scroll-fixed],
.bychoi-component.pin-marker[data-scroll-fixed],
.text-marker[data-scroll-fixed],
.bychoi-component.text-marker[data-scroll-fixed] {
    z-index: 200050 !important;
}
.pin-marker[data-scroll-fixed].selected,
.bychoi-component.pin-marker[data-scroll-fixed].selected,
.text-marker[data-scroll-fixed].selected,
.bychoi-component.text-marker[data-scroll-fixed].selected {
    z-index: 200055 !important;
}
.pin-marker[data-scroll-fixed]:hover,
.bychoi-component.pin-marker[data-scroll-fixed]:hover,
.text-marker[data-scroll-fixed]:hover,
.bychoi-component.text-marker[data-scroll-fixed]:hover {
    z-index: 200055 !important;
}
.pin-marker .bychoi-drag-handle,
.pin-marker .bychoi-resizer,
.pin-marker .bychoi-delete-trigger,
.pin-marker .bychoi-connector-port,
.pin-marker:hover .bychoi-drag-handle,
.pin-marker:hover .bychoi-resizer,
.pin-marker:hover .bychoi-delete-trigger,
.pin-marker:hover .bychoi-connector-port,
.pin-marker.selected .bychoi-drag-handle,
.pin-marker.selected .bychoi-resizer,
.pin-marker.selected .bychoi-delete-trigger,
.pin-marker.selected .bychoi-connector-port {
    display: none !important;
    opacity: 0 !important;
    visibility: hidden !important;
    pointer-events: none !important;
}
.pin-marker.pin-active-pulse {
    animation: pinActivePulse 1.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
    z-index: 200010 !important;
}
@keyframes pinActivePulse {
    0% {
        transform: scale(1);
        box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.8), 0 2px 8px rgba(239, 68, 68, 0.4);
    }
    35% {
        transform: scale(1.35);
        box-shadow: 0 0 0 12px rgba(239, 68, 68, 0), 0 4px 16px rgba(239, 68, 68, 0.7);
    }
    70% {
        transform: scale(1.05);
        box-shadow: 0 0 0 16px rgba(239, 68, 68, 0), 0 2px 8px rgba(239, 68, 68, 0.4);
    }
    100% {
        transform: scale(1);
        box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4);
    }
}

html, body { position: relative !important; min-height: 100vh; margin: 0; padding: 0; overflow: hidden !important; }
/* Force disable transitions during drag for maximum smoothness */
.bychoi-component.dragging-now, .bychoi-component.dragging-now * { 
    transition: none !important; 
    pointer-events: none !important;
}

/* Checkbox / Radio Checked & Text Toggle styling (Single + Multi-Option 10px Gap SSOT) */
.v4-checkbox-container:not([data-item-count])[data-checked="false"] svg { display: none !important; }
.v4-radio-container:not([data-item-count])[data-checked="false"] .v4-radio-dot { display: none !important; }
.v4-choice-item { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
.v4-choice-item[data-checked="false"] svg { display: none !important; }
.v4-choice-item[data-checked="false"] .v4-radio-dot { display: none !important; }
.v4-checkbox-container[data-text-enabled="false"] .v4-checkbox-text { display: none !important; }
.v4-radio-container[data-text-enabled="false"] .v4-radio-text { display: none !important; }
.v4-checkbox-text, .v4-radio-text { color: var(--v4-text-color, #0f172a) !important; font-size: 12px !important; font-weight: 400 !important; font-family: inherit !important; }
.v4-checkbox-container[data-text-enabled="false"], 
.v4-radio-container[data-text-enabled="false"] {
    width: 100% !important;
    height: 100% !important;
}
.v4-checkbox-container:not([data-item-count])[data-text-enabled="false"] .v4-checkbox,
.v4-checkbox-container[data-item-count="1"][data-text-enabled="false"] .v4-checkbox,
.v4-radio-container:not([data-item-count])[data-text-enabled="false"] .v4-radio,
.v4-radio-container[data-item-count="1"][data-text-enabled="false"] .v4-radio {
    width: 100% !important;
    height: 100% !important;
}
.v4-alert-btn.style-primary { background: #4f46e5 !important; border-color: #4f46e5 !important; color: #ffffff !important; font-size: 12px !important; font-weight: 400 !important; font-family: inherit !important; }
.v4-alert-btn.style-normal { background: #ffffff !important; border-color: #cbd5e1 !important; color: var(--v4-text-color, #0f172a) !important; font-size: 12px !important; font-weight: 400 !important; font-family: inherit !important; }
.v4-alert-btn.style-negative { background: #e2e8f0 !important; border-color: #cbd5e1 !important; color: #475569 !important; font-size: 12px !important; font-weight: 400 !important; font-family: inherit !important; }
.v4-alert-btn.style-negative:hover { background: #cbd5e1 !important; }
.v4-admin-settings-container {
    border-radius: 8px !important;
    overflow: hidden !important;
    isolation: isolate !important;
    contain: paint !important;
    -webkit-mask-image: -webkit-radial-gradient(white, black) !important;
    mask-image: radial-gradient(white, black) !important;
    transform: translateZ(0) !important;
}
.v4-admin-group-header {
    border-top-left-radius: 6.4px !important;
    border-top-right-radius: 6.4px !important;
    border-bottom-left-radius: 0 !important;
    border-bottom-right-radius: 0 !important;
    overflow: hidden !important;
    clip-path: inset(0 0 0 0 round 6.4px 6.4px 0 0) !important;
    -webkit-clip-path: inset(0 0 0 0 round 6.4px 6.4px 0 0) !important;
    background-clip: padding-box !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    font-family: inherit !important;
}
.v4-admin-settings-container:not([data-show-group-header="true"]) .v4-admin-settings-table .v4-admin-row:first-child .v4-admin-label-cell:first-child {
    border-top-left-radius: 6.4px !important;
}
.v4-admin-settings-container[data-show-group-header="true"] .v4-admin-settings-table .v4-admin-row:first-child .v4-admin-label-cell:first-child {
    border-top-left-radius: 0 !important;
}
.v4-admin-settings-container .v4-admin-settings-table .v4-admin-row:last-child .v4-admin-label-cell:first-child {
    border-bottom-left-radius: 6.4px !important;
}
.v4-admin-label-cell { font-size: 12px !important; font-weight: 400 !important; color: var(--v4-text-color, #0f172a) !important; font-family: inherit !important; }
.v4-dp-preset-btn {
    border: 1.6px solid #cccccc !important;
    border-radius: 8px !important;
    background: #ffffff;
    color: var(--v4-text-color, #0f172a);
    box-sizing: border-box !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    font-family: inherit !important;
    outline: none !important;
    cursor: pointer;
    transition: all 0.15s;
}
.v4-dp-preset-btn.v4-dp-preset-active {
    background: #1d4ed8 !important;
    border-color: #1d4ed8 !important;
    color: #ffffff !important;
}
.v4-custom-btn {
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.18) !important;
    transition: all 0.2s ease !important;
    font-size: 12px;
    font-weight: 400 !important;
    font-family: inherit !important;
}
.v4-custom-btn:hover {
    filter: brightness(0.95);
    transform: translateY(-1.2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25) !important;
}
.v4-custom-btn:active {
    transform: translateY(0.8px);
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.15) !important;
}
.v4-custom-btn.style-primary { background: #18181b !important; border-color: #18181b !important; color: #ffffff !important; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25) !important; }
.v4-custom-btn.style-primary:hover { box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35) !important; }
.v4-custom-btn.style-negative { background: #e2e8f0 !important; border-color: #cbd5e1 !important; color: #000000 !important; }
.v4-custom-btn.style-normal { background: #ffffff !important; border-color: rgb(150, 150, 150) !important; color: #1f2937 !important; font-weight: normal !important; }
.bychoi-connector-port {
    position: absolute;
    width: 8px;
    height: 8px;
    background: #00e5ff;
    border: 1.5px solid #ffffff;
    border-radius: 50%;
    z-index: 10003;
    display: none;
    cursor: crosshair;
    box-shadow: 0 0 4px rgba(0,229,255,0.6);
}
body.drawing-line-active .bychoi-component.near-connector > .bychoi-connector-port {
    display: block;
}
.bychoi-component.bychoi-group > .bychoi-connector-port,
.bychoi-component.connector-line > .bychoi-connector-port {
    display: none !important;
}
.bychoi-connector-port.port-top { top: -4px; left: 50%; transform: translateX(-50%); }
.bychoi-connector-port.port-bottom { bottom: -4px; left: 50%; transform: translateX(-50%); }
.bychoi-connector-port.port-left { left: -4px; top: 50%; transform: translateY(-50%); }
.bychoi-connector-port.port-right { right: -4px; top: 50%; transform: translateY(-50%); }
.bychoi-component.connector-line.selected {
    outline: none !important;
}
.bychoi-component.connector-line.selected path:nth-of-type(2) {
    stroke: #3b82f6 !important;
    filter: drop-shadow(0 0 2px rgba(59, 130, 246, 0.8));
}
.v4-shape-text-content p, .v4-shape-text-overlay p {
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
}

/* 100% High-Contrast Chrome Web Browser Vertical Scrollbars for PC & Mobile Frames */
.pc-content-area,
.mobile-column .mobile-content,
.chrome-content-area {
    overflow-y: scroll !important;
    overflow-x: hidden !important;
    scrollbar-gutter: stable;
    isolation: isolate;
}
.pc-content-area::-webkit-scrollbar,
.mobile-column .mobile-content::-webkit-scrollbar,
.chrome-content-area::-webkit-scrollbar {
    width: 12px !important;
    height: 12px !important;
    display: block !important;
}
.pc-content-area::-webkit-scrollbar-track,
.mobile-column .mobile-content::-webkit-scrollbar-track,
.chrome-content-area::-webkit-scrollbar-track {
    background: #edf2f7 !important;
    border-left: 1.6px solid #cbd5e1 !important;
    display: block !important;
}
.pc-content-area::-webkit-scrollbar-thumb,
.mobile-column .mobile-content::-webkit-scrollbar-thumb,
.chrome-content-area::-webkit-scrollbar-thumb {
    background: #94a3b8 !important;
    border-radius: 6px !important;
    border: 2px solid #edf2f7 !important;
    min-height: 40px !important;
    display: block !important;
}
.pc-content-area::-webkit-scrollbar-thumb:hover,
.mobile-column .mobile-content::-webkit-scrollbar-thumb:hover,
.chrome-content-area::-webkit-scrollbar-thumb:hover {
    background: #64748b !important;
}
.pc-content-area::-webkit-scrollbar-thumb:active,
.mobile-column .mobile-content::-webkit-scrollbar-thumb:active,
.chrome-content-area::-webkit-scrollbar-thumb:active {
    background: #475569 !important;
}

/* Active Frame Highlight & Studio Sharp Wireframe Radius Standard (PC 8px / Mobile 12px) */
.pc-browser-frame,
.mobile-frame,
.mobile-browser-frame {
    transition: border-color 0.15s ease, box-shadow 0.15s ease !important;
}
.pc-browser-frame {
    border-radius: 8px !important;
}
.mobile-frame,
.mobile-browser-frame {
    border-radius: 12px !important;
}
.mobile-header-notch {
    border-bottom-left-radius: 8px !important;
    border-bottom-right-radius: 8px !important;
}
.pc-browser-frame.active-frame,
.mobile-frame.active-frame,
.mobile-browser-frame.active-frame {
    border: 1.6px solid #00e5ff !important;
    box-shadow: 0 0 0 0.8px rgba(0, 229, 255, 0.8), 0 20px 40px rgba(0, 0, 0, 0.25) !important;
}
.pc-column.active-column .frame-label-bar,
.mobile-column.active-column .frame-label-bar {
    border-color: rgba(0, 229, 255, 0.5) !important;
}

/* Textarea Atom: Scrollbar & Character Counter Flexbox Isolation Standard */
.v4-textarea-container {
    display: flex !important;
    flex-direction: column !important;
    padding: 10px 12px 6px 12px !important;
    box-sizing: border-box !important;
}
.v4-textarea-input {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    height: auto !important;
    width: 100% !important;
    overflow-y: auto !important;
    padding: 0 4px 0 0 !important;
    box-sizing: border-box !important;
    word-break: break-all !important;
    white-space: pre-wrap !important;
}
.v4-textarea-input::-webkit-scrollbar {
    width: 5px !important;
}
.v4-textarea-input::-webkit-scrollbar-track {
    background: transparent !important;
}
.v4-textarea-input::-webkit-scrollbar-thumb {
    background: #cbd5e1 !important;
    border-radius: 3px !important;
}
.v4-textarea-input::-webkit-scrollbar-thumb:hover {
    background: #94a3b8 !important;
}
.v4-textarea-counter {
    position: static !important;
    align-self: flex-end !important;
    margin-top: 4px !important;
    line-height: 1 !important;
    font-size: 11px !important;
    color: var(--v4-placeholder-color, #94a3b8) !important;
    user-select: none !important;
    flex-shrink: 0 !important;
}

/* Query Item (Admin Settings): Required Row Indicator */
.v4-admin-label-cell.is-required::after {
    content: " *";
    color: #ef4444 !important;
    font-weight: 700 !important;
    font-size: 13px !important;
    margin-left: 2px !important;
    line-height: 1 !important;
    vertical-align: middle !important;
    display: inline-block !important;
    pointer-events: none !important;
    user-select: none !important;
}

/* SmartGuide Overlay: Highest Priority Layer above Pins and Components */
.v4-responsive-guide-layer,
.pc-guide-layer,
.mobile-guide-layer,
.canvas-guide-layer {
    z-index: 300000 !important;
    pointer-events: none !important;
}

/* Mouse Cursor Atom Badge & Text Theme Enforcements (Kill Global Typography Override) */
.v4-cursor-container[data-badge-style="dark"] .v4-cursor-desc-box,
.v4-cursor-container:not([data-badge-style]) .v4-cursor-desc-box {
    background: #1e293b !important;
    border-color: #334155 !important;
    color: #ffffff !important;
}
.v4-cursor-container[data-badge-style="dark"] .v4-cursor-text,
.v4-cursor-container:not([data-badge-style]) .v4-cursor-text {
    color: #ffffff !important;
}
.v4-cursor-container[data-badge-style="blue"] .v4-cursor-desc-box {
    background: #1d4ed8 !important;
    border-color: #2563eb !important;
    color: #ffffff !important;
}
.v4-cursor-container[data-badge-style="blue"] .v4-cursor-text {
    color: #ffffff !important;
}
.v4-cursor-container[data-badge-style="light"] .v4-cursor-desc-box {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #0f172a !important;
}
.v4-cursor-container[data-badge-style="light"] .v4-cursor-text {
    color: #0f172a !important;
}

/* Accordion Top-Bottom Border Mode */
.v4-accordion-container[data-border-type="top-bottom"] {
    border-left: none !important;
    border-right: none !important;
    border-radius: 0px !important;
}

/* --- Universal V4 IA Tree Table Component Styles (Cross-Project Reusable Molecule) --- */
.ia-table-card { width: 100%; height: 100%; background: #ffffff; border: 1.6px solid #cbd5e1; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04); box-sizing: border-box; }
.ia-scroll-viewport { width: 100%; height: 100%; overflow-y: auto; overflow-x: hidden; background: #ffffff; }
.ia-scroll-viewport::-webkit-scrollbar { width: 8px; }
.ia-scroll-viewport::-webkit-scrollbar-track { background: #f8fafc; }
.ia-scroll-viewport::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
.ia-scroll-viewport::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
table.v4-ia-tree-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 13px; line-height: 1.45; color: #1e293b; }
table.v4-ia-tree-table thead { position: sticky; top: 0; z-index: 20; background-color: #27272a; }
table.v4-ia-tree-table thead tr { background-color: #27272a; }
table.v4-ia-tree-table thead th { background-color: #27272a; color: #ffffff; font-weight: 700; font-size: 13px; text-align: center; vertical-align: middle; border-right: 1px solid #52525b; border-bottom: 1px solid #52525b; padding: 8px 8px; user-select: none; position: relative; background-clip: padding-box; }
table.v4-ia-tree-table thead tr:first-child th { height: 34px; background-color: #27272a; border-bottom: 1px solid #52525b; box-shadow: inset 0 -1px 0 #52525b, inset -1px 0 0 #52525b; }
table.v4-ia-tree-table thead tr:nth-child(2) th { height: 32px; background-color: #3f3f46; border-top: 1px solid #52525b; border-bottom: 1.5px solid #52525b; box-shadow: inset 0 1px 0 #52525b, inset 0 -1.5px 0 #52525b, inset -1px 0 0 #52525b; }
table.v4-ia-tree-table thead th[rowspan="2"] { border-bottom: 1.5px solid #52525b; box-shadow: inset 0 -1.5px 0 #52525b, inset -1px 0 0 #52525b; }
table.v4-ia-tree-table tbody td { height: 36px; padding: 6px 10px; border-right: 1px solid #eef2f6; border-bottom: 1px solid #eef2f6; vertical-align: middle; background: #ffffff; color: #1e293b; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; word-break: keep-all; cursor: pointer; }
table.v4-ia-tree-table tbody tr:hover td { background: #f8fafc; }
table.v4-ia-tree-table tbody tr.ia-g1-start td { border-top: 1.5px solid #cbd5e1; }
table.v4-ia-tree-table tbody tr.ia-g1-start:first-child td { border-top: none; }
table.v4-ia-tree-table td.selected-cell, table.v4-ia-tree-table th.selected-cell { outline: 2px solid #2563eb !important; outline-offset: -2px !important; box-shadow: inset 0 0 0 9999px rgba(37, 99, 235, 0.05) !important; position: relative; z-index: 4; }
table.v4-ia-tree-table tbody td.col-site { text-align: center; color: #64748b; font-weight: 500; background: #fcfcfd; }
table.v4-ia-tree-table tbody td.col-d1, table.v4-ia-tree-table tbody td.col-d2, table.v4-ia-tree-table tbody td.col-d3, table.v4-ia-tree-table tbody td.col-d4 { text-align: center; }
table.v4-ia-tree-table tbody td.col-area { text-align: center; color: #334155; }
table.v4-ia-tree-table tbody td.col-url { text-align: left; padding-left: 12px; font-weight: 500; color: #475569; font-family: 'Pretendard', monospace, sans-serif; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
table.v4-ia-tree-table tbody td.col-type { text-align: center; color: #334155; font-weight: 500; }
.ia-d1-wrap, .ia-d2-wrap { display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; white-space: nowrap; }
.ia-toggle-btn { display: inline-flex; align-items: center; justify-content: center; width: 15px; height: 15px; padding: 0; border-radius: 3px; border: 1px solid #cbd5e1; background: #f1f5f9; color: #334155; font-size: 8px !important; font-weight: 800; cursor: pointer; flex-shrink: 0; transition: all 0.15s ease; user-select: none; line-height: 1; }
.ia-toggle-btn:hover { background: #0f172a; color: #ffffff; border-color: #0f172a; }
.ia-count-pill { display: inline-flex; align-items: center; justify-content: center; height: 15px; min-width: 18px; padding: 0 5px; margin-left: 2px; border-radius: 999px; background: #e2e8f0; color: #475569; font-size: 10px !important; font-weight: 700; line-height: 1; flex-shrink: 0; }
tr.is-folded-root td { background: #fafbfc; }
tr.ia-hidden-g1, tr.ia-hidden-g2 { display: none !important; }

/* --- Dedicated Dimmed Overlay Layer Container (Isolated CSS Stacking Context) --- */
.v4-dimmed-overlay-layer {
    position: absolute;
    top: 0px;
    left: 0px;
    right: 0px;
    bottom: 0px;
    width: 100%;
    min-height: 100%;
    z-index: 185000 !important;
    isolation: isolate;
    box-sizing: border-box;
}
.v4-dimmed-overlay-layer[data-dimmed-enabled="false"] {
    display: none !important;
    pointer-events: none !important;
}
.v4-dimmed-overlay-layer.v4-dimmed-temp-hidden {
    display: none !important;
    pointer-events: none !important;
}

/* --- V4.2 Unified Default Object Standard ([data-v4-std="2"] Scoped - Zero Legacy Contamination) --- */
[data-v4-std="2"] .v4-premium-table {
    border: 1.6px solid #c8c8c8 !important;
}
[data-v4-std="2"] .v4-premium-table th {
    border: 1.6px solid #c8c8c8 !important;
    font-size: 13px;
    color: #050505;
}
[data-v4-std="2"] .v4-premium-table td {
    border: 1.6px solid #c8c8c8 !important;
    font-size: 13px;
    color: #050505;
}
[data-v4-std="2"] .v4-grid-container table th,
[data-v4-std="2"] .v4-grid-container table td {
    border-right: 1.6px solid #c8c8c8 !important;
}
[data-v4-std="2"] .v4-grid-container table th:last-child,
[data-v4-std="2"] .v4-grid-container table td:last-child {
    border-right: none !important;
}
[data-v4-std="2"] .v4-grid-container table tr {
    border-bottom: 1.6px solid #c8c8c8 !important;
}
[data-v4-std="2"] .v4-grid-container td.v4-grid-cell {
    font-size: 13px !important;
    color: #050505 !important;
}
[data-v4-std="2"] .v4-grid-container th.v4-grid-cell:not(.v4-grid-col-highlight) {
    font-size: 13px !important;
    color: #050505 !important;
    background: #f0f0f0 !important;
}
[data-v4-std="2"] .v4-grid-container th.v4-grid-cell.v4-grid-col-highlight {
    font-size: 13px !important;
    color: #050505 !important;
}
[data-v4-std="2"] .v4-grid-container[data-zebra="true"] table tbody tr:nth-child(even) {
    background-color: #fafafa !important;
}
[data-v4-std="2"] .v4-grid-input {
    border: 1.6px solid #c8c8c8 !important;
    font-size: 13px !important;
    color: #050505 !important;
}
[data-v4-std="2"] .v4-grid-action-btn:not(.danger) {
    border-color: #c8c8c8 !important;
    color: #050505 !important;
}
[data-v4-std="2"] .v4-grid-order-btn {
    border-color: #c8c8c8 !important;
    color: #050505 !important;
}
[data-v4-std="2"] .v4-tab-container {
    border: 1.6px solid #c8c8c8 !important;
}
[data-v4-std="2"] .v4-tab-item {
    border-right: 1.6px solid #c8c8c8;
    background: #f0f0f0;
}
[data-v4-std="2"] .v4-tab-item.active {
    background: #ffffff;
}
[data-v4-std="2"] .v4-tab-text {
    font-size: 13px;
    color: #646464;
}
[data-v4-std="2"] .v4-tab-item.active .v4-tab-text {
    color: #050505;
}
[data-v4-std="2"] .v4-selectbox-options {
    border: 1.6px solid #c8c8c8 !important;
    border-top: none !important;
}
[data-v4-std="2"] .v4-selectbox-option {
    font-size: 13px !important;
    color: #050505 !important;
    border-bottom: 1.6px solid #f0f0f0 !important;
}
[data-v4-std="2"] .v4-selectbox-option.active {
    color: var(--v4-accent-color, #4f46e5) !important;
}
[data-v4-std="2"] .v4-selectbox-option:last-child {
    border-bottom: none !important;
}
[data-v4-std="2"] .v4-checkbox-text,
[data-v4-std="2"] .v4-radio-text {
    color: #050505 !important;
    font-size: 13px !important;
}
[data-v4-std="2"] .v4-alert-btn.style-normal {
    background: #ffffff !important;
    border-color: #c8c8c8 !important;
    color: #050505 !important;
    font-size: 13px !important;
}
[data-v4-std="2"] .v4-alert-btn.style-primary,
[data-v4-std="2"] .v4-alert-btn.style-negative {
    font-size: 13px !important;
}
[data-v4-std="2"] .v4-admin-group-header,
[data-v4-std="2"] .v4-admin-label-cell {
    font-size: 13px !important;
    color: #050505 !important;
}
[data-v4-std="2"] .v4-dp-preset-btn {
    border: 1.6px solid #c8c8c8 !important;
    color: #050505;
    font-size: 13px !important;
}
[data-v4-std="2"] .v4-dp-preset-btn.v4-dp-preset-active {
    background: #1d4ed8 !important;
    border-color: #1d4ed8 !important;
    color: #ffffff !important;
}
[data-v4-std="2"] .v4-custom-btn.style-normal {
    background: #ffffff !important;
    border-color: #c8c8c8 !important;
    color: #050505 !important;
}
[data-v4-std="2"] .v4-searchbar-text:empty::before {
    color: #969696 !important;
}
[data-v4-std="2"] .v4-textarea-counter {
    color: #969696 !important;
}

/* --- PPT-Style Non-Destructive Image Crop Overlay --- */
.bychoi-component.v4-cropping-active {
    outline: none !important;
}
.bychoi-component.v4-cropping-active > .v4-shape-image,
.bychoi-component.v4-cropping-active.v4-shape-image {
    opacity: 0 !important;
}
.bychoi-component.v4-cropping-active > .bychoi-connector-port,
.bychoi-component.v4-cropping-active > .bychoi-delete-trigger {
    display: none !important;
}
.v4-image-crop-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 325000;
    overflow: visible;
    user-select: none;
}
.v4-crop-full-ghost {
    position: absolute;
    pointer-events: none;
    box-sizing: border-box;
    outline: 1px dashed rgba(100, 116, 139, 0.85);
    background: rgba(15, 23, 42, 0.08);
}
.v4-crop-full-ghost-img {
    width: 100%;
    height: 100%;
    background-size: 100% 100%;
    background-position: 0 0;
    background-repeat: no-repeat;
    opacity: 0.34;
    filter: brightness(0.72) saturate(0.85);
    pointer-events: none;
}
.v4-crop-active-box {
    position: absolute;
    pointer-events: auto;
    cursor: move;
    box-sizing: border-box;
    outline: 1.5px solid rgba(255, 255, 255, 0.95);
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.75), 0 4px 16px rgba(15, 23, 42, 0.18);
}
.v4-crop-bright-clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    background: #ffffff00;
}
.v4-crop-bright-img {
    position: absolute;
    background-size: 100% 100%;
    background-position: 0 0;
    background-repeat: no-repeat;
    pointer-events: none;
}
.v4-crop-thirds-grid {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.15s ease;
}
.v4-image-crop-layer.is-dragging .v4-crop-thirds-grid,
.v4-crop-active-box:hover .v4-crop-thirds-grid {
    opacity: 1;
}
.v4-crop-grid-line {
    position: absolute;
    background: rgba(255, 255, 255, 0.55);
    box-shadow: 0 0 1px rgba(15, 23, 42, 0.65);
}
.v4-crop-grid-line.v-1 { top: 0; bottom: 0; left: 33.3333%; width: 1px; }
.v4-crop-grid-line.v-2 { top: 0; bottom: 0; left: 66.6666%; width: 1px; }
.v4-crop-grid-line.h-1 { left: 0; right: 0; top: 33.3333%; height: 1px; }
.v4-crop-grid-line.h-2 { left: 0; right: 0; top: 66.6666%; height: 1px; }

/* 8 PowerPoint-Style Black Crop Handles */
.v4-crop-handle {
    position: absolute;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: auto;
    z-index: 5;
}
.v4-crop-handle .v4-crop-bar {
    display: block;
    box-sizing: border-box;
    filter: drop-shadow(0 0 1px rgba(255, 255, 255, 0.98)) drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
    transition: transform 0.1s ease;
}
.v4-crop-handle:hover .v4-crop-bar {
    transform: scale(1.1);
}
.v4-crop-handle.dir-nw { top: -8px; left: -8px; cursor: nwse-resize; align-items: flex-start; justify-content: flex-start; padding: 6px; }
.v4-crop-handle.dir-nw .v4-crop-bar { width: 14px; height: 14px; border-top: 4px solid #111827; border-left: 4px solid #111827; }

.v4-crop-handle.dir-ne { top: -8px; right: -8px; cursor: nesw-resize; align-items: flex-start; justify-content: flex-end; padding: 6px; }
.v4-crop-handle.dir-ne .v4-crop-bar { width: 14px; height: 14px; border-top: 4px solid #111827; border-right: 4px solid #111827; }

.v4-crop-handle.dir-sw { bottom: -8px; left: -8px; cursor: nesw-resize; align-items: flex-end; justify-content: flex-start; padding: 6px; }
.v4-crop-handle.dir-sw .v4-crop-bar { width: 14px; height: 14px; border-bottom: 4px solid #111827; border-left: 4px solid #111827; }

.v4-crop-handle.dir-se { bottom: -8px; right: -8px; cursor: nwse-resize; align-items: flex-end; justify-content: flex-end; padding: 6px; }
.v4-crop-handle.dir-se .v4-crop-bar { width: 14px; height: 14px; border-bottom: 4px solid #111827; border-right: 4px solid #111827; }

.v4-crop-handle.dir-n { top: -12px; left: 50%; transform: translateX(-50%); cursor: ns-resize; width: 32px; }
.v4-crop-handle.dir-n .v4-crop-bar { width: 18px; height: 4px; background: #111827; border-radius: 1px; }

.v4-crop-handle.dir-s { bottom: -12px; left: 50%; transform: translateX(-50%); cursor: ns-resize; width: 32px; }
.v4-crop-handle.dir-s .v4-crop-bar { width: 18px; height: 4px; background: #111827; border-radius: 1px; }

.v4-crop-handle.dir-w { left: -12px; top: 50%; transform: translateY(-50%); cursor: ew-resize; height: 32px; }
.v4-crop-handle.dir-w .v4-crop-bar { width: 4px; height: 18px; background: #111827; border-radius: 1px; }

.v4-crop-handle.dir-e { right: -12px; top: 50%; transform: translateY(-50%); cursor: ew-resize; height: 32px; }
.v4-crop-handle.dir-e .v4-crop-bar { width: 4px; height: 18px; background: #111827; border-radius: 1px; }

.v4-crop-size-badge {
    position: absolute;
    transform: translateX(-50%);
    background: rgba(15, 23, 42, 0.9);
    color: #f8fafc;
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 4px;
    white-space: nowrap;
    pointer-events: none;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
    letter-spacing: 0.2px;
}
.v4-crop-toolbar {
    position: absolute;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px;
    background: rgba(15, 23, 42, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.32);
    pointer-events: auto;
    z-index: 10;
}
.v4-crop-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 22px;
    padding: 0 8px;
    border: none;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    color: #e2e8f0;
    background: transparent;
    transition: background 0.15s ease, color 0.15s ease;
}
.v4-crop-action-btn.apply {
    background: #6366f1;
    color: #ffffff;
}
.v4-crop-action-btn.apply:hover {
    background: #4f46e5;
}
.v4-crop-action-btn.cancel:hover {
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
}
`;
