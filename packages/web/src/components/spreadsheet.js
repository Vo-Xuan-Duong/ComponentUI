import { evaluateFormula } from "./formula-input.js";
import { BrowserElement, mount, define, notify } from "./_shared.js";
import { filterTableRows, normalizeTableFilterSpec, uniqueTableFilterValues, tableFilterValueKey } from "./filter-utils.js";
import "./icon-button.js";
import "./button.js";
import "./select.js";
import "./text-field.js";
import "./color-picker.js";
import "./color-palette.js";
import "./context-menu.js";
import "./dialog.js";
import "./confirm-dialog.js";
import "./toolbar.js";
import "./popover.js";
import "./text-area.js";

const spreadsheetCss = "\n:host{display:flex;flex-direction:column;box-sizing:border-box;height:var(--cu-spreadsheet-height,min(74vh,760px));min-height:340px;min-width:0;color:var(--cu-text,#242424)}\n.frame{display:grid;grid-template-rows:auto auto minmax(0,1fr);flex:1;min-height:0;overflow:hidden;border-radius:var(--cu-radius-md,6px);box-shadow:none}\n.frame caption,.frame>.footer{display:none!important}\n.sheet-formula{display:flex;align-items:center;gap:6px;padding:5px 8px;border-bottom:1px solid var(--cu-border,#e5e5e5);background:var(--cu-surface,#fff);min-width:0;--cu-control-height:30px}\n.sheet-name{width:72px;flex:none}.sheet-fx{color:var(--cu-text-muted,#616161);font-weight:650;font-style:italic}.sheet-formula-value{flex:1;min-width:0}\n.sheet-scroll{min-width:0;min-height:0;height:100%;overflow:auto;overscroll-behavior:contain}.sheet-scroll table{width:max-content;min-width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0}\n.sheet-scroll th,.sheet-scroll td{height:28px;padding:0 6px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:clip;border-inline-end:1px solid var(--cu-border,#e5e5e5)}\n.sheet-scroll thead th{position:sticky;top:0;z-index:2;background:var(--cu-surface-alt,#fafafa);text-align:center;color:var(--cu-text-muted,#616161);font-weight:600}\n.sheet-scroll thead th:first-child{left:0;z-index:4;width:34px;min-width:34px}.sheet-scroll tbody th.row-index{position:sticky;left:0;z-index:1;width:34px;min-width:34px;background:var(--cu-surface-alt,#fafafa);text-align:center;color:var(--cu-text-muted,#616161);font-weight:500}\n.sheet-scroll td{cursor:var(--cu-spreadsheet-cell-cursor,default);min-width:0;user-select:none;-webkit-user-select:none}.sheet-scroll td[data-active=true]{outline:2px solid var(--cu-spreadsheet-selection,var(--cu-accent,#0067c0));outline-offset:-2px}\n\n\n.sheet-scroll td[data-cell-error=true]{color:var(--cu-danger,#c42b1c)}.sheet-scroll td[data-wrap=true]{white-space:normal;overflow-wrap:anywhere;height:auto;min-height:28px}\n.sheet-scroll td[data-cell-format=currency],.sheet-scroll td[data-cell-format=number],.sheet-scroll td[data-cell-format=percent]{text-align:right;font-variant-numeric:tabular-nums}\n.sheet-statusbar{display:flex;align-items:center;gap:8px;padding:3px 8px;min-height:30px;border-top:1px solid var(--cu-border,#e5e5e5);background:var(--cu-surface-alt,#fafafa);color:var(--cu-text-muted,#616161);font-size:11px;flex-wrap:wrap}.sheet-status{flex:1;min-width:80px}.sheet-page,.sheet-zoom{white-space:nowrap;font-variant-numeric:tabular-nums}\n.sheet-resizer{position:absolute;inset-block:0;inset-inline-end:0;width:7px;cursor:col-resize;touch-action:none;z-index:4;background:transparent}\n.sheet-resizer::after{content:'';position:absolute;inset-block:3px;inset-inline-end:0;width:1px;border-radius:1px;background:var(--cu-border-strong,#a1a1aa);opacity:0;pointer-events:none;transition:opacity 100ms ease}\n.sheet-resizer:hover::after,.sheet-resizer:focus-visible::after{opacity:1}\n.sheet-resizer[data-resizing=true]::after{inset-block:0;background:var(--cu-accent,#0067c0);opacity:1}\n@media(prefers-reduced-motion:reduce){.sheet-resizer::after{transition:none}}\n@media(forced-colors:active){.sheet-resizer:hover::after,.sheet-resizer:focus-visible::after,.sheet-resizer[data-resizing=true]::after{background:Highlight;forced-color-adjust:none}}\n.sheet-gridlines td,.sheet-gridlines th{border-bottom:1px solid var(--cu-border,#e5e5e5)}.sheet-no-gridlines td,.sheet-no-gridlines th{border-bottom-color:transparent;border-inline-end-color:transparent}\n@media(forced-colors:active){.sheet-scroll td[data-active=true]{outline:2px solid Highlight}}\n\n.sheet-ribbon{display:flex;align-items:center;gap:3px;min-width:0;padding:4px 7px;border-bottom:1px solid var(--cu-border,#e5e5e5);background:var(--cu-surface,#fff);--cu-control-height:30px;--cu-control-sm:30px}\n.sheet-tools{flex:1;min-width:0}.sheet-tools::part(toolbar){gap:6px;padding:2px 0;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;flex-wrap:nowrap}\n.sheet-tool-group{display:flex;align-items:center;flex:none;gap:2px;padding-inline-end:6px;border-inline-end:1px solid var(--cu-border,#e5e5e5);white-space:nowrap}.sheet-tool-group:last-child{border:0;padding-inline-end:0}\n.sheet-tools cu-select{flex:none;width:108px}.sheet-tools cu-select[aria-label=\"Font size\"]{width:58px}.sheet-tools cu-select[aria-label=\"Number format\"]{width:98px}.sheet-tools cu-icon-button{flex:none}\n.sheet-tools cu-popover{flex:none}.sheet-tools .color-popup{width:222px;max-width:100%;display:grid;white-space:normal}.sheet-tools .color-popup cu-color-palette{width:100%}.sheet-tools cu-popover[data-color-palette]::part(panel){min-width:0;width:min(224px,calc(100vw - 24px));padding:0;box-shadow:var(--cu-shadow-md,0 4px 14px #0002)}.sheet-tools cu-color-palette[data-style-color=fill]{--cu-palette-default-swatch:var(--cu-surface,#fff)}\n.color-trigger{position:relative}.color-trigger::after{content:'';position:absolute;inset-inline:6px;bottom:2px;height:3px;background:var(--sheet-swatch,var(--cu-text,#242424));border-radius:1px;pointer-events:none}\n.sheet-more{flex:none;border-inline-start:1px solid var(--cu-border,#e5e5e5);padding-inline-start:4px}\n.sheet-status{overflow-wrap:anywhere}@media(max-width:480px){.sheet-formula{gap:3px}.sheet-name{width:58px}.sheet-statusbar{gap:4px}}\n\n/* Spreadsheet cell editing shares FormulaInput without the standalone field chrome. */\n.sheet-scroll td[data-editing=true]{position:relative;padding:0 6px;min-width:0;overflow:hidden;outline:2px solid var(--cu-spreadsheet-selection,var(--cu-accent,#0067c0));outline-offset:-2px;box-shadow:none}\n.sheet-scroll td[data-editing=true]>.cell-editor[data-cell-editor]{position:absolute;inset:0;display:block;width:100%;height:100%;min-width:0;margin:0;padding:0;color:inherit;font:inherit;text-align:inherit;--cu-control-height:100%}\n.sheet-scroll td[data-editing=true]>.cell-editor::part(field){display:block;position:relative;width:100%;height:100%;gap:0;font:inherit}\n.sheet-scroll td[data-editing=true]>.cell-editor::part(input){display:block;box-sizing:border-box;width:100%;height:100%;min-width:0;margin:0;padding:0 6px;border:0;border-radius:0;outline:none;box-shadow:none;background:transparent;color:inherit;font:inherit;text-align:inherit;line-height:normal;transition:none}\n.sheet-scroll td[data-editing=true]>.cell-editor::part(input):focus-visible,.sheet-scroll td[data-editing=true]>.cell-editor::part(input):hover{border:0;outline:none;box-shadow:none;background:transparent}\n.sheet-scroll td[data-editing=true]>.cell-editor::part(label),.sheet-scroll td[data-editing=true]>.cell-editor::part(hint),.sheet-scroll td[data-editing=true]>.cell-editor::part(error),.sheet-scroll td[data-editing=true]>.grid-error{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;margin:0;padding:0}\n.sheet-scroll td[data-editing=true]:has(.cell-editor[error]){outline-color:var(--cu-danger,#c42b1c)}\n.sheet-tools cu-select[aria-label=\"Font size\"]{width:64px}.sheet-tools cu-select[aria-label=\"Number format\"]{width:110px}\n.sheet-tools cu-select::part(control){padding-inline:8px;gap:4px;font-size:12px}\n.sheet-tools cu-select::part(chevron){width:14px;height:14px}\n@media(forced-colors:active){.sheet-scroll td[data-editing=true]{outline:2px solid Highlight;outline-offset:-2px}}\n\n.sheet-scroll td[data-editing=true],.sheet-scroll td[data-editing=true]>.cell-editor,.sheet-scroll td[data-editing=true]>.cell-editor::part(input){cursor:text;user-select:text;-webkit-user-select:text}\n\n.sheet-scroll .sheet-resizer:focus-visible{outline:1px dashed var(--cu-focus,#0067c0);outline-offset:-1px}\n@media(forced-colors:active){.sheet-scroll td:not([data-editing=true]){cursor:default}.sheet-scroll th[data-range-header=true]{color:HighlightText;background:Highlight}}\n\n/* Only a genuine intersection of four data cells gets the rounded plus. */\n.sheet-scroll td[data-intersection-cursor=true]:not([data-editing=true]){cursor:var(--cu-spreadsheet-intersection-cursor,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20d%3D%22M10%204V16M4%2010H16%22%20fill%3D%22none%22%20stroke%3D%22%2327272a%22%20stroke-width%3D%224.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M10%204V16M4%2010H16%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E\") 10 10, default)}\n@media(forced-colors:active){.sheet-scroll td[data-intersection-cursor=true]:not([data-editing=true]){cursor:crosshair}}\n\n/* Contiguous range perimeter, separate active-cell focus and fill handle. */\n.sheet-scroll td{position:relative;--sheet-selection:var(--cu-spreadsheet-selection,var(--cu-accent,#0067c0))}\n.sheet-scroll td[data-selected=true]:not([data-editing=true])::after,.sheet-scroll td[data-fill-preview=true]::after{content:'';position:absolute;inset:0;pointer-events:none;box-sizing:border-box;border:0 solid var(--sheet-selection);background:color-mix(in srgb,var(--sheet-selection) 7%,transparent)}\n.sheet-scroll td[data-selected=true][data-active=true]::after{background:transparent}\n.sheet-scroll td[data-range-top=true]::after,.sheet-scroll td[data-preview-top=true]::after{border-top-width:1px}\n.sheet-scroll td[data-range-bottom=true]::after,.sheet-scroll td[data-preview-bottom=true]::after{border-bottom-width:1px}\n.sheet-scroll td[data-range-left=true]::after,.sheet-scroll td[data-preview-left=true]::after{border-left-width:1px}\n.sheet-scroll td[data-range-right=true]::after,.sheet-scroll td[data-preview-right=true]::after{border-right-width:1px}\n.sheet-scroll td[data-fill-preview=true]::after{border-style:dashed;background:color-mix(in srgb,var(--sheet-selection) 12%,transparent)}\n.sheet-scroll td[data-active=true]:not([data-editing=true]){outline:2px solid var(--sheet-selection);outline-offset:-2px}\n.sheet-fill-handle{position:absolute;right:0;bottom:0;width:12px;height:12px;z-index:1;touch-action:none;cursor:var(--cu-spreadsheet-intersection-cursor,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20d%3D%22M10%204V16M4%2010H16%22%20fill%3D%22none%22%20stroke%3D%22%2327272a%22%20stroke-width%3D%224.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M10%204V16M4%2010H16%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E\") 10 10, default)}\n.sheet-fill-handle::before{content:'';position:absolute;right:0;bottom:0;width:6px;height:6px;box-sizing:border-box;background:var(--sheet-selection);border:1px solid var(--cu-surface,#fff);border-radius:1px}\n.sheet-scroll td[data-editing=true]>.sheet-fill-handle,:host([readonly]) .sheet-fill-handle{display:none!important}\n.sheet-scroll[data-filling=true] td{cursor:crosshair}\n@media(forced-colors:active){.sheet-scroll td{--sheet-selection:Highlight}.sheet-scroll td[data-selected=true]::after{background:transparent}.sheet-fill-handle::before{forced-color-adjust:none;background:Highlight;border-color:Canvas}.sheet-fill-handle{cursor:crosshair}}\n\n/* Spreadsheet selects cells, not inherited DataTable rows. */\n.sheet-scroll tbody tr:hover,.sheet-scroll tbody tr[data-selected=true],.sheet-scroll tbody tr[data-context=true]{background:transparent}\n.sheet-scroll tbody tr[data-actionable=true]{cursor:default}\n.sheet-scroll tbody tr:focus-visible{outline:none}\n.sheet-scroll td{vertical-align:middle}\n@media(forced-colors:active){.sheet-scroll tbody tr[data-selected=true]{outline:none}}\n.sheet-tools::part(toolbar){gap:4px;scrollbar-width:thin}\n.sheet-tool-group{gap:1px;padding-inline-end:5px}\n\n/* Compact, left-aligned worksheet navigation. */\n.sheet-bottom{display:flex;align-items:center;gap:4px;min-width:0;min-height:32px;padding:2px 5px;border-top:1px solid var(--cu-border,#e5e5e5);background:var(--cu-surface,#fff);--cu-control-sm:26px}\n.sheet-bottom-actions{display:flex;align-items:center;flex:none;gap:2px;padding-inline-end:5px;border-inline-end:1px solid var(--cu-border,#e5e5e5)}\n.sheet-bottom cu-icon-button::part(icon){width:15px;height:15px}\n.sheet-tabs{display:flex;align-items:center;gap:3px;min-width:0;flex:1;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;white-space:nowrap}\n.sheet-tab{display:flex;align-items:center;flex:none;position:relative;max-width:200px;border-radius:var(--cu-radius-sm,4px);color:var(--cu-text-muted,#616161)}\n.sheet-tab:hover{background:var(--cu-state-hover)}\n.sheet-tab[data-active=true]{background:var(--cu-state-selected);color:var(--cu-accent,#0067c0)}\n.sheet-tab[data-active=true]::after{content:'';position:absolute;inset-inline:6px;bottom:0;height:2px;background:var(--cu-accent,#0067c0);pointer-events:none}\n.sheet-tab>button{display:block;min-width:0;max-width:174px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:0;background:transparent;color:inherit;font:500 12px var(--cu-font-body,system-ui);cursor:pointer;min-height:28px;padding:4px 9px;border-radius:var(--cu-radius-sm,4px)}\n.sheet-tab[data-active=true]>button{font-weight:600;padding-inline-end:4px}\n.sheet-tab>button:focus-visible{outline:2px solid var(--cu-focus,#0067c0);outline-offset:-2px}\n.sheet-tab-menu{flex:none;--cu-control-sm:24px;margin-inline-end:2px}\n.sheet-tab-menu::part(button){color:inherit}\n.sheet-scroll,.sheet-tabs{scrollbar-width:thin;scrollbar-color:var(--cu-border-strong,#a1a1aa) transparent}\n.sheet-scroll::-webkit-scrollbar,.sheet-tabs::-webkit-scrollbar{height:7px;width:7px}\n.sheet-scroll::-webkit-scrollbar-thumb,.sheet-tabs::-webkit-scrollbar-thumb{background:var(--cu-border-strong,#a1a1aa);border-radius:8px}\n.sheet-scroll::-webkit-scrollbar-track,.sheet-tabs::-webkit-scrollbar-track{background:transparent}\n@media(forced-colors:active){.sheet-tab[data-active=true]{outline:1px solid Highlight;outline-offset:-1px}.sheet-tab[data-active=true]::after{background:Highlight}}\n\n\n/* One continuous selection frame. Cell paint remains independent of the outline. */\n.sheet-scroll{position:relative;isolation:isolate;--sheet-selection:var(--cu-spreadsheet-selection,var(--cu-accent,#0067c0))}\n.sheet-scroll tbody th.row-index{z-index:3}\n.sheet-range-frame{position:absolute;box-sizing:border-box;border:1px solid var(--sheet-selection);pointer-events:none;z-index:1}\n.sheet-range-frame[hidden]{display:none!important}\n.sheet-scroll[data-range-frame=true] td[data-selected=true]:not([data-fill-preview=true])::after{border-width:0}\n.sheet-range-frame .sheet-fill-handle{right:-7px;bottom:-7px;width:14px;height:14px;pointer-events:auto;z-index:1}\n.sheet-range-frame .sheet-fill-handle::before{right:3px;bottom:3px;width:8px;height:8px;border-radius:1px}\n.sheet-range-frame .sheet-fill-handle:hover::before{background:var(--cu-accent-hover,var(--sheet-selection))}\n@media(forced-colors:active){.sheet-scroll{--sheet-selection:Highlight}.sheet-range-frame{border-color:Highlight}}\n\n.sheet-scroll td[data-cell-format=integer],.sheet-scroll td[data-cell-format=scientific]{text-align:right;font-variant-numeric:tabular-nums}\n.sheet-scroll td .sheet-cell-link{color:var(--cu-accent,#0067c0);text-decoration:underline;text-underline-offset:2px;cursor:pointer}\n.sheet-link-fields{display:grid;gap:10px}.sheet-link-fields cu-text-field{width:100%}\n.sheet-tools cu-select[aria-label=\"Number format\"]{width:100px}\n\n/* Focus cell is an opt-in view mode, independent of hover and selection. */\n.sheet-scroll[data-focus-cell=true] td[data-focus-axis=true]:not([data-selected=true]):not([data-editing=true]){box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--sheet-selection,var(--cu-accent,#0067c0)) 5%,transparent)}\n@media(forced-colors:active){.sheet-scroll[data-focus-cell=true] td[data-focus-axis=true]:not([data-selected=true]):not([data-editing=true]){box-shadow:none;outline:1px dotted Highlight;outline-offset:-1px}}\n.sheet-scroll td[data-cell-format=date],.sheet-scroll td[data-cell-format=time],.sheet-scroll td[data-cell-format=datetime]{text-align:right;font-variant-numeric:tabular-nums}\n\n/* Real table spans; covered coordinates remain addressable but are not painted or focusable. */\n.sheet-scroll td[data-merge-covered=true]{display:none!important}\n.sheet-scroll td[data-merge-anchor=true]{position:relative;overflow:hidden}\n.sheet-scroll td[data-merge-anchor=true][data-active=true]:not([data-editing=true]){outline-offset:-2px}\n\n.sheet-scroll thead th[data-column-key],.sheet-scroll tbody th.row-index{cursor:pointer;user-select:none;-webkit-user-select:none}\n.sheet-scroll thead th[data-column-key]:hover:not([data-range-header=true]),.sheet-scroll tbody th.row-index:hover:not([data-range-header=true]){background:var(--cu-state-hover)}\n\n\n.sheet-scroll th[data-select-all=true]::before{content:'';position:absolute;right:5px;bottom:5px;width:9px;height:9px;background:currentColor;opacity:.55;clip-path:polygon(100% 0,100% 100%,0 100%);pointer-events:none}\n.sheet-scroll .sheet-resizer{cursor:col-resize}\n\n\n/* Whole-row/column selection has one uniform tint and perimeter, not a separate first-cell outline. */\n.sheet-scroll[data-header-selection] td[data-selected=true]:not([data-editing=true]):focus-visible{outline:none}\n.sheet-scroll[data-header-selection] td[data-selected=true][data-active=true]:not([data-editing=true]){outline:none}\n.sheet-scroll[data-header-selection] td[data-selected=true][data-active=true]:not([data-editing=true])::after{background:color-mix(in srgb,var(--sheet-selection) 7%,transparent)}\n@media(forced-colors:active){.sheet-scroll[data-header-selection] td[data-selected=true][data-active=true]::after{background:transparent}}\n\n/* A single visual cell has one outline, including a single merged cell.\n   The frame owns that outline when mounted; the cell owns it in fallback mode. */\n.sheet-scroll[data-single-selection=true] .sheet-range-frame{border-width:2px}\n.sheet-scroll[data-single-selection=true][data-range-frame=true] td[data-active=true]:not([data-editing=true]){outline:none}\n.sheet-scroll[data-single-selection=true] td[data-active=true]:not([data-editing=true]):not([data-fill-preview=true])::after{border-width:0}\n.sheet-scroll td[data-selected=true][data-active=false]:not([data-editing=true]):focus-visible{outline:none}\n/* Absolute children are positioned inside the frame border; compensate for its thickness. */\n.sheet-range-frame .sheet-fill-handle{right:-8px;bottom:-8px}\n.sheet-scroll[data-single-selection=true] .sheet-range-frame .sheet-fill-handle{right:-9px;bottom:-9px}\n\n/* Highlight worksheet headers with a uniform surface, without a second selection edge. */\n.sheet-scroll thead th[data-range-header=true],.sheet-scroll tbody th.row-index[data-range-header=true]{background:var(--cu-state-selected);color:var(--cu-accent,#0067c0);box-shadow:none}\n@media(forced-colors:active){.sheet-scroll thead th[data-range-header=true],.sheet-scroll tbody th.row-index[data-range-header=true]{background:Highlight;color:HighlightText}}\n\n.sheet-scroll td[data-merge-anchor=true][data-editing=true]{padding:0}\n.sheet-scroll td[data-merge-anchor=true][data-editing=true]>.cell-editor[data-cell-editor]{position:relative;inset:auto;width:100%;height:var(--sheet-merge-editor-height,28px);--cu-control-height:var(--sheet-merge-editor-height,28px)}\n.sheet-scroll td[data-merge-anchor=true][data-editing=true]>.cell-editor::part(input){height:var(--sheet-merge-editor-height,28px)}\n.sheet-rich-tools{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-block:8px}\n.sheet-rich-tools cu-select{width:90px}.sheet-rich-tools cu-color-picker{width:130px}\n.sheet-rich-preview{min-height:36px;padding:9px;border:1px solid var(--cu-border,#e5e5e5);border-radius:var(--cu-radius-md,6px);white-space:pre-wrap;overflow-wrap:anywhere}\n.sheet-rich-help{font-size:12px;color:var(--cu-text-muted,#616161);margin-block:6px}\n\n/* Compact border pattern chooser, built on shared overlay and controls. */\n.sheet-tools cu-popover[data-border-popup]::part(panel){min-width:0;width:min(174px,calc(100vw - 24px));padding:4px;box-shadow:var(--cu-shadow-md,0 4px 14px #0002)}\n.sheet-tools cu-popover[data-border-popup][data-section=color]::part(panel){width:min(224px,calc(100vw - 24px));padding:0}\n.sheet-border-panel{display:grid;min-width:0;white-space:normal;font-size:12px;gap:3px}\n.sheet-border-panel [hidden]{display:none!important}\n.sheet-border-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;padding:2px}\n.sheet-border-grid cu-button{min-width:0}\n.sheet-border-grid cu-button::part(button){width:100%;min-width:0;min-height:28px;padding:3px;border-radius:var(--cu-radius-sm,4px);justify-content:center}\n.sheet-border-grid svg{display:block;flex:none}\n.sheet-border-options{border-top:1px solid var(--cu-border,#e5e5e5);padding:3px 0 0;display:grid;gap:2px}\n.sheet-border-options cu-button::part(button),.sheet-border-back::part(button),.sheet-border-styles cu-button::part(button){width:100%;justify-content:flex-start;gap:7px;padding:5px 6px;min-height:28px;font-size:12px}\n.sheet-border-options .sheet-border-chevron{margin-inline-start:auto}\n.sheet-border-back{margin:3px}\n.sheet-border-styles{display:grid;gap:2px;padding:3px}\n.sheet-border-line{display:block;width:28px;flex:none;border-top:1px solid currentColor}\n.sheet-border-line[data-line=dashed]{border-top-style:dashed}.sheet-border-line[data-line=dotted]{border-top-style:dotted}.sheet-border-line[data-line=double]{border-top:3px double currentColor}.sheet-border-line[data-line=\"2\"]{border-top-width:2px}.sheet-border-line[data-line=\"3\"]{border-top-width:3px}\n\n/* Keep moving fill handles out of range-drag hit testing. */\n.sheet-scroll[data-selecting=true] .sheet-fill-handle{visibility:hidden;pointer-events:none!important}\n\n:host{font:13px var(--cu-font-body,system-ui)}\n.frame{border:1px solid var(--cu-border,#e5e5e5);background:var(--cu-surface,#fff)}\n.sheet-scroll table{text-align:left;min-width:480px}\n.sheet-scroll th,.sheet-scroll td{box-sizing:border-box}\n.sheet-scroll td:focus-visible{outline:2px solid var(--sheet-selection);outline-offset:-2px}\n.sheet-scroll[data-range-frame=true][data-single-selection=true] td[data-active=true]:not([data-editing=true]):focus-visible,.sheet-scroll[data-header-selection] td[data-selected=true]:not([data-editing=true]):focus-visible{outline:none}\n.filter-trigger{border:0;background:transparent;color:inherit;cursor:pointer;padding:1px 3px;margin-left:4px}\nth[data-filtered=true] .filter-trigger{color:var(--cu-accent,#0067c0)}\n.sheet-filter-dialog{color:inherit;background:var(--cu-surface,#fff);border:1px solid var(--cu-border,#ddd);border-radius:8px;width:min(320px,90vw);padding:12px;font:inherit}\n.sheet-filter-dialog form{display:grid;gap:8px}\n.sheet-filter-values{max-height:260px;overflow:auto;display:grid;gap:4px}\n.sheet-filter-values label{display:flex;gap:6px;align-items:center}.sheet-filter-values label[hidden]{display:none}\n.sheet-filter-actions{display:flex;justify-content:flex-end;gap:6px}\n.sheet-filter-dialog button,.sheet-filter-dialog input[type=search]{font:inherit;color:inherit;background:var(--cu-surface,#fff);border:1px solid var(--cu-border-strong,#888);border-radius:4px;padding:6px}\n";

export function normalizeSheet(value) {
  const source = Array.isArray(value) ? value : [];
  const width = Math.max(1, ...source.map(row => Array.isArray(row) ? row.length : 0));
  if (!source.length) return [[""]];
  return source.map(row => Array.from({ length: width }, (_, index) => String(Array.isArray(row) ? row[index] ?? "" : "")));
}
export function parseCellAddress(address) {
  const match = /^([A-Z])([1-9]\d*)$/i.exec(String(address).trim());
  if (!match) return null;
  return { row: Number(match[2]) - 1, column: match[1].toUpperCase().charCodeAt(0) - 65 };
}
function columnName(index) { return String.fromCharCode(65 + Math.max(0, Math.min(25, index))); }
// Convert viewport rectangles to the scroll container's local CSS coordinates.
export function sheetRangeFrameRect(first,last,viewport,scaleX,scaleY,scrollLeft,scrollTop,clientLeft=0,clientTop=0){
  if(!first||!last||!(scaleX>0)||!(scaleY>0))return null;
  const left=(first.left-viewport.left)/scaleX+scrollLeft-clientLeft,top=(first.top-viewport.top)/scaleY+scrollTop-clientTop;
  const width=(last.right-first.left)/scaleX,height=(last.bottom-first.top)/scaleY;
  return [left,top,width,height].every(Number.isFinite)&&width>0&&height>0?{left,top,width,height}:null;
}
const SHEET_NUMBER_FORMATS=new Set(["general","number","currency","percent","integer","scientific","text","date","time","datetime"]);
const SHEET_DAY_MS=86400000;
export function formatSheetDate(value,format){
  if(value==null||value==="")return "";
  const raw=String(value).trim(),pad=n=>String(n).padStart(2,"0");
  let date="",seconds=0;
  if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)){
    const n=Number(raw);if(!Number.isFinite(n)||n<0||n>=2958466)return value;
    let day=Math.floor(n);seconds=Math.round((n-day)*86400);if(seconds===86400){day++;seconds=0;}
    if(day===60)date="1900-02-29";else{const d=new Date(Date.UTC(1899,11,31)+(day-(day>60?1:0))*SHEET_DAY_MS);if(d.getUTCFullYear()>9999)return value;date=d.toISOString().slice(0,10);}
  }else{
    const iso=/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(raw);
    const time=/^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
    if(iso){const d=new Date(iso[1]+"-"+iso[2]+"-"+iso[3]+"T00:00:00Z");if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==iso.slice(1,4).join("-"))return value;date=iso.slice(1,4).join("-");const h=Number(iso[4]||0),m=Number(iso[5]||0),sec=Number(iso[6]||0);if(h>23||m>59||sec>59)return value;seconds=h*3600+m*60+sec;}
    else if(time&&format==="time"){const h=Number(time[1]),m=Number(time[2]),sec=Number(time[3]||0);if(h>23||m>59||sec>59)return value;seconds=h*3600+m*60+sec;}else return value;
  }
  const clock=pad(Math.floor(seconds/3600))+":"+pad(Math.floor(seconds/60)%60)+":"+pad(seconds%60);
  return format==="time"?clock:format==="datetime"?date+" "+clock:date;
}
// A bounded, zoom-independent export plan. Export never depends on which page is mounted.
export function sheetPngLayout(bounds,widths={},rowHeight=28){
  if(!bounds||![bounds.top,bounds.bottom,bounds.left,bounds.right].every(Number.isInteger)||bounds.top<0||bounds.left<0||bounds.right>25||bounds.bottom<bounds.top||bounds.right<bounds.left)return null;
  const rows=bounds.bottom-bounds.top+1,cols=bounds.right-bounds.left+1;if(rows*cols>20000||rows>8192/rowHeight)return null;
  const columns=Array.from({length:cols},(_,i)=>Math.max(72,Math.min(800,Math.round(Number(widths[columnName(bounds.left+i)])||96))));
  const width=columns.reduce((a,b)=>a+b,0)+1,height=rows*rowHeight+1;
  if(width>8192||height>8192||width*height>16000000)return null;
  return {columns,rows,width,height,rowHeight};
}
const SHEET_BORDER_STYLES=new Set(["solid","dashed","dotted","double"]);
const SHEET_CELL_STYLES=Object.freeze({
  heading:{bold:true,fill:"#e4e4e7",color:"#18181b"},
  input:{fill:"#dbeafe",color:"#1e3a8a"},
  good:{fill:"#dcfce7",color:"#166534"},
  warning:{fill:"#fef3c7",color:"#92400e"},
  total:{bold:true,borderTop:true}
});
export function sheetBorderSpec(style={}){
  const color=/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(style.borderColor||"")?style.borderColor:"var(--cu-text,#242424)";
  const kind=SHEET_BORDER_STYLES.has(style.borderStyle)?style.borderStyle:"solid";
  const width=kind==="double"?3:Math.max(1,Math.min(3,Number(style.borderWidth)||1));
  return width+"px "+kind+" "+color;
}
export function safeSheetLink(value,URLClass=globalThis.URL){
  const raw=String(value??"").trim();if(!/^https?:\/\//i.test(raw)||!URLClass)return "";
  try{const url=new URLClass(raw);return ["http:","https:"].includes(url.protocol)&&url.hostname&&!url.username&&!url.password?url.href:"";}catch{return "";}
}
export function sheetRangesOverlap(a,b){return Boolean(a&&b&&a.top<=b.bottom&&a.bottom>=b.top&&a.left<=b.right&&a.right>=b.left);}
function sheetMergeList(host){return host._sheets?.[host._sheetIndex]?.merges||[];}
function sheetPointInRange(p,m){return Boolean(p&&m&&p.row>=m.top&&p.row<=m.bottom&&p.column>=m.left&&p.column<=m.right);}
function sheetMergeAt(host,p){return sheetMergeList(host).find(m=>sheetPointInRange(p,m));}
function sheetAnchorAddress(host,address){const m=sheetMergeAt(host,parseCellAddress(address));return m?columnName(m.left)+(m.top+1):typeof address==="string"?address.toUpperCase():address;}
export function expandMergedSheetRange(bounds,merges){
  if(!bounds)return null;let next={...bounds},changed=true;
  while(changed){changed=false;for(const m of merges){if(!sheetRangesOverlap(next,m))continue;const expanded={top:Math.min(next.top,m.top),bottom:Math.max(next.bottom,m.bottom),left:Math.min(next.left,m.left),right:Math.max(next.right,m.right)};if(Object.keys(expanded).some(k=>expanded[k]!==next[k])){next=expanded;changed=true;}}}
  return next;
}
export function sheetMergeProblem(bounds,merges,cells,pageSize=100){
  if(!bounds||![bounds.top,bounds.bottom,bounds.left,bounds.right].every(Number.isInteger)||bounds.top<0||bounds.left<0||bounds.right>25||bounds.top>bounds.bottom||bounds.left>bounds.right||(bounds.top===bounds.bottom&&bounds.left===bounds.right))return "Select two or more cells.";
  if(Math.floor(bounds.top/pageSize)!==Math.floor(bounds.bottom/pageSize))return "Merge must stay within one page.";
  if(merges.some(m=>sheetRangesOverlap(m,bounds)))return "Unmerge overlapping cells first.";
  for(let r=bounds.top;r<=bounds.bottom;r++)for(let c=bounds.left;c<=bounds.right;c++){if(r===bounds.top&&c===bounds.left)continue;if(String(cells[r]?.[c]??"")!=="")return "Clear other cells before merging; their data would be lost.";}
  return "";
}
export function normalizeSheetMerges(value,cells){
  if(!Array.isArray(value))return [];const result=[];
  for(const m of value){if(!m||m.bottom>=cells.length||m.right>=(cells[0]?.length||0)||sheetMergeProblem(m,result,cells))continue;result.push({top:m.top,bottom:m.bottom,left:m.left,right:m.right});}
  return result;
}
export function sheetHeaderRange(kind,anchor,end,rowCount,columnCount){
  if(!Number.isInteger(rowCount)||!Number.isInteger(columnCount)||rowCount<1||columnCount<1||columnCount>26)return null;
  const last=columnName(columnCount-1);
  if(kind==="all")return {start:"A1",end:last+rowCount,active:"A1"};
  const count=kind==="row"?rowCount:kind==="column"?columnCount:0;
  if(!Number.isInteger(anchor)||!Number.isInteger(end)||anchor<0||end<0||anchor>=count||end>=count)return null;
  if(kind==="row")return {start:"A"+(anchor+1),end:last+(end+1),active:"A"+(anchor+1)};
  return {start:columnName(anchor)+"1",end:columnName(end)+rowCount,active:columnName(anchor)+"1"};
}
// Structural edits preserve spans; never delete a merged anchor implicitly.
export function shiftSheetMerges(merges,axis,index,remove=false,pageSize=100){
  const lo=axis==="row"?"top":"left",hi=axis==="row"?"bottom":"right",result=[];
  for(const old of merges){const m={...old};
    if(remove){if(index===m[lo])return null;if(index<m[lo]){m[lo]--;m[hi]--;}else if(index<=m[hi])m[hi]--;}
    else if(index<=m[lo]){m[lo]++;m[hi]++;}else if(index<=m[hi])m[hi]++;
    if(m.right>25||Math.floor(m.top/pageSize)!==Math.floor(m.bottom/pageSize))return null;
    if(m.top!==m.bottom||m.left!==m.right)result.push(m);
  }return result;
}
const richKeys=["bold","italic","underline","strike"];
function sheetRichStyle(style){
  const out={};for(const key of richKeys)if(style?.[key]===true)out[key]=true;
  if(/^#[0-9a-f]{6}$/i.test(style?.color||""))out.color=style.color.toLowerCase();
  if(Number.isInteger(style?.size)&&style.size>=8&&style.size<=72)out.size=style.size;
  return out;
}
export function normalizeSheetRichRuns(text,runs){
  if(typeof text!=="string"||text.length>10000||text.trimStart().startsWith("=")||!Array.isArray(runs))return [];
  const result=[];let last=0;
  for(const r of runs.slice(0,10000)){if(!r||!Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<last||r.start<0||r.end<=r.start||r.end>text.length)continue;
    const style=sheetRichStyle(r.style);if(!Object.keys(style).length)continue;const prev=result.at(-1);
    if(prev&&prev.end===r.start&&JSON.stringify(prev.style)===JSON.stringify(style))prev.end=r.end;else result.push({start:r.start,end:r.end,style});last=r.end;
  }return result;
}
export function applySheetRichStyle(text,runs,start,end,patch){
  const old=normalizeSheetRichRuns(text,runs);if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>text.length||start>=end)return old;
  const cuts=[...new Set([0,text.length,start,end,...old.flatMap(r=>[r.start,r.end])])].sort((a,b)=>a-b),result=[];let ri=0;
  for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1];while(old[ri]&&old[ri].end<=a)ri++;const base=old[ri]&&old[ri].start<=a?old[ri].style:{};
    const style=a>=start&&b<=end?(patch===null?{}:{...base,...patch}):base;result.push({start:a,end:b,style});}
  return normalizeSheetRichRuns(text,result);
}
function sheetRichMap(host){return host._sheets?.[host._sheetIndex]?.richText||{};}
function normalizeSheetRichMap(value,cells){
  const out={};if(!value||typeof value!=="object")return out;
  for(const [address,entry] of Object.entries(value)){const p=parseCellAddress(address);if(!p||typeof entry?.text!=="string"||String(cells[p.row]?.[p.column]??"")!==entry.text)continue;const runs=normalizeSheetRichRuns(entry.text,entry.runs);if(runs.length)out[address.toUpperCase()]={text:entry.text,runs};}return out;
}
function appendSheetRichText(node,text,runs,doc){
  node.replaceChildren();let pos=0;
  for(const r of normalizeSheetRichRuns(text,runs)){if(r.start>pos)node.append(doc.createTextNode(text.slice(pos,r.start)));
    const span=doc.createElement("span"),st=r.style;span.textContent=text.slice(r.start,r.end);
    if(st.bold)span.style.fontWeight="700";if(st.italic)span.style.fontStyle="italic";if(st.color)span.style.color=st.color;if(st.size)span.style.fontSize=st.size+"px";
    if(st.underline||st.strike)span.style.textDecoration=[st.underline?"underline":"",st.strike?"line-through":""].filter(Boolean).join(" ");
    node.append(span);pos=r.end;
  }if(pos<text.length)node.append(doc.createTextNode(text.slice(pos)));
}
export function sheetRangeBounds(start,end){
  const a=parseCellAddress(start),b=parseCellAddress(end);if(!a||!b)return null;
  return {top:Math.min(a.row,b.row),bottom:Math.max(a.row,b.row),left:Math.min(a.column,b.column),right:Math.max(a.column,b.column)};
}
export function sheetFillExtent(bounds,target){
  if(!bounds||!target)return null;
  const dr=target.row<bounds.top?target.row-bounds.top:target.row>bounds.bottom?target.row-bounds.bottom:0;
  const dc=target.column<bounds.left?target.column-bounds.left:target.column>bounds.right?target.column-bounds.right:0;
  if(!dr&&!dc)return null;
  return Math.abs(dr)>=Math.abs(dc)?{...bounds,top:dr<0?target.row:bounds.top,bottom:dr>0?target.row:bounds.bottom}:{...bounds,left:dc<0?target.column:bounds.left,right:dc>0?target.column:bounds.right};
}
export function shiftSheetFillFormula(value,dr,dc){
  if(!String(value).startsWith("="))return String(value??"");
  return String(value).replace(/(?<![A-Za-z0-9_.$])([A-Z])([1-9]\d*)(?![A-Za-z0-9_.(])/gi,(_,letter,digit)=>{
    const col=letter.toUpperCase().charCodeAt(0)-65+dc,row=Number(digit)+dr;
    return col<0||col>25||row<1?"#REF!":columnName(col)+row;
  });
}
function cellFrom(cells, address) { const point = parseCellAddress(address); return point && cells[point.row] ? cells[point.row][point.column] ?? "" : null; }
function parseDelimited(text, separator) {
  const rows=[];let row=[],value="",quoted=false;
  for(let i=0;i<text.length;i++){const char=text[i];if(char==='"'&&quoted&&text[i+1]==='"'){value+='"';i++;}else if(char==='"'){quoted=!quoted;}else if(char===separator&&!quoted){row.push(value);value="";}else if((char==="\n"||char==="\r")&&!quoted){if(char==="\r"&&text[i+1]==="\n")i++;row.push(value);if(row.some(cell=>cell!==""))rows.push(row);row=[];value="";}else value+=char;}
  row.push(value);if(row.some(cell=>cell!==""))rows.push(row);return rows.length?rows:[[""]];
}
function downloadBlob(content,name,type,doc){const url=URL.createObjectURL(new Blob([content],{type})),link=doc.createElement("a");link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),0);}

export function calculateSheet(value) {
  const cells = normalizeSheet(value), state = new Map(), results = cells.map(row => row.slice());
  const calculate = (row, column) => {
    const key = `${row}:${column}`;
    if (state.get(key) === "visiting") return "#CYCLE!";
    if (state.has(key)) return state.get(key);
    if (!cells[row] || column >= cells[row].length) return "#REF!";
    const input = String(cells[row][column] ?? "");
    if (!input.startsWith("=")) { state.set(key, input); return input; }
    state.set(key, "visiting");
    const resolve = reference => {
      const target = parseCellAddress(reference); if (!target || !cells[target.row] || target.column >= cells[target.row].length) throw Error("#REF!");
      const result = calculate(target.row, target.column);
      if (typeof result === "string" && result.startsWith("#")) throw Error(result);
      if (result === "") return 0;
      const number = Number(result); return Number.isFinite(number) ? number : NaN;
    };
    let expression = input.slice(1), functionMatch, functionPasses = 0;
    const functionPattern = /\b(SUM|AVERAGE|MIN|MAX|COUNT|COUNTA|PRODUCT|ABS|ROUND|LEN)\(([^()]*)\)/i;
    while ((functionMatch = functionPattern.exec(expression)) && functionPasses++ < 32) {
      const [, rawName, rawArgs] = functionMatch, name = rawName.toUpperCase(), values = [];
      for (const rawArg of rawArgs.split(",").map(part => part.trim()).filter(Boolean)) {
        const range = /^([A-Z][1-9]\d*):([A-Z][1-9]\d*)$/i.exec(rawArg);
        if (range) {
          const start = parseCellAddress(range[1]), end = parseCellAddress(range[2]);
          for (let r = Math.min(start.row, end.row); r <= Math.max(start.row, end.row); r++)
            for (let c = Math.min(start.column, end.column); c <= Math.max(start.column, end.column); c++) {
              const address = `${columnName(c)}${r + 1}`, raw = calculate(r, c);
              if (typeof raw === "string" && raw.startsWith("#")) throw Error(raw);
              values.push(raw === "" ? 0 : raw);
            }
        } else if (/^[A-Z][1-9]\d*$/i.test(rawArg)) {
          const address = parseCellAddress(rawArg), raw = calculate(address.row, address.column);
          if (typeof raw === "string" && raw.startsWith("#")) throw Error(raw);
          values.push(raw);
        } else values.push(Number(rawArg));
      }
      const numbers = values.filter(value => value !== "" && value != null).map(Number).filter(Number.isFinite);
      let result;
      if (name === "SUM") result = numbers.reduce((sum, value) => sum + value, 0);
      else if (name === "AVERAGE") result = numbers.length ? numbers.reduce((sum, value) => sum + value, 0) / numbers.length : NaN;
      else if (name === "MIN") result = numbers.length ? Math.min(...numbers) : 0;
      else if (name === "MAX") result = numbers.length ? Math.max(...numbers) : 0;
      else if (name === "COUNT") result = numbers.length;
      else if (name === "COUNTA") result = values.filter(value => value !== "" && value != null).length;
      else if (name === "PRODUCT") result = numbers.reduce((total, value) => total * value, 1);
      else if (name === "ABS") result = Math.abs(numbers[0]);
      else if (name === "ROUND") { const scale = 10 ** Math.max(-10, Math.min(10, numbers[1] || 0)); result = Math.round(numbers[0] * scale) / scale; }
      else result = String(values[0] ?? "").length;
      expression = expression.slice(0, functionMatch.index) + String(result) + expression.slice(functionMatch.index + functionMatch[0].length);
    }
    const outcome = evaluateFormula(expression, resolve);
    let result = outcome.valid ? outcome.result : outcome.error.startsWith("#") ? outcome.error : /division by zero/i.test(outcome.error) ? "#DIV/0!" : "#VALUE!";
    state.set(key, result); return result;
  };
  for (let row = 0; row < cells.length; row++) for (let column = 0; column < cells[row].length; column++) results[row][column] = calculate(row, column);
  return results;
}

export class CuSpreadsheet extends BrowserElement {
  static get observedAttributes() { return ["readonly","page-size","caption","loading","error"]; }
  constructor() {
    super();
    // Worksheet owns rendering, state, editing and event lifecycle.
    const root=mount(this,spreadsheetCss,'<div class="frame"><div class="scroll"><table aria-label="Spreadsheet"><caption></caption><colgroup></colgroup><thead></thead><tbody></tbody></table></div></div>');
    this._table=root.querySelector("table");this._head=this._table.tHead;this._body=this._table.tBodies[0];this._colgroup=this._table.querySelector("colgroup");
    this._columns=[];this._rows=[];this._visiblePageRows=[];this._hiddenColumns=new Set();this._columnFilters=new Map();this._page=1;
    this._prev={disabled:true};this._next={disabled:true};this._current={textContent:"1 / 1"};
    this._filterDialog=this.ownerDocument.createElement("dialog");this._filterDialog.className="sheet-filter-dialog";
    this._filterDialog.innerHTML='<form method="dialog"><strong class="sheet-filter-title"></strong><input type="search" placeholder="Search values" aria-label="Search values"><div class="sheet-filter-values"></div><div class="sheet-filter-actions"><button value="cancel">Cancel</button><button value="clear">Clear filter</button><button value="apply">Apply</button></div></form>';
    root.append(this._filterDialog);
    this._filterDialog.querySelector("input").addEventListener("input",e=>{const query=e.target.value.toLowerCase();for(const item of this._filterDialog.querySelectorAll(".sheet-filter-values label"))item.hidden=!item.textContent.toLowerCase().includes(query);});
    this._filterDialog.addEventListener("close",()=>{const key=this._filterKey,action=this._filterDialog.returnValue;if(action==="clear")this.clearColumnFilter(key);else if(action==="apply"){const selected=[...this._filterDialog.querySelectorAll(".sheet-filter-values input:checked")].map(el=>this._filterValues[Number(el.value)].value);this.setColumnFilter(key,selected);}});
    this._cells = normalizeSheet([]); this._sheets = [{ name: "Sheet 1", cells: this._cells }]; this._sheetIndex = 0;
    this._activeAddress = "A1"; this._formats = {}; this._cellStyles = {}; this._columnWidths = {}; this._history = []; this._future = []; this._previousCells = null;
    this._rangeStart = "A1"; this._rangeEnd = "A1";
    this._filtersEnabled = false; this._gridlines = true;this._focusCell=false;
    this._frame = this.shadowRoot.querySelector(".frame"); this._scroll = this.shadowRoot.querySelector(".scroll");
    this._scroll.classList.add("sheet-scroll");
    this._rangeFrame=this.ownerDocument.createElement("div");this._rangeFrame.className="sheet-range-frame";this._rangeFrame.hidden=true;this._rangeFrame.setAttribute("aria-hidden","true");this._scroll.append(this._rangeFrame);
    const ribbon = this.ownerDocument.createElement("div"); ribbon.className = "sheet-ribbon"; ribbon.innerHTML = "<cu-toolbar class=\"sheet-tools\" variant=\"flat\" aria-label=\"Spreadsheet tools\"><div class=\"sheet-tool-group\"><cu-icon-button size=\"sm\" name=\"undo-2\" label=\"Undo (Ctrl+Z)\" title=\"Undo (Ctrl+Z)\" data-action=\"undo\"></cu-icon-button><cu-icon-button size=\"sm\" name=\"redo-2\" label=\"Redo (Ctrl+Y)\" title=\"Redo (Ctrl+Y)\" data-action=\"redo\"></cu-icon-button><cu-icon-button size=\"sm\" name=\"scissors\" label=\"Cut\" title=\"Cut\" data-action=\"cut\"></cu-icon-button><cu-icon-button size=\"sm\" name=\"copy\" label=\"Copy\" title=\"Copy\" data-action=\"copy\"></cu-icon-button><cu-icon-button size=\"sm\" name=\"clipboard-paste\" label=\"Paste\" title=\"Paste\" data-action=\"paste\"></cu-icon-button></div><div class=\"sheet-tool-group\"><cu-icon-button size=\"sm\" name=\"paint-roller\" label=\"Format painter\" title=\"Format painter\" data-action=\"format-painter\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"remove-formatting\" label=\"Clear formatting\" title=\"Clear formatting\" data-action=\"clear-format\"></cu-icon-button></div><div class=\"sheet-tool-group\"><cu-select aria-label=\"Font family\" title=\"Font family\"><option value=\"Arial\">Arial</option><option value=\"Calibri\">Calibri</option><option value=\"Segoe UI\">Segoe UI</option><option value=\"Verdana\">Verdana</option><option value=\"Georgia\">Georgia</option><option value=\"Consolas\">Consolas</option></cu-select><cu-icon-button size=\"sm\" name=\"minus\" label=\"Decrease font size\" title=\"Decrease font size\" data-action=\"font-down\"></cu-icon-button><cu-select aria-label=\"Font size\" title=\"Font size\"><option value=\"8\">8</option><option value=\"9\">9</option><option value=\"10\">10</option><option value=\"11\">11</option><option value=\"12\">12</option><option value=\"13\">13</option><option value=\"14\">14</option><option value=\"15\">15</option><option value=\"16\">16</option><option value=\"17\">17</option><option value=\"18\">18</option><option value=\"19\">19</option><option value=\"20\">20</option><option value=\"21\">21</option><option value=\"22\">22</option><option value=\"23\">23</option><option value=\"24\">24</option><option value=\"25\">25</option><option value=\"26\">26</option><option value=\"27\">27</option><option value=\"28\">28</option><option value=\"29\">29</option><option value=\"30\">30</option><option value=\"31\">31</option><option value=\"32\">32</option><option value=\"33\">33</option><option value=\"34\">34</option><option value=\"35\">35</option><option value=\"36\">36</option><option value=\"37\">37</option><option value=\"38\">38</option><option value=\"39\">39</option><option value=\"40\">40</option><option value=\"41\">41</option><option value=\"42\">42</option><option value=\"43\">43</option><option value=\"44\">44</option><option value=\"45\">45</option><option value=\"46\">46</option><option value=\"47\">47</option><option value=\"48\">48</option><option value=\"49\">49</option><option value=\"50\">50</option><option value=\"51\">51</option><option value=\"52\">52</option><option value=\"53\">53</option><option value=\"54\">54</option><option value=\"55\">55</option><option value=\"56\">56</option><option value=\"57\">57</option><option value=\"58\">58</option><option value=\"59\">59</option><option value=\"60\">60</option><option value=\"61\">61</option><option value=\"62\">62</option><option value=\"63\">63</option><option value=\"64\">64</option><option value=\"65\">65</option><option value=\"66\">66</option><option value=\"67\">67</option><option value=\"68\">68</option><option value=\"69\">69</option><option value=\"70\">70</option><option value=\"71\">71</option><option value=\"72\">72</option></cu-select><cu-icon-button size=\"sm\" name=\"plus\" label=\"Increase font size\" title=\"Increase font size\" data-action=\"font-up\"></cu-icon-button><cu-icon-button size=\"sm\" name=\"bold\" label=\"Bold\" title=\"Bold\" data-action=\"bold\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"italic\" label=\"Italic\" title=\"Italic\" data-action=\"italic\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"underline\" label=\"Underline\" title=\"Underline\" data-action=\"underline\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"strikethrough\" label=\"Strikethrough\" title=\"Strikethrough\" data-action=\"strike\" toggle></cu-icon-button></div><div class=\"sheet-tool-group\"><cu-popover title=\"Text color\" data-color-palette><cu-icon-button slot=\"trigger\" class=\"color-trigger\" data-color-trigger=\"color\" size=\"sm\" name=\"baseline\" label=\"Text color\" title=\"Text color\"></cu-icon-button><div slot=\"content\" class=\"color-popup\"><cu-color-palette compact aria-label=\"Text color\" data-style-color=\"color\" default-label=\"Default\"></cu-color-palette></div></cu-popover><cu-popover title=\"Cell fill color\" data-color-palette><cu-icon-button slot=\"trigger\" class=\"color-trigger\" data-color-trigger=\"fill\" size=\"sm\" name=\"paint-bucket\" label=\"Cell fill color\" title=\"Cell fill color\"></cu-icon-button><div slot=\"content\" class=\"color-popup\"><cu-color-palette compact aria-label=\"Cell fill color\" data-style-color=\"fill\" default-label=\"No fill\"></cu-color-palette></div></cu-popover><cu-popover title=\"Cell borders\" data-border-popup><cu-icon-button slot=\"trigger\" size=\"sm\" name=\"grid-2x2\" label=\"Cell borders\" title=\"Cell borders\" data-action=\"border-menu\" aria-haspopup=\"dialog\" aria-expanded=\"false\"></cu-icon-button><div slot=\"content\" class=\"sheet-border-panel\"><div data-border-view=\"main\"><div class=\"sheet-border-grid\" role=\"group\" aria-label=\"Border patterns\"><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"all\" aria-label=\"All borders\" title=\"All borders\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M4 4H20V20H4Z\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M4 12H20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12 4V20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"inner\" aria-label=\"Inner borders\" title=\"Inner borders\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M4 12H20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12 4V20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"horizontal\" aria-label=\"Inner horizontal borders\" title=\"Inner horizontal borders\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M4 12H20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"vertical\" aria-label=\"Inner vertical borders\" title=\"Inner vertical borders\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M12 4V20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"outer\" aria-label=\"Outer borders\" title=\"Outer borders\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M4 4H20V20H4Z\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"none\" aria-label=\"No borders\" title=\"No borders\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"top\" aria-label=\"Top border\" title=\"Top border\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M4 4H20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"left\" aria-label=\"Left border\" title=\"Left border\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M4 4V20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"bottom\" aria-label=\"Bottom border\" title=\"Bottom border\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M4 20H20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-mode=\"right\" aria-label=\"Right border\" title=\"Right border\"><svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\"><path d=\"M4 4H20V20H4Z M4 12H20 M12 4V20\" stroke=\"currentColor\" stroke-opacity=\".26\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M20 4V20\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></cu-button></div><div class=\"sheet-border-options\"><cu-button size=\"sm\" variant=\"subtle\" data-border-section=\"color\"><cu-icon name=\"paintbrush\" size=\"15\"></cu-icon><span>Border color</span><cu-icon class=\"sheet-border-chevron\" name=\"chevron-right\" size=\"13\"></cu-icon></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-section=\"style\"><cu-icon name=\"sliders-horizontal\" size=\"15\"></cu-icon><span>Border style</span><cu-icon class=\"sheet-border-chevron\" name=\"chevron-right\" size=\"13\"></cu-icon></cu-button></div></div><div data-border-view=\"color\" hidden><cu-button class=\"sheet-border-back\" size=\"sm\" variant=\"subtle\" data-border-section=\"main\"><cu-icon name=\"chevron-left\" size=\"14\"></cu-icon> Borders</cu-button><cu-color-palette compact aria-label=\"Border color\" data-style-color=\"borderColor\" default-label=\"Default\"></cu-color-palette></div><div data-border-view=\"style\" hidden><cu-button class=\"sheet-border-back\" size=\"sm\" variant=\"subtle\" data-border-section=\"main\"><cu-icon name=\"chevron-left\" size=\"14\"></cu-icon> Borders</cu-button><div class=\"sheet-border-styles\" role=\"group\" aria-label=\"Border styles\"><cu-button size=\"sm\" variant=\"subtle\" data-border-style=\"solid\" aria-label=\"Solid\"><span class=\"sheet-border-line\" data-line=\"solid\" aria-hidden=\"true\"></span><span>Solid</span></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-style=\"dashed\" aria-label=\"Dashed\"><span class=\"sheet-border-line\" data-line=\"dashed\" aria-hidden=\"true\"></span><span>Dashed</span></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-style=\"dotted\" aria-label=\"Dotted\"><span class=\"sheet-border-line\" data-line=\"dotted\" aria-hidden=\"true\"></span><span>Dotted</span></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-style=\"double\" aria-label=\"Double\"><span class=\"sheet-border-line\" data-line=\"double\" aria-hidden=\"true\"></span><span>Double</span></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-style=\"1\" aria-label=\"Thin\"><span class=\"sheet-border-line\" data-line=\"1\" aria-hidden=\"true\"></span><span>Thin</span></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-style=\"2\" aria-label=\"Medium\"><span class=\"sheet-border-line\" data-line=\"2\" aria-hidden=\"true\"></span><span>Medium</span></cu-button><cu-button size=\"sm\" variant=\"subtle\" data-border-style=\"3\" aria-label=\"Thick\"><span class=\"sheet-border-line\" data-line=\"3\" aria-hidden=\"true\"></span><span>Thick</span></cu-button></div></div></div></cu-popover><cu-popover title=\"Border color\" data-color-palette><cu-icon-button slot=\"trigger\" class=\"color-trigger\" data-color-trigger=\"borderColor\" size=\"sm\" name=\"paintbrush\" label=\"Border color\" title=\"Border color\"></cu-icon-button><div slot=\"content\" class=\"color-popup\"><cu-color-palette compact aria-label=\"Border color\" data-style-color=\"borderColor\" default-label=\"Default\"></cu-color-palette></div></cu-popover><cu-icon-button size=\"sm\" name=\"sliders-horizontal\" label=\"Border style\" title=\"Border style\" data-action=\"border-style\" aria-haspopup=\"menu\" aria-expanded=\"false\"></cu-icon-button><cu-icon-button size=\"sm\" name=\"layers\" label=\"Cell styles\" title=\"Cell styles\" data-action=\"cell-styles\" aria-haspopup=\"menu\" aria-expanded=\"false\"></cu-icon-button></div><div class=\"sheet-tool-group\"><cu-icon-button size=\"sm\" name=\"align-left\" label=\"Align left\" title=\"Align left\" data-action=\"align-left\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"align-center\" label=\"Align center\" title=\"Align center\" data-action=\"align-center\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"align-right\" label=\"Align right\" title=\"Align right\" data-action=\"align-right\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"arrow-up-to-line\" label=\"Align top\" title=\"Align top vertically\" data-action=\"valign-top\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"fold-vertical\" label=\"Align middle\" title=\"Align middle vertically\" data-action=\"valign-middle\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"arrow-down-to-line\" label=\"Align bottom\" title=\"Align bottom vertically\" data-action=\"valign-bottom\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"wrap-text\" label=\"Wrap text\" title=\"Wrap text\" data-action=\"wrap\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"table-cells-merge\" label=\"Merge cells\" title=\"Merge / Unmerge cells\" data-action=\"merge-menu\" aria-haspopup=\"menu\" aria-expanded=\"false\"></cu-icon-button></div><div class=\"sheet-tool-group\"><cu-icon-button size=\"sm\" name=\"link\" label=\"Insert or edit hyperlink\" title=\"Insert or edit hyperlink\" data-action=\"insert-link\"></cu-icon-button></div><div class=\"sheet-tool-group\"><cu-select aria-label=\"Number format\" title=\"Number format\"><option value=\"general\">General</option><option value=\"number\">Number</option><option value=\"currency\">Currency</option><option value=\"percent\">Percent</option><option value=\"integer\">Integer</option><option value=\"scientific\">Scientific</option><option value=\"text\">Text</option><option value=\"date\">Date</option><option value=\"time\">Time</option><option value=\"datetime\">Date &amp; time</option></cu-select><cu-button size=\"sm\" variant=\"subtle\" data-action=\"currency\" title=\"Currency\" aria-label=\"Currency\">$</cu-button><cu-button size=\"sm\" variant=\"subtle\" data-action=\"percent\" title=\"Percent\" aria-label=\"Percent\">%</cu-button><cu-button size=\"sm\" variant=\"subtle\" data-action=\"decimal-down\" title=\"Decrease decimals\" aria-label=\"Decrease decimals\">.0−</cu-button><cu-button size=\"sm\" variant=\"subtle\" data-action=\"decimal-up\" title=\"Increase decimals\" aria-label=\"Increase decimals\">.0+</cu-button></div><div class=\"sheet-tool-group\"><cu-icon-button size=\"sm\" name=\"sigma\" label=\"AutoSum\" title=\"AutoSum\" data-action=\"sum\"></cu-icon-button><cu-icon-button size=\"sm\" name=\"filter\" label=\"Toggle filters\" title=\"Toggle filters\" data-action=\"toggle-filters\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"grid-2x2\" label=\"Show or hide gridlines\" title=\"Show or hide gridlines\" data-action=\"gridlines\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"scan-line\" label=\"Focus cell\" title=\"Focus cell\" data-action=\"focus-cell\" toggle></cu-icon-button><cu-icon-button size=\"sm\" name=\"image-down\" label=\"Export selection as PNG\" title=\"Export selection as PNG\" data-action=\"export-png\"></cu-icon-button></div></cu-toolbar><div class=\"sheet-more\"><cu-icon-button size=\"sm\" name=\"ellipsis\" label=\"More spreadsheet actions\" title=\"More spreadsheet actions\" aria-haspopup=\"menu\" aria-expanded=\"false\"></cu-icon-button></div><input type=\"file\" accept=\".csv,.tsv,.json,text/csv,text/tab-separated-values,application/json\" hidden>";
    const formula = this.ownerDocument.createElement("div"); formula.className = "sheet-formula"; formula.innerHTML = '<cu-text-field class="sheet-name" aria-label="Cell address" value="A1"></cu-text-field><span class="sheet-fx" aria-hidden="true">fx</span><cu-text-field class="sheet-formula-value" aria-label="Cell value or formula" title="Enter to apply, Escape to cancel" aria-keyshortcuts="Enter Escape"></cu-text-field>';
    this._frame.insertBefore(formula, this._scroll); this._frame.insertBefore(ribbon, formula); this._ribbon = ribbon; this._formulaBar = formula;
    this._tools = ribbon.querySelector("cu-toolbar");
    this._nameInput = formula.querySelector(".sheet-name"); this._formulaInput = formula.querySelector(".sheet-formula-value"); this._numberFormat = this._tools.querySelector('[aria-label="Number format"]'); this._fileInput = ribbon.querySelector("input[type=file]");
    const bottom=this.ownerDocument.createElement("div");bottom.className="sheet-bottom";bottom.innerHTML='<div class="sheet-bottom-actions"><cu-icon-button size="sm" name="plus" label="Add worksheet" title="Add worksheet" data-sheet-action="add"></cu-icon-button><cu-icon-button size="sm" name="menu" label="All worksheets" title="All worksheets" data-sheet-action="list" aria-haspopup="menu" aria-expanded="false"></cu-icon-button></div><div class="sheet-tabs" role="tablist" aria-label="Worksheets"></div>';
    this._sheetTabs=bottom.querySelector(".sheet-tabs");this._addSheetButton=bottom.querySelector('[data-sheet-action="add"]');this._sheetListButton=bottom.querySelector('[data-sheet-action="list"]');this._addSheetButton.addEventListener("cu-press",e=>{e.stopPropagation();if(this.addSheet())this._focusSheetTab(this._sheetIndex);});this._sheetListButton.addEventListener("cu-press",e=>{e.stopPropagation();this._openSheetList();});this._frame.after(bottom);
    const status=this.ownerDocument.createElement("div");status.className="sheet-statusbar";status.innerHTML='<span class="sheet-status" role="status" aria-live="polite">Ready</span><cu-icon-button size="sm" name="chevron-left" label="Previous rows" data-page="-1"></cu-icon-button><span class="sheet-page"></span><cu-icon-button size="sm" name="chevron-right" label="Next rows" data-page="1"></cu-icon-button><cu-icon-button size="sm" name="minus" label="Zoom out" data-action="zoom-out"></cu-icon-button><span class="sheet-zoom">100%</span><cu-icon-button size="sm" name="plus" label="Zoom in" data-action="zoom-in"></cu-icon-button>';
    this._status=status.querySelector(".sheet-status");this._sheetPage=status.querySelector(".sheet-page");this._zoomLabel=status.querySelector(".sheet-zoom");this._pagePrev=status.querySelector('[data-page="-1"]');this._pageNext=status.querySelector('[data-page="1"]');bottom.after(status);
    status.addEventListener("cu-press",e=>{e.stopPropagation();const el=e.target;if(el.dataset.page)this.page=this.page+Number(el.dataset.page);else if(el.dataset.action)this._action(el.dataset.action);});
    this._sheetMenu=this.ownerDocument.createElement("cu-context-menu");this._sheetMenu.setAttribute("aria-label","Worksheet actions");this.shadowRoot.append(this._sheetMenu);
    this._sheetMenu.addEventListener("cu-close",()=>{this._sheetMenuTrigger?.setAttribute("aria-expanded","false");this._sheetMenuTrigger=null;});
    this._sheetMenu.addEventListener("cu-select",e=>{e.stopPropagation();const value=e.detail.value,i=this._menuSheetIndex;if(value.startsWith("sheet:")){const index=Number(value.slice(6));this._switchSheet(index);this._focusSheetTab(this._sheetIndex);}else if(value==="rename")this._renameSheet(i);else if(value==="delete")this._deleteSheet(i);});
    this._renameDialog=this.ownerDocument.createElement("cu-dialog");this._renameDialog.setAttribute("title","Rename worksheet");this._renameDialog.innerHTML='<cu-text-field label="Worksheet name" maxlength="31"></cu-text-field><cu-button slot="actions" variant="subtle" data-rename="cancel">Cancel</cu-button><cu-button slot="actions" variant="accent" data-rename="save">Rename</cu-button>';this.shadowRoot.append(this._renameDialog);
    this._renameInput=this._renameDialog.querySelector("cu-text-field");this._renameDialog.addEventListener("cu-press",e=>{e.stopPropagation();if(e.target.dataset.rename==="cancel")this._renameDialog.close();else if(e.target.dataset.rename==="save")this._commitRename();});this._renameInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();this._commitRename();}});
    this._deleteDialog=this.ownerDocument.createElement("cu-confirm-dialog");this._deleteDialog.setAttribute("title","Delete worksheet");this._deleteDialog.setAttribute("confirm-label","Delete");this._deleteDialog.setAttribute("danger-confirm","");this.shadowRoot.append(this._deleteDialog);this._deleteDialog.addEventListener("cu-action",e=>{e.stopPropagation();if(e.detail.action==="confirm")this._commitDeleteSheet();});
    this._ribbon.addEventListener("cu-press",e=>{e.stopPropagation();const action=e.target.dataset.action;if(action&&action!=="border-menu")this._action(action);});
    this._moreButton=ribbon.querySelector(".sheet-more cu-icon-button");this._moreMenu=this.ownerDocument.createElement("cu-context-menu");this._moreMenu.setAttribute("aria-label","More spreadsheet actions");this.shadowRoot.append(this._moreMenu);
    this._moreButton.addEventListener("cu-press",e=>{e.stopPropagation();if(this._moreMenu.open){this._moreMenu.hide(true);return;}this._moreMenu.items=this._moreActions();const rect=this._moreButton.getBoundingClientRect();this._moreMenu.showAt(rect.left,rect.bottom,this._moreButton);this._moreButton.setAttribute("aria-expanded","true");});
    this._moreMenu.addEventListener("cu-close",()=>this._moreButton.setAttribute("aria-expanded","false"));
    this._moreMenu.addEventListener("cu-select",e=>{e.stopPropagation();this._action(e.detail.value);});
    this._borderButton=ribbon.querySelector('[data-action="border-menu"]');this._borderMenu=this._borderButton.closest("cu-popover");
    this._borderMenu.addEventListener("cu-open",()=>this._showBorderSection("main",false));
    this._borderMenu.addEventListener("cu-close",()=>this._showBorderSection("main",false));
    this._borderMenu.addEventListener("cu-press",e=>{
      const {borderMode,borderSection,borderStyle}=e.target.dataset;
      if(!borderMode&&!borderSection&&!borderStyle)return;e.stopPropagation();if(this.readonly)return;
      if(borderSection){this._showBorderSection(borderSection);return;}
      if(borderMode)this._applyBorders(borderMode);else this._applyBorderStyle(borderStyle);
      this._borderMenu.hide();this._focusSelectionCell();
    });
    this._styleMenu=this.ownerDocument.createElement("cu-context-menu");this.shadowRoot.append(this._styleMenu);
    this._styleMenu.addEventListener("cu-close",()=>{this._styleTrigger?.setAttribute("aria-expanded","false");this._styleTrigger=null;});
    this._styleMenu.addEventListener("cu-select",e=>{e.stopPropagation();const value=e.detail.value;if(value.startsWith("border:"))this._applyBorderStyle(value.slice(7));else if(value.startsWith("preset:"))this._applyCellPreset(value.slice(7));else if(value==="merge:normal")this._mergeSelection(false);else if(value==="merge:center")this._mergeSelection(true);else if(value==="merge:unmerge")this._unmergeSelection();});
    this._linkDialog=this.ownerDocument.createElement("cu-dialog");this._linkDialog.setAttribute("title","Cell hyperlink");
    this._linkDialog.innerHTML='<div class="sheet-link-fields"><cu-text-field label="Web address" type="url" placeholder="https://example.com" hint="HTTP or HTTPS links only"></cu-text-field></div><cu-button slot="actions" variant="subtle" data-link-action="remove">Remove link</cu-button><cu-button slot="actions" variant="subtle" data-link-action="cancel">Cancel</cu-button><cu-button slot="actions" variant="accent" data-link-action="save">Apply</cu-button>';
    this.shadowRoot.append(this._linkDialog);this._linkInput=this._linkDialog.querySelector("cu-text-field");
    this._linkDialog.addEventListener("cu-press",e=>{e.stopPropagation();const action=e.target.dataset.linkAction;if(action==="cancel")this._linkDialog.close();else if(action==="remove")this._commitLink(true);else if(action==="save")this._commitLink(false);});
    this._linkInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();this._commitLink(false);}});
    this._richDialog=this.ownerDocument.createElement("cu-dialog");this._richDialog.setAttribute("title","Format text in cell");
    this._richDialog.innerHTML='<cu-text-area label="Select the text to format" readonly rows="3"></cu-text-area><div class="sheet-rich-tools"><cu-icon-button name="bold" label="Bold" data-rich-action="bold"></cu-icon-button><cu-icon-button name="italic" label="Italic" data-rich-action="italic"></cu-icon-button><cu-icon-button name="underline" label="Underline" data-rich-action="underline"></cu-icon-button><cu-icon-button name="strikethrough" label="Strikethrough" data-rich-action="strike"></cu-icon-button><cu-color-picker compact aria-label="Text color" value="#18181b"></cu-color-picker><cu-select aria-label="Text size"><option value="">Size</option>'+[8,10,12,14,16,18,20,24,32,48,72].map(n=>'<option value="'+n+'">'+n+'</option>').join("")+'</cu-select><cu-icon-button name="remove-formatting" label="Clear selected formatting" data-rich-action="clear"></cu-icon-button></div><div class="sheet-rich-help" role="status">Select characters above, then choose a format.</div><div class="sheet-rich-preview" aria-label="Formatted text preview"></div><cu-button slot="actions" variant="subtle" data-rich-action="cancel">Cancel</cu-button><cu-button slot="actions" variant="accent" data-rich-action="save">Apply</cu-button>';
    this.shadowRoot.append(this._richDialog);this._richInput=this._richDialog.querySelector("cu-text-area");this._richPreview=this._richDialog.querySelector(".sheet-rich-preview");this._richHelp=this._richDialog.querySelector(".sheet-rich-help");
    const native=this._richInput.shadowRoot.querySelector("textarea");for(const type of ["select","pointerup","keyup","input","blur"])native.addEventListener(type,()=>{if(this._richDraft&&native.selectionEnd>native.selectionStart)this._richDraft.selection=[native.selectionStart,native.selectionEnd];});
    this._richDialog.addEventListener("cu-press",e=>{e.stopPropagation();const action=e.target.dataset.richAction;if(action==="cancel"){this._richDraft=null;this._richDialog.close();}else if(action==="save")this._commitRichText();else if(action==="clear")this._formatRichSelection(null);else if(richKeys.includes(action)){const d=this._richDraft;if(d){const [a,b]=d.selection,enabled=d.runs.some(r=>r.start<=a&&r.end>=b&&r.style[action]);this._formatRichSelection({[action]:!enabled});}}});
    this._richDialog.querySelector("cu-color-picker").addEventListener("cu-change",e=>{e.stopPropagation();this._formatRichSelection({color:e.target.value});});
    this._richDialog.querySelector("cu-select").addEventListener("cu-change",e=>{e.stopPropagation();const size=Number(e.target.value);if(size)this._formatRichSelection({size});});
    for(const trigger of ribbon.querySelectorAll("[data-color-trigger]"))trigger.addEventListener("cu-press",e=>e.stopPropagation());
    this._numberFormat.addEventListener("cu-change",e=>{e.stopPropagation();this._applyFormat(this._numberFormat.value);});
    for(const [label,key] of [["Font size","fontSize"],["Font family","fontFamily"]]){const field=this._ribbon.querySelector('[aria-label="'+label+'"]');field.addEventListener("cu-change",e=>{e.stopPropagation();this._applyStyle(key,key==="fontSize"?field.value+"px":field.value);});}
    this._recentSheetColors=[];
    for(const input of this._ribbon.querySelectorAll("cu-color-palette[data-style-color]")){
      const popover=input.closest("cu-popover");
      popover.addEventListener("cu-close",()=>input.resetCustom());
      input.addEventListener("cu-change",e=>{e.stopPropagation();if(this.readonly)return;
        const value=e.detail.value;if(value!==""&&!/^#[0-9a-f]{6}$/i.test(value))return;
        this._recentSheetColors=input.recentColors;this._applySheetColor(input.dataset.styleColor,value);popover.hide();this._focusSelectionCell();
      });
    }
    for(const root of [this._ribbon,this._formulaBar])for(const type of ["cu-input","cu-change"])root.addEventListener(type,e=>e.stopPropagation());
    this._nameInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();this._focusAddress(this._nameInput.value);}});
    this._formulaInput.addEventListener("keydown",event=>this._handleFormulaBarKey(event));
    this._spreadsheetMenu=this.ownerDocument.createElement("cu-context-menu");this.shadowRoot.append(this._spreadsheetMenu);
    this._spreadsheetMenu.addEventListener("cu-select",event=>{event.stopPropagation();this._runSpreadsheetMenuAction(event.detail.value);});
    this._scroll.addEventListener("contextmenu",event=>this._openSpreadsheetMenu(event),true);
    this._scroll.addEventListener("keydown",event=>{if(event.key==="ContextMenu"||(event.shiftKey&&event.key==="F10"))this._openSpreadsheetMenu(event,true);},true);
    this._scroll.addEventListener("focusin", event => { const cell = event.target.closest("td[data-row-id][data-column-key]"); if (cell) this._activateCell(cell); });
    this._scroll.addEventListener("pointerdown",event=>{
      if(event.button!==0||event.isPrimary===false||this._fillDrag)return;
      // A fresh primary press must recover even after an interrupted gesture.
      this._resetRangeDrag();
      if(this._startHeaderSelection(event)||this._startCellSelection(event))this._scroll.dataset.selecting="true";
    },true);
    this._selectionMove=event=>this._moveRangeSelection(event);
    this._selectionUp=event=>this._finishRangeSelection(event,true);
    this._selectionCancel=event=>this._finishRangeSelection(event,false);
    this._selectionBlur=()=>this._resetRangeDrag();
    // Local event handling remains authoritative even in nested shadow roots.
    this._scroll.addEventListener("pointermove",this._selectionMove);
    this._scroll.addEventListener("pointerup",this._selectionUp);
    this._scroll.addEventListener("pointercancel",this._selectionCancel);
    this._scroll.addEventListener("click",event=>this._handleSelectionClick(event));
    this._scroll.addEventListener("pointermove",event=>this._updateIntersectionCursor(event));
    for(const type of ["pointerleave","pointerdown","pointercancel","scroll"])this._scroll.addEventListener(type,()=>this._clearIntersectionCursor());
    this._scroll.addEventListener("scroll",()=>this._refreshRangeFrame());
    this._scroll.addEventListener("keydown",event=>{this._clearIntersectionCursor();if(this._handleHeaderKey(event))event.stopPropagation();else this._handleSheetKey(event);},true);
    this._scroll.addEventListener("copy", event => this._copy(event)); this._scroll.addEventListener("cut", event => this._copy(event, true)); this._scroll.addEventListener("paste", event => this._paste(event));
    this._fileInput.addEventListener("change", () => this._importFile());
    this._computedCache = calculateSheet(this._cells);
  }
  connectedCallback(){
    this._syncGrid();
    this._selectionDocument=this.ownerDocument;
    this._selectionDocument.addEventListener("pointermove",this._selectionMove,true);
    this._selectionDocument.addEventListener("pointerup",this._selectionUp,true);
    this._selectionDocument.addEventListener("pointercancel",this._selectionCancel,true);
    this._selectionDocument.defaultView?.addEventListener("blur",this._selectionBlur);
    const Observer=this.ownerDocument.defaultView?.ResizeObserver;
    if(Observer&&!this._rangeResizeObserver){this._rangeResizeObserver=new Observer(()=>this._refreshRangeFrame());this._rangeResizeObserver.observe(this._table);this._rangeResizeObserver.observe(this._scroll);}
  }
  disconnectedCallback(){this._selectionDocument?.removeEventListener("pointermove",this._selectionMove,true);this._selectionDocument?.removeEventListener("pointerup",this._selectionUp,true);this._selectionDocument?.removeEventListener("pointercancel",this._selectionCancel,true);this._selectionDocument?.defaultView?.removeEventListener("blur",this._selectionBlur);this._selectionDocument=null;this._resetRangeDrag();this._rangeResizeObserver?.disconnect();this._rangeResizeObserver=null;this._cancelFillDrag();this._hideFilterPanel();}
  attributeChangedCallback(name,oldValue,newValue){if(!this._ribbon||oldValue===newValue||!this.isConnected)return;if(name==="readonly"){if(this.readonly){this._cancelFillDrag();this._formatPainter=null;}this._syncGrid();}else this._render();}
  get cells() { return normalizeSheet(this._cells); }
  set cells(value) { this._headerSelection=null;this._sheets[this._sheetIndex].merges=[];this._sheets[this._sheetIndex].richText={};this._cells = normalizeSheet(value); this._sheets[this._sheetIndex].cells = this._cells; this._previousCells = normalizeSheet(this._cells); if (this.isConnected) this._syncGrid(); }
  get computedCells() { return calculateSheet(this._cells); }
  get readonly() { return this.hasAttribute("readonly"); } set readonly(value) { this.toggleAttribute("readonly", Boolean(value)); }
  getCell(address) { return cellFrom(this._cells, address); }
  getComputedCell(address) { const point = parseCellAddress(address); return point && this._computedCache?.[point.row] ? this._computedCache[point.row][point.column] ?? null : null; }
  setCell(address, value) { address=sheetAnchorAddress(this,address);const point = parseCellAddress(address); if (!point || this.readonly) return false; while (this._cells.length <= point.row) this._cells.push(Array(this._cells[0]?.length || 1).fill("")); while (this._cells[point.row].length <= point.column) this._cells[point.row].push(""); this._recordHistory(); this._cells[point.row][point.column] = String(value ?? ""); this._sheets[this._sheetIndex].cells = this._cells; this._syncGrid(); notify(this, "cu-cell-change", { id: String(point.row + 1), key: columnName(point.column), cellValue: this._cells[point.row][point.column], row: this._rows[point.row] }); return true; }
  _pageSize() { return 100; }
  _render() { this._spreadsheetMenu?.hide();this._clearIntersectionCursor();if(this._fillDrag)this._cancelFillDrag();if(!this._table||!this._scroll||!this._colgroup)return;this._renderWorksheet();this._renderMergedCells();this._syncColumnWidths();this._bindColumnResizers();this._prepareSelectionHeaders();this._scroll.classList.toggle("sheet-gridlines",this._gridlines);this._scroll.classList.toggle("sheet-no-gridlines",!this._gridlines);const firstRow=this._body.querySelector("tr");if(firstRow){firstRow.style.position=this._freezeTop?"sticky":"";firstRow.style.top=this._freezeTop?"28px":"";firstRow.style.zIndex=this._freezeTop?"1":"";}this._scroll.style.zoom=(this._zoom||100)+"%";this._syncSheetChrome();this._applyRange(); }
  // Prevent DataGrid's generic "Edit cell" row menu from competing with worksheet menus.
  get loading(){return this.hasAttribute("loading");}set loading(v){this.toggleAttribute("loading",Boolean(v));}
  get error(){return this.getAttribute("error")||"";}set error(v){if(v)this.setAttribute("error",String(v));else this.removeAttribute("error");}
  get rows(){return this._rows;}set rows(v){this._rows=Array.isArray(v)?v:[];}
  get columns(){return this._columns;}set columns(v){this._columns=Array.isArray(v)?v:[];}
  get page(){return this._page;}set page(v){this._resetRangeDrag();this._page=Math.max(1,Math.floor(Number(v)||1));this._render();}
  get visibleColumnKeys(){return this._columns.filter(c=>!this._hiddenColumns.has(c.key)).map(c=>c.key);}
  get columnFilters(){return Object.fromEntries(this._columnFilters);}
  set columnFilters(v){this._columnFilters=new Map(Object.entries(v||{}).map(([k,spec])=>[k,normalizeTableFilterSpec(spec)]));this._page=1;this._render();}
  setColumnFilter(key,spec){if(!this._columns.some(c=>c.key===key)||key==="__row"||sheetMergeList(this).length)return false;this._columnFilters.set(key,normalizeTableFilterSpec(spec));this._page=1;this._render();notify(this,"cu-filter-change",{filters:this.columnFilters});return true;}
  clearColumnFilter(key){if(!this._columnFilters.delete(key))return false;this._page=1;this._render();notify(this,"cu-filter-change",{filters:this.columnFilters});return true;}
  clearAllFilters(){this._columnFilters.clear();this._page=1;this._render();}
  _showFilterPanel(column,header){
    if(!this._filtersEnabled||!column||sheetMergeList(this).length)return;
    const dlg=this._filterDialog;this._filterKey=column.key;this._filterValues=uniqueTableFilterValues(filterTableRows(this._rows,this._columnFilters,column.key),column.key);
    const selected=this._columnFilters.get(column.key),keys=Array.isArray(selected)?new Set(selected.map(tableFilterValueKey)):null,container=dlg.querySelector(".sheet-filter-values");
    dlg.querySelector(".sheet-filter-title").textContent="Filter "+column.key;dlg.querySelector("input").value="";
    container.replaceChildren(...this._filterValues.map((item,i)=>{const label=this.ownerDocument.createElement("label"),input=this.ownerDocument.createElement("input");input.type="checkbox";input.value=String(i);input.checked=!keys||keys.has(item.key);label.append(input,this.ownerDocument.createTextNode(item.label+" ("+item.count+")"));return label;}));
    dlg.returnValue="cancel";if(!dlg.open)dlg.showModal();
  }
  _hideFilterPanel(){if(this._filterDialog?.open)this._filterDialog.close("cancel");}
  _uniqueRowIndex(id){return this._rows.findIndex(r=>String(r.id)===String(id));}
  _canEdit(column,row){return !this.readonly&&!this.loading&&!this.error&&column?.editable===true&&row?.id!=null;}
  _cell(id,key){return this._rootCell(key+id);}
  setCellValue(id,key,value){return this._applyCellValue(id,key,value);}
  _renderWorksheet(){
    const doc=this.ownerDocument,columns=this._columns.filter(c=>!this._hiddenColumns.has(c.key));
    const filtered=this._filtersEnabled?filterTableRows(this._rows,this._columnFilters):this._rows,size=this._pageSize(),pages=Math.max(1,Math.ceil(filtered.length/size));
    this._page=Math.min(pages,Math.max(1,this._page||1));this._prev.disabled=this._page<=1;this._next.disabled=this._page>=pages;this._current.textContent=this._page+" / "+pages;
    this._visiblePageRows=this.loading||this.error?[]:filtered.slice((this._page-1)*size,this._page*size);
    this._table.setAttribute("aria-label",this.getAttribute("caption")||"Spreadsheet");this._table.setAttribute("aria-busy",String(this.loading));
    const header=doc.createElement("tr");
    for(const column of columns){const th=doc.createElement("th");th.scope="col";th.dataset.columnKey=column.key;th.textContent=column.label;th.tabIndex=0;th.dataset.filtered=String(this._columnFilters.has(column.key));if(column.filterable){const btn=doc.createElement("button");btn.type="button";btn.className="filter-trigger";btn.setAttribute("aria-label","Filter "+column.key);const icon=doc.createElement("cu-icon");icon.setAttribute("name","filter");icon.setAttribute("size","12");btn.append(icon);btn.addEventListener("click",e=>{e.stopPropagation();this._showFilterPanel(column,th);});th.append(btn);}header.append(th);}
    this._head.replaceChildren(header);const fragment=doc.createDocumentFragment();
    for(const row of this._visiblePageRows){const tr=doc.createElement("tr");for(const column of columns)tr.append(this._renderDataCell(row,column,String(row.id)));fragment.append(tr);}
    if(!this._visiblePageRows.length){const tr=doc.createElement("tr"),td=doc.createElement("td");td.colSpan=Math.max(1,columns.length);td.textContent=this.loading?"Loading…":this.error||"No matching rows";tr.append(td);fragment.append(tr);}
    this._body.replaceChildren(fragment);
  }
  _spreadsheetMenuItems(kind,point){
    const ro=this.readonly,rows=this._cells.length,cols=this._cells.reduce((n,row)=>Math.max(n,row.length),1);
    const item=(value,label,icon,disabled=false,shortcut="",danger=false)=>({value,label,icon,disabled,shortcut,danger});
    const sep=()=>({separator:true});
    const copy=item("copy","Copy","copy",false,"Ctrl+C");
    if(ro)return [copy];
    if(kind==="cell"){const items=[item("cut","Cut","scissors",false,"Ctrl+X"),copy,item("paste","Paste","clipboard-paste",false,"Ctrl+V"),sep(),item("clear-cells","Clear contents","x",false,"Del")];if(sheetMergeAt(this,point))items.push(sep(),item("insert-row","Insert row above","plus"),item("insert-row-below","Insert row below","plus"));return items;}
    if(kind==="row")return [copy,sep(),item("insert-row","Insert row above","plus"),item("insert-row-below","Insert row below","plus"),item("delete-row","Delete row","trash",rows<=1||point.row>=rows,"",true)];
    if(kind==="column")return [copy,sep(),item("insert-column","Insert column left","plus",cols>=26),item("insert-column-right","Insert column right","plus",cols>=26||point.column>=25),item("delete-column","Delete column","trash",cols<=1||point.column>=cols,"",true),sep(),item("autofit-column","AutoFit column","sliders-horizontal")];
    return [];
  }
  _prepareSelectionHeaders(){
    for(const header of this._head.querySelectorAll("th[data-column-key]")){
      const key=header.dataset.columnKey;header.tabIndex=0;header.setAttribute("aria-keyshortcuts","Enter Space Shift+F10");
      if(key==="__row"){header.dataset.selectAll="true";header.setAttribute("aria-label","Select all cells");header.removeAttribute("aria-haspopup");}
      else header.setAttribute("aria-label","Select column "+key);
    }
    for(const header of this._body.querySelectorAll("th.row-index")){header.setAttribute("aria-label","Select row "+header.textContent.trim());header.setAttribute("aria-keyshortcuts","Enter Space Shift+F10");}
  }
  _headerTarget(target,drag=false){
    if(!target?.closest||(!drag&&target.closest(".sheet-resizer,.filter-trigger,button,.sheet-fill-handle")))return null;
    const row=target.closest("th.row-index");
    if(row){const index=Number(row.textContent.trim())-1;return Number.isInteger(index)&&index>=0?{kind:"row",index,element:row}:null;}
    const col=target.closest("thead th[data-column-key]");if(!col)return null;
    if(col.dataset.columnKey==="__row")return {kind:"all",index:0,element:col};
    const point=parseCellAddress(col.dataset.columnKey+"1");return point?{kind:"column",index:point.column,element:col}:null;
  }
  _selectHeaders(kind,anchor,end=anchor){
    const range=sheetHeaderRange(kind,anchor,end,this._rows.length,this._columns.length-1);if(!range)return false;
    this._headerSelection={kind,anchor,end};this._rangeStart=range.start;this._rangeEnd=range.end;this._activeAddress=range.active;
    if(kind==="column"||kind==="all"){const row=this._visiblePageRows?.[0]?.id;if(row)this._activeAddress=range.active.replace(/\d+$/,String(row));}
    this._applyRange();this._syncFormulaBar();return true;
  }
  _startCellSelection(event){
    const target=event.target,cell=target.closest?.("td[data-row-id][data-column-key]");
    if(!cell||event.button!==0||cell.dataset.editing==="true"||target.closest(".sheet-fill-handle,input,textarea,button,[data-cell-editor]"))return false;
    if(target.closest("a")&&(event.ctrlKey||event.metaKey))return false;
    // Focus synchronously; a selection frame or pointerleave can interrupt pointerup.
    // Suppress the browser's subsequent mouse focus change, not touch scrolling.
    if(event.pointerType==="mouse"||!event.pointerType)event.preventDefault();
    this._headerSelection=null;this._selectionPointer=event.pointerId;
    const address=cell.dataset.columnKey+cell.dataset.rowId;
    if(!event.shiftKey||!parseCellAddress(this._rangeStart))this._rangeStart=this._activeAddress=address;
    this._selectionAnchor=this._rangeStart;this._selectionEnd=address;this._rangeEnd=address;
    this._applyRange();this._syncFormulaBar();this._focusSelectionCell();return true;
  }
  _selectionHit(event){
    const viewport=this._scroll.getBoundingClientRect(),x=event.clientX,y=event.clientY;
    const inside=rect=>rect&&x>=rect.left&&x<rect.right&&y>=rect.top&&y<rect.bottom;
    if(!Number.isFinite(x)||!Number.isFinite(y)||!inside(viewport))return null;
    const selector="td[data-row-id][data-column-key],th.row-index,thead th[data-column-key]";
    const kind=this._headerDrag?.kind;
    const matchesKind=cell=>kind==="row"?cell.matches("th.row-index"):kind==="column"?cell.matches("thead th[data-column-key]:not([data-column-key=__row])"):kind==="all"?cell.matches("thead th[data-column-key=__row]"):cell.matches("td[data-row-id][data-column-key]");
    const resolve=hit=>{const cell=hit?.closest?.(selector);return cell&&this._scroll.contains(cell)&&inside(cell.getBoundingClientRect())?cell:null;};
    // A composed path gives the real cell even when document-level event.target
    // is the custom-element host. Validate coordinates for captured pointers.
    for(const hit of event.composedPath?.()||[event.target]){
      const cell=resolve(hit);if(cell)return matchesKind(cell)?cell:null;
      if(hit===this._scroll)break;
    }
    const hit=this.shadowRoot.elementFromPoint?.(x,y),cell=resolve(hit);
    if(cell)return matchesKind(cell)?cell:null;
    // Some engines return the scroll viewport or table rather than a cell.
    // Prefer sticky headers over underlying scrolled data in this fallback.
    for(const candidate of this._scroll.querySelectorAll("thead th[data-column-key],th.row-index")){
      if(inside(candidate.getBoundingClientRect()))return matchesKind(candidate)?candidate:null;
    }
    if(kind)return null;
    for(const candidate of this._scroll.querySelectorAll("td[data-row-id][data-column-key]:not([data-merge-covered=true])")){
      if(inside(candidate.getBoundingClientRect()))return candidate;
    }
    return null;
  }
  _handleSelectionClick(event){
    if(event.button!==0||event.defaultPrevented||this._fillDrag)return false;
    const target=this._headerTarget(event.target);if(!target)return false;
    const current=this._headerSelection;
    // The click synthesized after a completed drag must not collapse its range.
    if(event.detail!==0&&current?.kind===target.kind&&target.index>=Math.min(current.anchor,current.end)&&target.index<=Math.max(current.anchor,current.end))return false;
    const anchor=event.shiftKey&&current?.kind===target.kind?current.anchor:target.index;
    if(!this._selectHeaders(target.kind,anchor,target.index))return false;
    this._focusSelectionCell();return true;
  }
  _moveRangeSelection(event,final=false){
    const id=this._headerDrag?.id??this._selectionPointer;
    if(id==null||id!==event.pointerId||this._fillDrag)return false;
    if(!final&&!(event.buttons&1)){this._resetRangeDrag();return false;}
    const target=this._selectionHit(event);if(!target)return false;
    if(this._headerDrag){this._extendHeaderSelection(event,target,final);return true;}
    if(this._selectionPointer!==event.pointerId)return false;
    const cell=target.closest?.("td[data-row-id][data-column-key]");
    if(!cell||cell.dataset.editing==="true"||cell.dataset.mergeCovered==="true")return false;
    const address=cell.dataset.columnKey+cell.dataset.rowId;
    if(address===this._selectionEnd)return false;
    this._selectionEnd=address;this._rangeStart=this._selectionAnchor||this._rangeStart;this._rangeEnd=address;this._applyRange();return true;
  }
  _resetRangeDrag(){
    this._selectionPointer=null;this._headerDrag=null;this._selectionEnd=null;this._selectionAnchor=null;
    if(this._scroll)delete this._scroll.dataset.selecting;
  }
  _finishRangeSelection(event,commit){
    const id=this._headerDrag?.id??this._selectionPointer;
    if(id==null||id!==event.pointerId)return false;
    if(commit)this._moveRangeSelection(event,true);
    this._resetRangeDrag();
    if(commit){if(this._formatPainter)this._applyCopiedFormat();this._focusSelectionCell();}
    return true;
  }
  _focusSelectionCell(){
    const cell=this._rootCell(this._activeAddress);if(!cell)return;
    this._preserveSelectionFocus=true;try{cell.focus({preventScroll:true});}finally{this._preserveSelectionFocus=false;}
  }
  _startHeaderSelection(event){
    if(event.button!==0||this._fillDrag)return false;
    const target=this._headerTarget(event.target);if(!target)return false;
    event.preventDefault();
    const previous=this._headerSelection,anchor=event.shiftKey&&previous?.kind===target.kind?previous.anchor:target.index;
    this._headerDrag={kind:target.kind,anchor,id:event.pointerId};
    if(!this._selectHeaders(target.kind,anchor,target.index)){this._headerDrag=null;return false;}
    this._focusSelectionCell?.();return true;
  }
  _extendHeaderSelection(event,hit=event.target,final=false){
    const drag=this._headerDrag;if(!drag||drag.id!==event.pointerId||(!final&&!(event.buttons&1))||drag.kind==="all")return;
    const target=this._headerTarget(hit,true);if(!target||target.kind!==drag.kind||target.index===this._headerSelection?.end)return;
    this._selectHeaders(drag.kind,drag.anchor,target.index);
  }
  _handleHeaderKey(event){
    if(event.defaultPrevented||event.isComposing||event.altKey)return false;
    const target=this._headerTarget(event.target),space=event.key===" "||event.key==="Spacebar";
    if(target&&(event.key==="Enter"||space)){
      event.preventDefault();const previous=this._headerSelection,anchor=event.shiftKey&&previous?.kind===target.kind?previous.anchor:target.index;
      this._selectHeaders(target.kind,anchor,target.index);this._focusSelectionCell();return true;
    }
    const cell=event.target.closest?.("td[data-row-id][data-column-key]");
    if(!cell||cell.dataset.editing==="true"||!space||!(event.ctrlKey||event.metaKey||event.shiftKey))return false;
    const p=parseCellAddress(cell.dataset.columnKey+cell.dataset.rowId);if(!p)return false;
    const kind=(event.ctrlKey||event.metaKey)&&event.shiftKey?"all":event.ctrlKey||event.metaKey?"column":"row",index=kind==="column"?p.column:kind==="row"?p.row:0;
    event.preventDefault();this._selectHeaders(kind,index);this._focusSelectionCell();return true;
  }
  _openSpreadsheetMenu(event,keyboard=false){
    const target=event.target,cell=target.closest?.("td[data-row-id][data-column-key]"),rowHeader=target.closest?.("th.row-index"),colHeader=target.closest?.("thead th[data-column-key]");
    if(cell?.dataset.editing==="true"||target.closest?.(".sheet-resizer")||(!cell&&!rowHeader&&!colHeader)||colHeader?.dataset.columnKey==="__row")return;
    const kind=cell?"cell":rowHeader?"row":"column",element=cell||rowHeader||colHeader;
    const address=cell?cell.dataset.columnKey+cell.dataset.rowId:rowHeader?"A"+rowHeader.textContent.trim():colHeader.dataset.columnKey+"1",point=parseCellAddress(address);
    if(!point)return;
    event.preventDefault();event.stopImmediatePropagation();this._resetRangeDrag();this._hideFilterPanel(false);
    if(kind==="cell"){if(!this._isInRange(address)){this._headerSelection=null;this._activeAddress=this._rangeStart=this._rangeEnd=address;}}
    else{const index=kind==="row"?point.row:point.column;this._selectHeaders(kind,index);}
    this._applyRange();this._syncFormulaBar();this._spreadsheetMenuContext={kind,address};
    this._spreadsheetMenu.setAttribute("aria-label",kind==="cell"?"Cell actions":kind==="row"?"Row actions":"Column actions");
    this._spreadsheetMenu.items=this._spreadsheetMenuItems(kind,point);
    const rect=element.getBoundingClientRect(),focus=this._rootCell(this._activeAddress)||element;
    this._spreadsheetMenu.showAt(keyboard?rect.left:event.clientX,keyboard?rect.bottom:event.clientY,focus);
  }
  _runSpreadsheetMenuAction(action){
    const context=this._spreadsheetMenuContext,point=parseCellAddress(context?.address);if(!point)return false;
    const allowed=this._spreadsheetMenuItems(context.kind,point).find(item=>item.value===action&&!item.disabled);if(!allowed)return false;
    this._spreadsheetMenu.hide();const key=columnName(point.column);
    if(action==="edit-cell"){this._activeAddress=this._rangeStart=this._rangeEnd=context.address;return this.editCell(String(point.row+1),key);}
    if(action==="clear-cells")return this._clearSelectedCells();
    if(action==="filter-column"){const col=this._columns.find(c=>c.key===key),header=[...this._head.querySelectorAll("th[data-column-key]")].find(h=>h.dataset.columnKey===key);if(col&&header)this._showFilterPanel(col,header);return;}
    if(action==="clear-column-filter")return this.clearColumnFilter(key);
    if(action==="autofit-column")return this.autoFitColumn(key);
    const structure={"insert-row":["row",false,0],"insert-row-below":["row",false,1],"delete-row":["row",true,0],"insert-column":["column",false,0],"insert-column-right":["column",false,1],"delete-column":["column",true,0]};
    if(Object.hasOwn(structure,action)){const [axis,remove,offset]=structure[action];const merge=context.kind==="cell"?sheetMergeAt(this,point):null;const index=axis==="row"?(merge&&offset?merge.bottom:point.row):(merge&&offset?merge.right:point.column);return this._insertDelete(axis,remove,false,index+offset);}
    if(action==="sort-asc"||action==="sort-desc"){this._activeAddress=context.address;return this._sortRows(action.slice(5));}
    return this._action(action);
  }
  _moreActions(){const items=[["open-workbook","Open workbook"],["save-workbook","Save workbook"],["import","Import CSV / TSV"],["export","Export CSV"],["export-png","Export selection as PNG"],["focus-cell",this._focusCell?"Disable focus cell":"Enable focus cell"],["insert-row","Insert row above"],["add-row","Append row"],["delete-row","Delete row"],["insert-column","Insert column left"],["add-column","Append column"],["delete-column","Delete column"],["autofit-column","AutoFit column"],["apply-format","Apply copied formatting"],["rich-text","Format text in cell"],["add-sheet","Add worksheet"],["delete-sheet","Delete worksheet"],["font-down","Decrease font size"],["font-up","Increase font size"],["sort-asc","Sort ascending"],["sort-desc","Sort descending"],["gridlines",this._gridlines?"Hide gridlines":"Show gridlines"],["freeze-top-row",this._freezeTop?"Unfreeze top row":"Freeze top row"]];return items.map(([value,label])=>({value,label,disabled:(this.readonly&&!["save-workbook","export","export-png","focus-cell","gridlines","freeze-top-row"].includes(value))||(value==="delete-sheet"&&this._sheets.length<=1)||(value==="apply-format"&&!this._formatPainter)}));}
  _syncGrid() {
    if(this._sheets?.[this._sheetIndex]?.richText)this._sheets[this._sheetIndex].richText=normalizeSheetRichMap(sheetRichMap(this),this._cells);
    const width = Math.max(16, Math.min(26, this._cells.reduce((max, row) => Math.max(max, row.length), 1)));
    const rowCount = Math.max(60, this._cells.length);
    this._computedCache = calculateSheet(this._cells);
    this.columns = [{key:"__row",label:"",type:"text",editable:false,sortable:false,filterable:false},...Array.from({ length: width }, (_, column) => ({ key: columnName(column), label: columnName(column), type: "formula", editable: !this.readonly, sortable:false, filterable:this._filtersEnabled }))];
    this.rows = Array.from({length:rowCount},(_,row)=>({id:String(row+1),...Object.fromEntries(Array.from({length:width},(_,column)=>[columnName(column),this._cells[row]?.[column]??""]))}));
    this._colgroup=this._table.querySelector("colgroup");if(!this._colgroup){this._colgroup=this.ownerDocument.createElement("colgroup");this._table.insertBefore(this._colgroup,this._head);}
    this._previousCells = normalizeSheet(this._cells); this._renderSpreadsheetBits(); this._syncFormulaBar(); this._render();
  }
  _syncColumnWidths(){const columns=this._columns.filter(column=>!this._hiddenColumns.has(column.key));this._colgroup.replaceChildren();columns.forEach(column=>{const col=this.ownerDocument.createElement("col");col.style.width=`${column.key==="__row"?34:this._columnWidths[column.key]||96}px`;this._colgroup.append(col);});this._refreshRangeFrame();}
  _setSheetColumnWidth(key,width){
    if(this.readonly||!parseCellAddress(key+"1")||!Number.isFinite(width))return false;
    const next=Math.max(72,Math.min(800,Math.round(width)));if(next===(this._columnWidths[key]||96))return false;
    this._recordHistory();this._columnWidths[key]=next;this._syncColumnWidths();this._syncSheetChrome();return true;
  }
  autoFitColumn(key){
    if(this.readonly||!parseCellAddress(key+"1")||!this._columns.some(c=>c.key===key))return false;
    const column=this._columns.find(c=>c.key===key),context=this.ownerDocument.createElement("canvas").getContext("2d");if(!context)return false;
    const font=this.ownerDocument.defaultView.getComputedStyle(this).getPropertyValue("--cu-font-body").trim()||"system-ui";
    let width=72;
    for(let i=0;i<this._cells.length;i++){
      const row={id:String(i+1)},style=this._cellStyles[key+row.id]||{},value=this._cellDisplayValue(row,column);
      const size=Math.max(8,Math.min(72,parseInt(style.fontSize,10)||12));
      context.font="12px system-ui";context.font=(style.italic?"italic ":"")+(style.bold?"700 ":"400 ")+size+"px "+(style.fontFamily||font);
      for(const line of String(value??"").split(/\r?\n/))width=Math.max(width,context.measureText(line).width+18);
      if(width>=800)break;
    }
    return this._setSheetColumnWidth(key,width);
  }
  _bindColumnResizers(){
    const columns=this._columns.filter(c=>!this._hiddenColumns.has(c.key));
    [...this._head.querySelectorAll("th")].forEach((header,index)=>{
      const column=columns[index];if(!column||column.key==="__row"||this.readonly)return;
      const key=column.key,resize=this.ownerDocument.createElement("span");resize.className="sheet-resizer";resize.tabIndex=0;
      resize.setAttribute("role","separator");resize.setAttribute("aria-orientation","vertical");resize.setAttribute("aria-label","Resize column "+key);resize.title="Drag to resize; double-click to fit";
      resize.setAttribute("aria-valuemin","72");resize.setAttribute("aria-valuemax","800");resize.setAttribute("aria-valuenow",String(this._columnWidths[key]||96));
      let drag=null;
      resize.addEventListener("pointerdown",event=>{if(event.button!==0||this.readonly)return;event.preventDefault();event.stopPropagation();const zoom=(this._zoom||100)/100;drag={id:event.pointerId,x:event.clientX,width:this._columnWidths[key]||96,old:this._columnWidths[key],zoom};resize.setPointerCapture(event.pointerId);});
      resize.addEventListener("pointermove",event=>{if(!drag||event.pointerId!==drag.id)return;const delta=(event.clientX-drag.x)/drag.zoom;if(Math.abs(delta)<1&&!drag.moved)return;drag.moved=true;resize.dataset.resizing="true";this._columnWidths[key]=Math.round(Math.max(72,Math.min(800,drag.width+delta)));resize.setAttribute("aria-valuenow",String(this._columnWidths[key]));this._syncColumnWidths();});
      const finish=(event,commit)=>{if(!drag||event.pointerId!==drag.id)return;const state=drag;drag=null;delete resize.dataset.resizing;const width=this._columnWidths[key]||96;if(state.old===undefined)delete this._columnWidths[key];else this._columnWidths[key]=state.old;if(commit&&state.moved&&this.isConnected)this._setSheetColumnWidth(key,width);this._syncColumnWidths();resize.setAttribute("aria-valuenow",String(this._columnWidths[key]||96));};
      resize.addEventListener("pointerup",event=>finish(event,true));resize.addEventListener("pointercancel",event=>finish(event,false));resize.addEventListener("lostpointercapture",event=>finish(event,false));
      resize.addEventListener("click",event=>event.stopPropagation());
      resize.addEventListener("dblclick",event=>{event.preventDefault();event.stopPropagation();this.autoFitColumn(key);resize.setAttribute("aria-valuenow",String(this._columnWidths[key]||96));});
      resize.addEventListener("keydown",event=>{if(event.key==="Escape"&&drag){event.preventDefault();event.stopPropagation();const id=drag.id;finish({pointerId:id},false);if(resize.hasPointerCapture?.(id))resize.releasePointerCapture(id);return;}if(!["ArrowLeft","ArrowRight","Enter"].includes(event.key))return;event.preventDefault();event.stopPropagation();if(event.key==="Enter")this.autoFitColumn(key);else this._setSheetColumnWidth(key,(this._columnWidths[key]||96)+(event.key==="ArrowRight"?12:-12));resize.setAttribute("aria-valuenow",String(this._columnWidths[key]||96));});
      header.append(resize);
    });
  }
  _cellDisplayValue(row, column) { const address = `${column.key}${row.id}`; const raw = this.getComputedCell(address); const format = this._formats[address],style=this._cellStyles?.[address]||{},digits=Math.max(0,Math.min(8,Math.trunc(Number(style.decimals??2)||0)));if(raw==null||raw==="")return "";if(format==="text")return String(raw);if(["date","time","datetime"].includes(format))return formatSheetDate(raw,format);const value=typeof raw==="number"?raw:format&&format!=="general"&&Number.isFinite(Number(raw))?Number(raw):raw;if(typeof value!=="number")return value;if(format==="currency")return new Intl.NumberFormat(undefined,{style:"currency",currency:/^[A-Z]{3}$/.test(style.currency||"")?style.currency:"USD",maximumFractionDigits:digits}).format(value);if(format==="percent")return new Intl.NumberFormat(undefined,{style:"percent",maximumFractionDigits:digits}).format(value);if(format==="integer")return new Intl.NumberFormat(undefined,{maximumFractionDigits:0}).format(value);if(format==="scientific")return value.toExponential(digits);if(format==="number")return new Intl.NumberFormat(undefined,{minimumFractionDigits:Math.min(digits,8),maximumFractionDigits:Math.min(digits,8)}).format(value);return value; }
  _clearIntersectionCursor(){
    if(this._intersectionCell){delete this._intersectionCell.dataset.intersectionCursor;this._intersectionCell=null;}
  }
  _updateIntersectionCursor(event){
    const cell=event.target.closest?.("td[data-row-id][data-column-key]");
    const next=event.pointerType!=="touch"&&!event.buttons&&cell&&this._isCellIntersection(cell,event.clientX,event.clientY)?cell:null;
    if(next===this._intersectionCell)return;
    this._clearIntersectionCursor();
    if(next){next.dataset.intersectionCursor="true";this._intersectionCell=next;}
  }
  _isCellIntersection(cell,x,y){
    const isData=el=>Boolean(el?.matches?.("td[data-row-id][data-column-key]")&&el.dataset.editing!=="true"&&el.dataset.mergeCovered!=="true"&&el.dataset.mergeAnchor!=="true");
    if(!isData(cell))return false;
    const rect=cell.getBoundingClientRect(),row=cell.parentElement;
    // Coordinates are CSS viewport pixels, including zoom and scrolling.
    const radius=4,seam=2,near=(a,b)=>Math.abs(a-b)<=seam;
    const side=Math.abs(x-rect.left)<=radius?"left":Math.abs(x-rect.right)<=radius?"right":null;
    const edge=Math.abs(y-rect.top)<=radius?"top":Math.abs(y-rect.bottom)<=radius?"bottom":null;
    if(!side||!edge)return false;
    const cx=rect[side],cy=rect[edge],otherX=side==="left"?"right":"left",otherY=edge==="top"?"bottom":"top";
    if(Math.hypot(x-cx,y-cy)>radius)return false;
    const neighbor=[cell.previousElementSibling,cell.nextElementSibling].find(el=>isData(el)&&near(el.getBoundingClientRect()[otherX],cx));
    const otherRow=edge==="top"?row?.previousElementSibling:row?.nextElementSibling;
    if(!neighbor||!otherRow)return false;
    const vertical=otherRow.cells?.[cell.cellIndex],diagonal=otherRow.cells?.[neighbor.cellIndex];
    if(!isData(vertical)||!isData(diagonal))return false;
    const nr=neighbor.getBoundingClientRect(),vr=vertical.getBoundingClientRect(),dr=diagonal.getBoundingClientRect();
    return near(nr[edge],cy)&&near(vr[side],cx)&&near(vr[otherY],cy)&&near(dr[otherX],cx)&&near(dr[otherY],cy);
  }
  _handleFormulaBarKey(event){
    if(event.isComposing||event.defaultPrevented)return;
    if(event.key==="Enter"){
      event.preventDefault();
      if(this.readonly)return;
      const value=this._formulaInput.value;
      if(value===String(this.getCell(this._activeAddress)??"")||this.setCell(this._activeAddress,value))this._moveActive(1,0);
    }else if(event.key==="Escape"){
      event.preventDefault();this._syncFormulaBar();this._rootCell(this._activeAddress)?.focus();
    }
  }
  _handleSheetKey(event){
    // Native editing keys and clipboard shortcuts belong to the inline editor.
    const cell=event.target;if(event.defaultPrevented||event.isComposing||!cell?.matches?.("td[data-row-id][data-column-key]")||cell.dataset.editing==="true")return;
    const key=event.key,altGraph=Boolean(event.getModifierState?.("AltGraph")),mod=(event.ctrlKey||event.metaKey)&&!altGraph;
    const consume=()=>{event.preventDefault();event.stopPropagation?.();};
    if(mod&&!event.altKey&&key.toLowerCase()==="z"){event.preventDefault();if(!this.readonly)event.shiftKey?this.redo():this.undo();return;}
    if(mod&&!event.altKey&&key.toLowerCase()==="y"){event.preventDefault();if(!this.readonly)this.redo();return;}
    if(mod||(event.altKey&&!altGraph))return;
    if(key==="Escape"&&this._fillDrag){event.preventDefault();this._cancelFillDrag();this._applyRange();return;}
    if(key==="Escape"&&this._formatPainter){event.preventDefault();this._formatPainter=null;this._syncSheetChrome();return;}
    const arrows={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
    if(Object.hasOwn(arrows,key)){event.preventDefault();this._moveActive(...arrows[key],event.shiftKey);return;}
    if(key==="Tab"){const point=parseCellAddress(this._activeAddress);const next=point.column+(event.shiftKey?-1:1);if(next<0||next>=26)return;event.preventDefault();this._moveActive(0,event.shiftKey?-1:1);return;}
    if(this.readonly)return;
    if(key==="Delete"){event.preventDefault();this._clearSelectedCells();return;}
    if(key==="Enter"||key==="F2"){if(this.editCell(cell.dataset.rowId,cell.dataset.columnKey))consume();return;}
    if(key==="Dead"||key==="Process"||event.keyCode===229){this.editCell(cell.dataset.rowId,cell.dataset.columnKey);return;}
    if(key==="Backspace"||(typeof key==="string"&&Array.from(key).length===1)){if(this._beginTypedEdit(cell,key==="Backspace"?"":key)!==false)consume();}
  }
  _beginTypedEdit(cell,initial){
    if(!this.editCell(cell.dataset.rowId,cell.dataset.columnKey))return false;
    const editor=this._rootCell(cell.dataset.columnKey+cell.dataset.rowId)?.querySelector("[data-cell-editor]");if(!editor)return false;
    editor.value=initial;editor.focus({preventScroll:true});const input=editor.shadowRoot?.querySelector("input");input?.setSelectionRange(initial.length,initial.length);return true;
  }
  _clearSelectedCells(){
    if(this.readonly)return false;
    const points=this._selectedPoints().filter(({row,column})=>this._cells[row]?.[column]!=null&&this._cells[row][column]!=="");
    if(!points.length)return false;this._recordHistory();
    for(const {row,column} of points)this._cells[row][column]="";
    this._sheets[this._sheetIndex].cells=this._cells;this._syncGrid();this._rootCell(this._activeAddress)?.focus({preventScroll:true});
    for(const {row,column} of points)notify(this,"cu-cell-change",{id:String(row+1),key:columnName(column),cellValue:"",row:this._rows[row]});
    return true;
  }
  editCell(id,key){
    const p=parseCellAddress(sheetAnchorAddress(this,key+id));if(!p)return false;id=String(p.row+1);key=columnName(p.column);
    const anchor=this._cell(id,key);if(!anchor)return false;return this._editMergedCell(id,key,anchor);
  }
  _editMergedCell(id,key,cell){
    const row=this._rows[this._uniqueRowIndex(id)],column=this._columns.find(c=>c.key===key);
    if(!this._canEdit(column,row))return false;if(cell.dataset.editing==="true")return true;
    const existing=this.shadowRoot.querySelector('td[data-editing="true"]');existing?._gridCancel?.(false);
    const address=key+id;this._headerSelection=null;this._activeAddress=this._rangeStart=this._rangeEnd=address;
    const control=this.ownerDocument.createElement("cu-formula-input");control.dataset.cellEditor="true";control.value=String(this.getCell(address)??"");this._configureEditor(control,column,row);control.setAttribute("aria-label","Edit cell "+address);
    if(cell.dataset.mergeAnchor==="true")cell.style.setProperty("--sheet-merge-editor-height",Math.max(24,cell.clientHeight)+"px");
    const cancel=(restore=true)=>{cell.dataset.editing="false";delete cell._gridCancel;cell.style.removeProperty("--sheet-merge-editor-height");cell.textContent=String(this._cellDisplayValue(row,column)??"");this._renderCellRichText(cell,address);if(restore)cell.focus({preventScroll:true});this._applyRange();};
    const commit=()=>{if(cell.dataset.editing!=="true")return false;const value=control.value;if(value===String(this.getCell(address)??"")){cancel();return true;}cell.dataset.editing="false";delete cell._gridCancel;const ok=this.setCell(address,value);this._rootCell(address)?.focus({preventScroll:true});return ok;};
    cell.dataset.editing="true";cell._gridCancel=cancel;cell.replaceChildren(control);
    control.addEventListener("keydown",event=>{if(event.isComposing||event.defaultPrevented)return;if(event.key==="Escape"){event.preventDefault();event.stopPropagation();cancel();}else if(event.key==="Enter"||event.key==="Tab"){event.preventDefault();event.stopPropagation();if(commit()&&event.key==="Tab")this._moveActive(0,event.shiftKey?-1:1);}});
    control.addEventListener("focusout",()=>queueMicrotask(()=>{if(cell.isConnected&&cell.dataset.editing==="true"&&!cell.matches(":focus-within"))cancel(false);}));
    control.addEventListener("contextmenu",event=>event.stopPropagation());
    this._applyRange();control.focus({preventScroll:true});control.shadowRoot?.querySelector("input")?.select();return true;
  }
  _configureEditor(control, column, row) { control.setAttribute("allow-text", ""); control.classList?.add("cell-editor"); const address = `${column.key}${row.id}`; control.draftEvaluator=value=>{ if (!String(value).trimStart().startsWith("=")) return { valid: true, result: null, error: "" }; const draft = normalizeSheet(this.cells); const point = parseCellAddress(address); while(draft.length<=point.row)draft.push(Array(draft[0].length).fill(""));while(draft[point.row].length<=point.column)draft[point.row].push("");draft[point.row][point.column] = value; const result = calculateSheet(draft)[point.row]?.[point.column]; const valid = !(typeof result === "string" && result.startsWith("#")); return { valid, result: valid ? result : null, error: valid ? "" : result }; }; }
  _applyCellValue(id,key,value,focusTarget=null){
    if(!this._canEdit(this._columns.find(c=>c.key===key),this._rows[this._uniqueRowIndex(id)]))return false;
    const address=sheetAnchorAddress(this,key+id);if(!parseCellAddress(address))return false;
    const ok=String(this.getCell(address)??"")===String(value??"")||this.setCell(address,value);
    if(ok&&focusTarget)this._rootCell(focusTarget.key+focusTarget.id)?.focus({preventScroll:true});return ok;
  }
  _sharedBorderAlreadyDrawn(address,edge,style){
    if(!["Top","Left"].includes(edge)||this._filtersEnabled||this._hiddenColumns?.size||sheetMergeList(this).length)return false;
    const p=parseCellAddress(address);if(!p)return false;
    const row=p.row-(edge==="Top"?1:0),col=p.column-(edge==="Left"?1:0);
    if(row<0||col<0||(edge==="Top"&&Math.floor(row/this._pageSize())!==Math.floor(p.row/this._pageSize())))return false;
    const neighbor=this._cellStyles?.[columnName(col)+(row+1)],opposite=edge==="Top"?"Bottom":"Right";
    return Boolean(neighbor?.["border"+opposite]&&sheetBorderSpec(neighbor)===sheetBorderSpec(style));
  }
  _renderDataCell(row, column, id) { if(column.key==="__row"){const header=this.ownerDocument.createElement("th");header.className="row-index";header.scope="row";header.tabIndex=0;header.setAttribute("aria-haspopup","menu");header.setAttribute("aria-keyshortcuts","Shift+F10");header.textContent=String(id);header.setAttribute("aria-label",`Row ${id}`);return header;}const cell=this.ownerDocument.createElement("td");cell.textContent=String(this._cellDisplayValue(row,column)??"");cell.dataset.rowId=id;cell.dataset.columnKey=column.key;if(this._canEdit(column,row))cell.dataset.editable="true";cell.addEventListener("dblclick",()=>this.editCell(id,column.key));cell.tabIndex=0;cell.setAttribute("aria-haspopup","menu");cell.setAttribute("aria-keyshortcuts","F2 Enter Shift+F10");const address = `${column.key}${row.id}`; cell.dataset.active = String(!this._headerSelection&&address === this._activeAddress); cell.dataset.selected = String(this._isInRange(address)); cell.dataset.cellFormat = this._formats[address] || "general"; const value = this.getComputedCell(address); cell.dataset.cellError = String(typeof value === "string" && value.startsWith("#")); const style = this._cellStyles?.[address]; if (style?.bold) cell.style.fontWeight = "700"; if (style?.italic) cell.style.fontStyle = "italic"; if(style?.underline||style?.strike)cell.style.textDecoration=[style.underline?"underline":"",style.strike?"line-through":""].filter(Boolean).join(" ");if(["top","middle","bottom"].includes(style?.verticalAlign))cell.style.verticalAlign=style.verticalAlign; if(style?.fontFamily)cell.style.fontFamily=style.fontFamily;if(style?.fontSize)cell.style.fontSize=style.fontSize;if(style?.color)cell.style.color=style.color;if(style?.fill)cell.style.backgroundColor=style.fill;if(style?.align)cell.style.textAlign=style.align;if(style?.wrap)cell.dataset.wrap="true";for(const edge of ["Top","Bottom","Left","Right"])if(style?.["border"+edge]&&!this._sharedBorderAlreadyDrawn(address,edge,style))cell.style["border"+edge]=sheetBorderSpec(style);const href=safeSheetLink(style?.href);if(href){const anchor=this.ownerDocument.createElement("a");anchor.className="sheet-cell-link";anchor.href=href;anchor.target="_blank";anchor.rel="noopener noreferrer";anchor.textContent=cell.textContent||href;anchor.title="Ctrl+click to open: "+href;anchor.setAttribute("aria-label",anchor.textContent+" (link)");anchor.addEventListener("click",event=>{if(!(event.ctrlKey||event.metaKey||event.detail===0))event.preventDefault();});cell.replaceChildren(anchor);} this._renderCellRichText(cell,address);cell.addEventListener("focus", () => this._activateCell(cell)); return cell; }
  _activateCell(cell) { const address = `${cell.dataset.columnKey}${cell.dataset.rowId}`; if (this._selectionPointer!=null||this._headerDrag||this._preserveSelectionFocus||address === this._activeAddress) return; this._headerSelection=null;this._activeAddress = address; this._rangeStart = address; this._rangeEnd = address; this._applyRange(); this._syncFormulaBar(); }
  _syncFormulaBar(){if(!this._formulaInput)return;this._nameInput.value=this._activeAddress;this._formulaInput.value=this.getCell(this._activeAddress)??"";this._numberFormat.value=this._formats[this._activeAddress]||"general";const style=this._cellStyles?.[this._activeAddress]||{};for(const key of ["bold","italic","underline","strike","wrap"])this._ribbon.querySelector('[data-action="'+key+'"]').pressed=Boolean(style[key==="border-bottom"?"borderBottom":key]);for(const align of ["top","middle","bottom"])this._ribbon.querySelector('[data-action="valign-'+align+'"]').pressed=(style.verticalAlign||"middle")===align;for(const align of ["left","center","right"])this._ribbon.querySelector('[data-action="align-'+align+'"]').pressed=(style.align||"left")===align;this._ribbon.querySelector('[aria-label="Font family"]').value=style.fontFamily||"Arial";this._ribbon.querySelector('[aria-label="Font size"]').value=String(parseInt(style.fontSize,10)||12);for(const picker of this._ribbon.querySelectorAll("cu-color-palette[data-style-color]")){const key=picker.dataset.styleColor;picker.value=style[key]||"";picker.recentColors=this._recentSheetColors||[];this._ribbon.querySelector('[data-color-trigger="'+key+'"]').style.setProperty("--sheet-swatch",picker.value||(key==="fill"?"var(--cu-surface,#fff)":"var(--cu-text,#242424)"));}this._syncSheetChrome();}
  _syncSheetChrome(){if(!this._status)return;const viewActions=new Set(["copy","export","export-png","focus-cell","save-workbook","gridlines","freeze-top-row","toggle-filters","zoom-in","zoom-out"]);for(const control of this._ribbon.querySelectorAll("cu-button,cu-icon-button,cu-select,cu-color-picker,cu-color-palette")){const action=control.dataset.action;if(control===this._moreButton)continue;control.disabled=(this.readonly&&!viewActions.has(action))||(action==="undo"&&!this._history.length)||(action==="redo"&&!this._future.length)||(action==="delete-sheet"&&this._sheets.length<=1);}this._formulaInput.toggleAttribute("readonly",this.readonly);this._addSheetButton.disabled=this.readonly;this._pagePrev.disabled=this._prev.disabled;this._pageNext.disabled=this._next.disabled;this._sheetPage.textContent=this._current.textContent;this._zoomLabel.textContent=(this._zoom||100)+"%";this._ribbon.querySelector('[data-action="toggle-filters"]').pressed=Boolean(this._filtersEnabled);this._ribbon.querySelector('[data-action="gridlines"]').pressed=Boolean(this._gridlines);this._ribbon.querySelector('[data-action="focus-cell"]').pressed=Boolean(this._focusCell);this._ribbon.querySelector('[data-action="format-painter"]').pressed=Boolean(this._formatPainter);for(const trigger of this._ribbon.querySelectorAll("[data-color-trigger]"))trigger.disabled=this.readonly;if(this._moreButton)this._moreButton.disabled=false;this._ribbon.querySelector('[data-action="merge-menu"]').disabled=this.readonly;}

  _focusAddress(address, extend = false) {
    this._headerSelection=null;
    const next=extend?address.toUpperCase():sheetAnchorAddress(this,address.toUpperCase()),point=parseCellAddress(next);if(!point)return;
    if(point.row>=this._rows.length||point.column>=this._columns.length-1){if(this.readonly){this._syncFormulaBar();return;}while(this._cells.length<=point.row)this._cells.push(Array(this._cells[0]?.length||1).fill(""));for(const row of this._cells)while(row.length<=point.column)row.push("");this._syncGrid();}
    if(!extend)this._activeAddress=this._rangeStart=next;
    this._rangeEnd=next;this._page=Math.floor(point.row/this._pageSize())+1;this._render();
    this._preserveSelectionFocus=true;try{(this._rootCell(this._activeAddress)||this._rootCell(next))?.focus();}finally{this._preserveSelectionFocus=false;}
    this._rootCell(next)?.scrollIntoView?.({block:"nearest",inline:"nearest"});this._applyRange();this._syncFormulaBar();
  }
  _rootCell(address) { const point = parseCellAddress(sheetAnchorAddress(this,address)); return point ? [...this._scroll.querySelectorAll("td[data-row-id][data-column-key]")].find(cell => cell.dataset.rowId === String(point.row + 1) && cell.dataset.columnKey === columnName(point.column)) : null; }
  _moveActive(rowDelta, colDelta, extend = false) { const point = parseCellAddress(extend?this._rangeEnd:this._activeAddress); if (!point) return;const m=!extend?sheetMergeAt(this,point):null;const row=m&&rowDelta>0?m.bottom:point.row,col=m&&colDelta>0?m.right:point.column; const address = `${columnName(col + colDelta)}${Math.max(1, row + rowDelta + 1)}`; this._focusAddress(address,extend); }
  _isInRange(address) { const cell = parseCellAddress(address), start = parseCellAddress(this._rangeStart), end = parseCellAddress(this._rangeEnd); if (!cell || !start || !end) return address === this._activeAddress; return cell.row >= Math.min(start.row,end.row) && cell.row <= Math.max(start.row,end.row) && cell.column >= Math.min(start.column,end.column) && cell.column <= Math.max(start.column,end.column); }
  _applyRange(){if(!this._scroll)return;const original=sheetRangeBounds(this._rangeStart,this._rangeEnd),expanded=expandMergedSheetRange(original,sheetMergeList(this));if(expanded&&Object.keys(expanded).some(k=>expanded[k]!==original[k])){const a=parseCellAddress(this._rangeStart),z=parseCellAddress(this._rangeEnd);this._rangeStart=columnName(a.column<=z.column?expanded.left:expanded.right)+((a.row<=z.row?expanded.top:expanded.bottom)+1);this._rangeEnd=columnName(a.column<=z.column?expanded.right:expanded.left)+((a.row<=z.row?expanded.bottom:expanded.top)+1);}this._activeAddress=sheetAnchorAddress(this,this._activeAddress);const active=parseCellAddress(this._activeAddress),start=parseCellAddress(this._rangeStart),end=parseCellAddress(this._rangeEnd),bounds=sheetRangeBounds(this._rangeStart,this._rangeEnd);
    const headerMode=this._headerSelection?.kind;
    if(headerMode)this._scroll.dataset.headerSelection=headerMode;else delete this._scroll.dataset.headerSelection;
    this._scroll.dataset.focusCell=String(Boolean(this._focusCell&&!headerMode));
    let first=null,corner=null,count=0;
    for(const cell of this._scroll.querySelectorAll("td[data-row-id][data-column-key]")){
      const address=cell.dataset.columnKey+cell.dataset.rowId,point=parseCellAddress(address),selected=this._isInRange(address);
      cell.dataset.selected=String(selected);cell.dataset.focusAxis=String(Boolean(active&&point&&(point.row===active.row||point.column===active.column)));cell.dataset.active=String(!headerMode&&address===this._activeAddress);cell.setAttribute("aria-selected",String(selected));
      for(const [edge,hit] of [["Top",point?.row===bounds?.top],["Bottom",point?.row===bounds?.bottom],["Left",point?.column===bounds?.left],["Right",point?.column===bounds?.right]])cell.dataset["range"+edge]=String(Boolean(bounds&&selected&&hit));
      if(selected){count++;if(point?.row===bounds?.top&&point?.column===bounds?.left)first=cell;if(point?.row===bounds?.bottom&&point?.column===bounds?.right)corner=cell;}
    }
    if(first?.dataset.mergeCovered==="true")first=this._rootCell(first.dataset.columnKey+first.dataset.rowId);if(corner?.dataset.mergeCovered==="true")corner=this._rootCell(corner.dataset.columnKey+corner.dataset.rowId);
    const complete=Boolean(bounds&&count===(bounds.bottom-bounds.top+1)*(bounds.right-bounds.left+1));
    this._scroll.dataset.singleSelection=String(Boolean(!headerMode&&complete&&first&&first===corner));
    this._rangeFrameCells={first,corner,complete};
    this._refreshRangeFrame();this._syncFillHandle(corner);
    if(active&&start&&end){for(const header of this._head.querySelectorAll("th")){const key=header.dataset.columnKey||header.textContent.trim(),point=parseCellAddress(key+"1");header.dataset.active=String(!headerMode&&key===columnName(active.column));header.dataset.rangeHeader=String(header.dataset.selectAll==="true"?this._headerSelection?.kind==="all":Boolean(point&&point.column>=Math.min(start.column,end.column)&&point.column<=Math.max(start.column,end.column)));}for(const header of this._body.querySelectorAll("th.row-index")){const row=Number(header.textContent)-1;header.dataset.active=String(!headerMode&&row===active.row);header.dataset.rangeHeader=String(row>=Math.min(start.row,end.row)&&row<=Math.max(start.row,end.row));}}
    if(this._status&&start&&end){const count=(Math.abs(start.row-end.row)+1)*(Math.abs(start.column-end.column)+1);const numbers=[];let filled=0;for(const {address} of this._selectedPoints()){const value=this.getComputedCell(address);if(value!==null&&value!==""){filled++;if(typeof value==="number"&&Number.isFinite(value))numbers.push(value);else if(typeof value==="string"&&value.trim()&&Number.isFinite(Number(value)))numbers.push(Number(value));}}const sum=numbers.reduce((a,v)=>a+v,0),fmt=new Intl.NumberFormat(undefined,{maximumFractionDigits:6});this._status.textContent=count>1?count+" selected · Count: "+filled+(numbers.length?" · Sum: "+fmt.format(sum)+" · Avg: "+fmt.format(sum/numbers.length):""):"Ready · "+this._activeAddress;}
  }
  _refreshRangeFrame(){
    const frame=this._rangeFrame,scroll=this._scroll,range=this._rangeFrameCells;
    if(!frame||!scroll)return;
    const first=range?.first,last=range?.corner;
    // Frozen/filtered and cross-page ranges retain the per-cell perimeter.
    const eligible=range?.complete&&first?.isConnected&&last?.isConnected&&!this._freezeTop&&!this._filtersEnabled&&!scroll.querySelector('td[data-editing="true"]');
    let box=null;
    if(eligible&&scroll.offsetWidth&&scroll.offsetHeight){
      const viewport=scroll.getBoundingClientRect();
      box=sheetRangeFrameRect(first.getBoundingClientRect(),last.getBoundingClientRect(),viewport,viewport.width/scroll.offsetWidth,viewport.height/scroll.offsetHeight,scroll.scrollLeft,scroll.scrollTop,scroll.clientLeft,scroll.clientTop);
    }
    frame.hidden=!box;scroll.dataset.rangeFrame=String(Boolean(box));
    if(box)for(const [key,value] of Object.entries(box))frame.style[key]=value+"px";
    if(!this._fillDrag&&this._fillHandle&&last){const parent=box?frame:last;if(this._fillHandle.parentElement!==parent)parent.append(this._fillHandle);}
  }
  _syncFillHandle(corner){
    if(this._fillDrag)return;
    const editing=this._scroll.querySelector('td[data-editing="true"]');
    if(this.readonly||editing||!corner||this._headerSelection||this._filtersEnabled||sheetMergeList(this).some(m=>sheetRangesOverlap(m,sheetRangeBounds(this._rangeStart,this._rangeEnd)))){this._fillHandle?.remove();this._fillHandle=null;return;}
    const parent=this._rangeFrame&&!this._rangeFrame.hidden?this._rangeFrame:corner;
    if(this._fillHandle?.parentElement===parent)return;
    this._fillHandle?.remove();const handle=this.ownerDocument.createElement("span");handle.className="sheet-fill-handle";handle.title="Drag to fill cells";handle.setAttribute("aria-hidden","true");
    handle.addEventListener("pointerdown",event=>this._startFillDrag(event,handle));
    handle.addEventListener("pointermove",event=>this._moveFillDrag(event));
    handle.addEventListener("pointerup",event=>this._finishFillDrag(event,true));
    handle.addEventListener("pointercancel",event=>this._finishFillDrag(event,false));
    handle.addEventListener("lostpointercapture",event=>this._finishFillDrag(event,false));
    handle.addEventListener("click",event=>event.stopPropagation());
    handle.addEventListener("dblclick",event=>{event.preventDefault();event.stopPropagation();this._fillDownAdjacent();});
    parent.append(handle);this._fillHandle=handle;
  }
  _startFillDrag(event,handle){
    if(event.button!==0||this.readonly||this._filtersEnabled)return;
    event.preventDefault();event.stopPropagation();this._resetRangeDrag();
    this._fillDrag={id:event.pointerId,source:sheetRangeBounds(this._rangeStart,this._rangeEnd),extent:null,handle};this._scroll.dataset.filling="true";handle.setPointerCapture(event.pointerId);
  }
  _moveFillDrag(event){
    const drag=this._fillDrag;if(!drag||drag.id!==event.pointerId)return;
    const hit=this.shadowRoot.elementFromPoint?.(event.clientX,event.clientY);let cell=hit?.closest?.("td[data-row-id][data-column-key]");
    if(!cell&&(!hit||hit===drag.handle||hit===this._rangeFrame)){const x=event.clientX,y=event.clientY;const viewport=this._scroll.getBoundingClientRect();if(x>=viewport.left&&x<viewport.right&&y>=viewport.top&&y<viewport.bottom)cell=[...this._scroll.querySelectorAll("td[data-row-id][data-column-key]")].find(el=>{const rect=el.getBoundingClientRect();return x>=rect.left&&x<rect.right&&y>=rect.top&&y<rect.bottom;});}
    if(!cell||!this._scroll.contains(cell)){drag.extent=null;this._paintFillPreview(null,drag.source);return;}
    drag.extent=sheetFillExtent(drag.source,parseCellAddress(cell.dataset.columnKey+cell.dataset.rowId));this._paintFillPreview(drag.extent,drag.source);
  }
  _paintFillPreview(extent,source){
    for(const cell of this._scroll.querySelectorAll("td[data-row-id][data-column-key]")){
      const p=parseCellAddress(cell.dataset.columnKey+cell.dataset.rowId),inside=b=>Boolean(b&&p&&p.row>=b.top&&p.row<=b.bottom&&p.column>=b.left&&p.column<=b.right),preview=inside(extent)&&!inside(source);
      cell.dataset.fillPreview=String(preview);for(const [edge,hit] of [["Top",p?.row===extent?.top],["Bottom",p?.row===extent?.bottom],["Left",p?.column===extent?.left],["Right",p?.column===extent?.right]])cell.dataset["preview"+edge]=String(Boolean(preview&&hit));
    }
  }
  _cancelFillDrag(){
    const drag=this._fillDrag;this._fillDrag=null;if(!drag)return;
    if(drag.handle.hasPointerCapture?.(drag.id))drag.handle.releasePointerCapture(drag.id);
    delete this._scroll.dataset.filling;this._paintFillPreview(null,null);
  }
  _finishFillDrag(event,commit){
    const drag=this._fillDrag;if(!drag||drag.id!==event.pointerId)return;
    event.stopPropagation();if(commit)this._moveFillDrag(event);this._cancelFillDrag();
    if(commit&&drag.extent)this._fillSelection(drag.source,drag.extent);
    else this._applyRange();
  }
  _fillSelection(source,extent){
    if(this.readonly||this._filtersEnabled||!source||!extent||extent.left<0||extent.top<0||extent.right>25||extent.bottom>=this._rows.length)return false;
    if(sheetMergeList(this).some(m=>sheetRangesOverlap(m,extent)))return this._mergeNotice("Unmerge cells before autofill.");
    const height=source.bottom-source.top+1,width=source.right-source.left+1,mod=(v,n)=>((v%n)+n)%n,changes=[];
    for(let r=extent.top;r<=extent.bottom;r++)for(let c=extent.left;c<=extent.right;c++){
      if(r>=source.top&&r<=source.bottom&&c>=source.left&&c<=source.right)continue;
      const sr=source.top+mod(r-source.top,height),sc=source.left+mod(c-source.left,width),from=columnName(sc)+(sr+1),to=columnName(c)+(r+1);
      changes.push({r,c,to,value:shiftSheetFillFormula(this._cells[sr]?.[sc]??"",r-sr,c-sc),format:this._formats[from],style:this._cellStyles[from]?structuredClone(this._cellStyles[from]):null});
    }
    if(!changes.length)return false;this._recordHistory();
    for(const change of changes){const {r,c,to,value,format,style}=change;while(this._cells.length<=r)this._cells.push(Array(this._cells[0].length).fill(""));while(this._cells[r].length<=c)this._cells[r].push("");this._cells[r][c]=value;if(format)this._formats[to]=format;else delete this._formats[to];if(style)this._cellStyles[to]=style;else delete this._cellStyles[to];}
    this._cells=normalizeSheet(this._cells);this._sheets[this._sheetIndex].cells=this._cells;
    this._activeAddress=this._rangeStart=columnName(extent.left)+(extent.top+1);this._rangeEnd=columnName(extent.right)+(extent.bottom+1);this._syncGrid();this._rootCell(this._activeAddress)?.focus({preventScroll:true});
    for(const {r,c,value} of changes)notify(this,"cu-cell-change",{id:String(r+1),key:columnName(c),cellValue:value,row:this._rows[r]});return true;
  }
  _fillDownAdjacent(){
    const source=sheetRangeBounds(this._rangeStart,this._rangeEnd);if(!source||this.readonly)return false;
    const neighbor=[source.left-1,source.right+1].find(c=>c>=0&&c<26&&String(this._cells[source.bottom]?.[c]??"")!=="");if(neighbor==null)return false;
    let bottom=source.bottom;for(let r=bottom+1;r<this._cells.length;r++){if(!String(this._cells[r]?.[neighbor]??""))break;if(Array.from({length:source.right-source.left+1},(_,i)=>this._cells[r]?.[source.left+i]??"").some(v=>v!==""))break;bottom=r;}
    return bottom>source.bottom&&this._fillSelection(source,{...source,bottom});
  }
  _sheetListItems(){
    return this._sheets.map((sheet,index)=>({value:"sheet:"+index,label:sheet.name,icon:index===this._sheetIndex?"check":"file",disabled:false}));
  }
  _sheetTabActions(index){
    if(this.readonly||!this._sheets[index])return [];
    return [{value:"rename",label:"Rename",icon:"pencil"},{value:"delete",label:"Delete worksheet",icon:"trash",danger:true,disabled:this._sheets.length<=1}];
  }
  _showSheetMenu(items,trigger,x,y,label){
    if(!items.length)return;
    if(this._sheetMenu.open&&this._sheetMenuTrigger===trigger){this._sheetMenu.hide(true);return;}
    this._sheetMenu.hide();this._sheetMenuTrigger=trigger;trigger.setAttribute("aria-expanded","true");this._sheetMenu.setAttribute("aria-label",label);this._sheetMenu.items=items;this._sheetMenu.showAt(x,y,trigger);
  }
  _openSheetList(){
    const button=this._sheetListButton,rect=button.getBoundingClientRect();
    this._showSheetMenu(this._sheetListItems(),button,rect.left,rect.top,"All worksheets");
  }
  _openSheetTabMenu(index,trigger,x,y){
    this._menuSheetIndex=index;this._showSheetMenu(this._sheetTabActions(index),trigger,x,y,"Worksheet actions");
  }
  _focusSheetTab(index){this._sheetTabs?.querySelector('[role="tab"][data-sheet-index="'+index+'"]')?.focus({preventScroll:true});this._revealSheetTab(index);}
  _revealSheetTab(index){
    const strip=this._sheetTabs,tab=strip?.querySelector('[data-sheet-index="'+index+'"]')?.parentElement;if(!tab)return;
    const outer=strip.getBoundingClientRect(),inner=tab.getBoundingClientRect();if(inner.left<outer.left)strip.scrollLeft+=inner.left-outer.left;else if(inner.right>outer.right)strip.scrollLeft+=inner.right-outer.right;
  }
  _renderSpreadsheetBits(){
    if(!this._sheetTabs)return;
    this._addSheetButton.disabled=this.readonly;
    const signature=JSON.stringify([this._sheetIndex,this.readonly,this._sheets.map(sheet=>sheet.name)]);
    if(signature===this._sheetTabSignature)return;this._sheetTabSignature=signature;
    this._sheetMenu?.hide();this._sheetTabs.replaceChildren();
    this._sheets.forEach((sheet,index)=>{
      const active=index===this._sheetIndex,wrap=this.ownerDocument.createElement("div"),button=this.ownerDocument.createElement("button");
      wrap.className="sheet-tab";wrap.dataset.active=String(active);wrap.setAttribute("role","presentation");
      button.type="button";button.textContent=sheet.name;button.title=sheet.name;button.dataset.sheetIndex=String(index);button.setAttribute("role","tab");button.setAttribute("aria-selected",String(active));button.tabIndex=active?0:-1;
      button.addEventListener("click",()=>{this._switchSheet(index);this._focusSheetTab(index);});
      button.addEventListener("dblclick",()=>this._renameSheet(index));
      button.addEventListener("contextmenu",e=>{e.preventDefault();this._openSheetTabMenu(index,button,e.clientX,e.clientY);});
      button.addEventListener("keydown",e=>{
        if(e.key==="ContextMenu"||(e.shiftKey&&e.key==="F10")){e.preventDefault();const rect=button.getBoundingClientRect();this._openSheetTabMenu(index,button,rect.left,rect.top);return;}
        if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();
        const next=e.key==="Home"?0:e.key==="End"?this._sheets.length-1:(index+(e.key==="ArrowRight"?1:-1)+this._sheets.length)%this._sheets.length;this._switchSheet(next);this._focusSheetTab(next);
      });
      wrap.append(button);
      if(active&&!this.readonly){const menu=this.ownerDocument.createElement("cu-icon-button");menu.className="sheet-tab-menu";menu.setAttribute("size","sm");menu.setAttribute("name","chevron-down");menu.setAttribute("label","Worksheet actions: "+sheet.name);menu.setAttribute("aria-haspopup","menu");menu.setAttribute("aria-expanded","false");
        menu.addEventListener("cu-press",event=>{event.stopPropagation();const rect=menu.getBoundingClientRect();this._openSheetTabMenu(index,menu,rect.left,rect.top);});wrap.append(menu);}
      this._sheetTabs.append(wrap);
    });
    this._revealSheetTab(this._sheetIndex);
  }
  _switchSheet(index) { if(!Number.isInteger(index)||!this._sheets[index]||index===this._sheetIndex)return false;this._headerSelection=null;this._formatPainter=null;this._sheets[this._sheetIndex].cells = this._cells; this._sheetIndex = index; this._cells = normalizeSheet(this._sheets[index].cells);if(sheetMergeList(this).length){this._filtersEnabled=false;this._freezeTop=false;this._columnFilters?.clear();} this._activeAddress = "A1"; this._rangeStart=this._rangeEnd="A1";this._page=1;this._syncGrid();return true; }
  addSheet(name) { if (this.readonly) return false; let number=1;while(this._sheets.some(sheet=>sheet.name.toLowerCase()===("Sheet "+number).toLowerCase()))number++;const clean=String(name??"").trim().slice(0,31)||`Sheet ${number}`; this._recordHistory(); this._sheets.push({ name: clean, cells: normalizeSheet([]) }); this._switchSheet(this._sheets.length - 1); notify(this, "cu-sheet-change", { action: "add", name: clean }); return true; }
  _renameSheet(index){if(this.readonly||!this._sheets[index])return;this._renameTarget=this._sheets[index];this._renameInput.value=this._renameTarget.name;this._renameDialog.showModal();this._renameInput.focus();}
  _commitRename(){const sheet=this._renameTarget,name=this._renameInput.value.trim().slice(0,31);if(this.readonly||!name||!this._sheets.includes(sheet))return;this._recordHistory();sheet.name=name;this._renameDialog.close();this._renderSpreadsheetBits();notify(this,"cu-sheet-change",{action:"rename",name});}
  _deleteSheet(index=this._sheetIndex){if(this.readonly||this._sheets.length<=1||!this._sheets[index])return;this._deleteTarget=this._sheets[index];this._deleteDialog.textContent="Delete "+this._deleteTarget.name+"?";this._deleteDialog.showModal();}
  _commitDeleteSheet(){const index=this._sheets.indexOf(this._deleteTarget);if(this.readonly||index<0||this._sheets.length<=1)return;this._recordHistory();const name=this._sheets[index].name;const active=this._sheets[this._sheetIndex];this._sheets.splice(index,1);this._sheetIndex=active===this._deleteTarget?Math.min(index,this._sheets.length-1):this._sheets.indexOf(active);this._cells=normalizeSheet(this._sheets[this._sheetIndex].cells);if(sheetMergeList(this).length){this._filtersEnabled=false;this._freezeTop=false;this._columnFilters?.clear();}this._activeAddress=this._rangeStart=this._rangeEnd="A1";this._page=1;this._syncGrid();notify(this,"cu-sheet-change",{action:"delete",name});}
  _snapshot() { return { sheets: this._sheets.map(sheet => ({ name: sheet.name, cells: normalizeSheet(sheet.cells), merges: (sheet.merges||[]).map(m=>({...m})), richText:structuredClone(sheet.richText||{}) })), active: this._sheetIndex, formats: { ...this._formats }, styles: structuredClone(this._cellStyles || {}), widths:{...this._columnWidths},filters:this._filtersEnabled,gridlines:this._gridlines,freezeTop:this._freezeTop,zoom:this._zoom||100 }; }
  _recordHistory() { if (!this._sheets) return; this._history.push(this._snapshot()); if (this._history.length > 100) this._history.shift(); this._future = []; }
  _restoreSnapshot(snapshot) { this._headerSelection=null;this._sheets = snapshot.sheets; this._sheetIndex = snapshot.active; this._cells = normalizeSheet(this._sheets[this._sheetIndex].cells); this._formats = snapshot.formats; this._cellStyles = snapshot.styles; this._columnWidths=snapshot.widths||{};this._filtersEnabled=Boolean(snapshot.filters);this._gridlines=snapshot.gridlines!==false;this._freezeTop=Boolean(snapshot.freezeTop);this._zoom=snapshot.zoom||100;this._syncGrid(); }
  undo() { if (this.readonly||!this._history.length) return false; this._future.push(this._snapshot()); this._restoreSnapshot(this._history.pop()); return true; }
  redo() { if (this.readonly||!this._future.length) return false; this._history.push(this._snapshot()); this._restoreSnapshot(this._future.pop()); return true; }
  _applyFormat(format) { if(this.readonly)return;if(!SHEET_NUMBER_FORMATS.has(format))return;this._recordHistory(); const start=parseCellAddress(this._rangeStart),end=parseCellAddress(this._rangeEnd); for(let row=Math.min(start.row,end.row);row<=Math.max(start.row,end.row);row++)for(let column=Math.min(start.column,end.column);column<=Math.max(start.column,end.column);column++)this._formats[`${columnName(column)}${row+1}`]=format==="general"?"":format; this._syncGrid(); }
  _selectedPoints(){const start=parseCellAddress(this._rangeStart),end=parseCellAddress(this._rangeEnd),points=[];for(let row=Math.min(start.row,end.row);row<=Math.max(start.row,end.row);row++)for(let column=Math.min(start.column,end.column);column<=Math.max(start.column,end.column);column++)points.push({row,column,address:`${columnName(column)}${row+1}`});return points;}
  _renderCellRichText(cell,address){
    const entry=sheetRichMap(this)[address];if(!entry||cell.dataset.editing==="true"||String(this.getCell(address)??"")!==entry.text||String(this._cellDisplayValue({id:cell.dataset.rowId},{key:cell.dataset.columnKey}))!==entry.text)return;
    appendSheetRichText(cell.querySelector(".sheet-cell-link")||cell,entry.text,entry.runs,this.ownerDocument);
  }
  _openRichTextDialog(){
    if(this.readonly)return false;const address=sheetAnchorAddress(this,this._activeAddress),text=String(this.getCell(address)??"");
    if(!text||text.length>10000||text.trimStart().startsWith("="))return this._mergeNotice("Select a non-empty plain text cell (up to 10,000 characters).");
    const entry=sheetRichMap(this)[address];this._richDraft={sheet:this._sheets[this._sheetIndex],address,text,runs:normalizeSheetRichRuns(text,entry?.text===text?entry.runs:[]),selection:[0,0]};
    this._richInput.value=text;this._richHelp.textContent="Select characters above, then choose a format.";this._refreshRichPreview();this._richDialog.showModal();this._richInput.focus();return true;
  }
  _refreshRichPreview(){const d=this._richDraft;if(d)appendSheetRichText(this._richPreview,d.text,d.runs,this.ownerDocument);}
  _formatRichSelection(patch){
    const d=this._richDraft;if(!d)return false;const [start,end]=d.selection;if(start===end){this._richHelp.textContent="Select some characters first.";return false;}
    d.runs=applySheetRichStyle(d.text,d.runs,start,end,patch);this._richHelp.textContent="Formatted "+(end-start)+" selected characters.";this._refreshRichPreview();return true;
  }
  _commitRichText(){
    const d=this._richDraft;if(this.readonly||!d||d.sheet!==this._sheets[this._sheetIndex]||String(this.getCell(d.address)??"")!==d.text)return false;
    const runs=normalizeSheetRichRuns(d.text,d.runs);this._recordHistory();d.sheet.richText||={};if(runs.length)d.sheet.richText[d.address]={text:d.text,runs};else delete d.sheet.richText[d.address];
    this._richDraft=null;this._richDialog.close();this._syncGrid();notify(this,"cu-cell-format-change",{address:d.address,richText:true});return true;
  }
  _clearFormats(){
    if(this.readonly)return false;const points=this._selectedPoints().filter(({address})=>Object.hasOwn(this._formats,address)||Object.hasOwn(this._cellStyles,address)||Object.hasOwn(sheetRichMap(this),address));if(!points.length)return false;
    this._recordHistory();for(const {address} of points){delete this._formats[address];delete this._cellStyles[address];delete sheetRichMap(this)[address];}this._syncGrid();return true;
  }
  _toggleFormatPainter(){
    if(this.readonly)return false;
    if(this._formatPainter)this._formatPainter=null;else this._formatPainter={format:this._formats[this._activeAddress]||"",style:structuredClone(this._cellStyles[this._activeAddress]||{})};
    this._syncSheetChrome();return Boolean(this._formatPainter);
  }
  _applyCopiedFormat(){
    if(this.readonly||!this._formatPainter)return false;
    const copied=this._formatPainter;this._formatPainter=null;this._recordHistory();
    for(const {address} of this._selectedPoints()){if(copied.format)this._formats[address]=copied.format;else delete this._formats[address];if(Object.keys(copied.style).length)this._cellStyles[address]=structuredClone(copied.style);else delete this._cellStyles[address];}
    this._syncGrid();return true;
  }
  _mergeNotice(message){if(this._status)this._status.textContent=message;return false;}
  _openMergeMenu(){
    if(this.readonly)return false;const trigger=this._ribbon.querySelector('[data-action="merge-menu"]');
    if(this._styleMenu.open&&this._styleTrigger===trigger){this._styleMenu.hide(true);return false;}
    this._styleMenu.hide();this._styleTrigger=trigger;trigger.setAttribute("aria-expanded","true");
    const bounds=sheetRangeBounds(this._rangeStart,this._rangeEnd),overlap=sheetMergeList(this).some(m=>sheetRangesOverlap(m,bounds)),single=!bounds||(bounds.top===bounds.bottom&&bounds.left===bounds.right),blocked=Boolean(this._filtersEnabled||this._freezeTop||this._hiddenColumns?.size||single||overlap);
    this._styleMenu.setAttribute("aria-label","Merge cells");this._styleMenu.items=[{value:"merge:normal",label:"Merge cells",icon:"table-cells-merge",disabled:blocked},{value:"merge:center",label:"Merge & center",icon:"align-center",disabled:blocked},{separator:true},{value:"merge:unmerge",label:"Unmerge cells",disabled:!overlap}];
    const rect=trigger.getBoundingClientRect();this._styleMenu.showAt(rect.left,rect.bottom,trigger);return true;
  }
  _mergeSelection(center=false){
    if(this.readonly)return false;
    if(this._filtersEnabled||this._freezeTop||this._hiddenColumns?.size)return this._mergeNotice("Disable filters, frozen rows and hidden columns before merging.");
    const bounds=sheetRangeBounds(this._rangeStart,this._rangeEnd),merges=sheetMergeList(this);
    const problem=sheetMergeProblem(bounds,merges,this._cells,this._pageSize());if(problem)return this._mergeNotice(problem);
    if(bounds.bottom>=this._rows.length||bounds.right>=this._columns.length-1)return this._mergeNotice("Select cells within the worksheet.");
    this._recordHistory();const sheet=this._sheets[this._sheetIndex];sheet.merges=[...merges,{...bounds}];
    while(this._cells.length<=bounds.bottom)this._cells.push(Array(this._cells[0]?.length||1).fill(""));
    for(const row of this._cells)while(row.length<=bounds.right)row.push("");
    sheet.cells=this._cells;this._activeAddress=this._rangeStart=columnName(bounds.left)+(bounds.top+1);this._rangeEnd=columnName(bounds.right)+(bounds.bottom+1);
    if(center)this._cellStyles[this._activeAddress]={...this._cellStyles[this._activeAddress],align:"center",verticalAlign:"middle"};
    this._syncGrid();this._rootCell(this._activeAddress)?.focus({preventScroll:true});notify(this,"cu-merge-change",{action:"merge",range:{...bounds},center:Boolean(center)});return true;
  }
  _unmergeSelection(){
    if(this.readonly)return false;const bounds=sheetRangeBounds(this._rangeStart,this._rangeEnd),merges=sheetMergeList(this),removed=merges.filter(m=>sheetRangesOverlap(m,bounds));
    if(!removed.length)return false;this._recordHistory();this._sheets[this._sheetIndex].merges=merges.filter(m=>!sheetRangesOverlap(m,bounds));
    this._syncGrid();this._rootCell(this._activeAddress)?.focus({preventScroll:true});notify(this,"cu-merge-change",{action:"unmerge",ranges:removed.map(m=>({...m}))});return true;
  }
  _renderMergedCells(){
    const merges=sheetMergeList(this);if(!merges.length)return;
    const cells=new Map([...this._body.querySelectorAll("td[data-row-id][data-column-key]")].map(cell=>[cell.dataset.columnKey+cell.dataset.rowId,cell]));
    for(const m of merges){
      const anchor=cells.get(columnName(m.left)+(m.top+1)),covered=[];
      if(!anchor)continue;
      for(let r=m.top;r<=m.bottom;r++)for(let c=m.left;c<=m.right;c++){if(r===m.top&&c===m.left)continue;const cell=cells.get(columnName(c)+(r+1));if(cell)covered.push(cell);}
      if(covered.length!==(m.bottom-m.top+1)*(m.right-m.left+1)-1)continue;
      anchor.rowSpan=m.bottom-m.top+1;anchor.colSpan=m.right-m.left+1;anchor.dataset.mergeAnchor="true";anchor.setAttribute("aria-rowspan",String(anchor.rowSpan));anchor.setAttribute("aria-colspan",String(anchor.colSpan));
      for(const cell of covered){cell.dataset.mergeCovered="true";cell.hidden=true;cell.tabIndex=-1;cell.dataset.editable="false";cell.setAttribute("aria-hidden","true");}
    }
  }
  _openStyleMenu(action){
    if(this.readonly)return false;
    const trigger=this._ribbon.querySelector('[data-action="'+action+'"]');if(!trigger)return false;
    if(this._styleMenu.open&&this._styleTrigger===trigger){this._styleMenu.hide(true);return false;}
    this._styleMenu.hide();this._styleTrigger=trigger;trigger.setAttribute("aria-expanded","true");
    const border=action==="border-style";
    const options=border?[["border:solid","Solid"],["border:dashed","Dashed"],["border:dotted","Dotted"],["border:double","Double"],["border:1","Thin"],["border:2","Medium"],["border:3","Thick"]]:[["preset:heading","Heading"],["preset:input","Input"],["preset:good","Good"],["preset:warning","Warning"],["preset:total","Total"]];
    this._styleMenu.setAttribute("aria-label",border?"Border style":"Cell styles");this._styleMenu.items=options.map(([value,label])=>({value,label}));
    const rect=trigger.getBoundingClientRect();this._styleMenu.showAt(rect.left,rect.bottom,trigger);return true;
  }
  _applyBorderStyle(value){
    if(this.readonly)return false;
    if(SHEET_BORDER_STYLES.has(value)){this._applyStyle("borderStyle",value);return true;}
    if(["1","2","3"].includes(value)){this._applyStyle("borderWidth",Number(value));return true;}return false;
  }
  _applyCellPreset(name){
    if(this.readonly||!Object.hasOwn(SHEET_CELL_STYLES,name))return false;
    this._recordHistory();for(const {address} of this._selectedPoints())this._cellStyles[address]={...this._cellStyles[address],...SHEET_CELL_STYLES[name]};
    this._syncGrid();return true;
  }
  _openLinkDialog(){
    if(this.readonly)return false;
    this._linkTarget={sheet:this._sheets[this._sheetIndex],address:this._activeAddress};
    this._linkInput.removeAttribute("error");this._linkInput.value=this._cellStyles[this._activeAddress]?.href||"";this._linkDialog.querySelector('[data-link-action="remove"]').disabled=!this._linkInput.value;
    this._linkDialog.showModal();this._linkInput.focus();return true;
  }
  _commitLink(remove=false){
    const target=this._linkTarget;if(this.readonly||!target||target.sheet!==this._sheets[this._sheetIndex])return false;
    const href=remove?"":safeSheetLink(this._linkInput.value);if(!remove&&!href){this._linkInput.setAttribute("error","Enter a valid HTTP or HTTPS address.");this._linkInput.focus();return false;}
    if(!this._setCellLink(target.address,href))return false;this._linkDialog.close();this._linkTarget=null;return true;
  }
  _setCellLink(address,href){
    const point=parseCellAddress(address);if(this.readonly||!point||href&&!safeSheetLink(href))return false;
    if(!href&&!this._cellStyles[address]?.href)return true;
    this._recordHistory();const style=this._cellStyles[address]||={};
    if(href){style.href=href;while(this._cells.length<=point.row)this._cells.push(Array(this._cells[0]?.length||1).fill(""));while(this._cells[point.row].length<=point.column)this._cells[point.row].push("");if(this._cells[point.row][point.column]==="")this._cells[point.row][point.column]=href;}else delete style.href;
    this._sheets[this._sheetIndex].cells=this._cells;this._syncGrid();notify(this,"cu-cell-change",{id:String(point.row+1),key:columnName(point.column),cellValue:this._cells[point.row]?.[point.column]??"",row:this._rows[point.row]});return true;
  }
  _showBorderSection(section,focus=true){
    if(!["main","color","style"].includes(section)||!this._borderMenu)return false;
    this._borderMenu.dataset.section=section;
    for(const view of this._borderMenu.querySelectorAll("[data-border-view]"))view.hidden=view.dataset.borderView!==section;
    if(this._borderMenu.open){this._borderMenu._placePanel();if(focus)this._borderMenu.querySelector('[data-border-view="'+section+'"] cu-button')?.focus({preventScroll:true});}
    return true;
  }
  _openBorderMenu(){
    if(this.readonly)return false;if(this._borderMenu.open){this._borderMenu.hide();return false;}this._borderMenu.show();return true;
  }
  _applyBorders(mode){
    if(this.readonly||!["all","outer","inner","horizontal","vertical","top","bottom","left","right","none"].includes(mode))return false;
    const bounds=sheetRangeBounds(this._rangeStart,this._rangeEnd);if(!bounds)return false;
    const changes=[];
    for(const {row,column,address} of this._selectedPoints()){
      const style=this._cellStyles[address]||{},next={...style};
      const sides={Top:row===bounds.top,Bottom:row===bounds.bottom,Left:column===bounds.left,Right:column===bounds.right};
      for(const [edge,outer] of Object.entries(sides)){
        const key="border"+edge,vertical=edge==="Left"||edge==="Right";
        if(mode==="none")delete next[key];
        else if(mode==="all"||(mode==="outer"&&outer)||(mode==="inner"&&!outer)||(mode==="horizontal"&&!outer&&!vertical)||(mode==="vertical"&&!outer&&vertical)||(mode===edge.toLowerCase()&&outer))next[key]=true;
      }
      if(["Top","Bottom","Left","Right"].some(edge=>style["border"+edge]!==next["border"+edge]))changes.push([address,next]);
    }
    if(!changes.length)return false;
    this._recordHistory();for(const [address,next] of changes)this._cellStyles[address]=next;
    this._syncGrid();return true;
  }
  _applyVerticalAlignment(value){
    if(this.readonly||!["top","middle","bottom"].includes(value))return false;
    const points=this._selectedPoints();
    if(!points.some(({address})=>(this._cellStyles?.[address]?.verticalAlign||"middle")!==value)){
      // A toggle button emits cu-press even when already selected; restore its pressed state.
      this._syncFormulaBar();return false;
    }
    this._applyStyle("verticalAlign",value);return true;
  }
  _applySheetColor(key,value){
    if(this.readonly||!["color","fill","borderColor"].includes(key)||typeof value!=="string"||(value!==""&&!/^#[0-9a-f]{6}$/i.test(value)))return false;
    const points=this._selectedPoints().filter(({address})=>(this._cellStyles?.[address]?.[key]||"")!==value);if(!points.length)return false;
    this._recordHistory();this._cellStyles||={};
    for(const {address} of points){if(value){this._cellStyles[address]||={};this._cellStyles[address][key]=value;}else if(this._cellStyles[address])delete this._cellStyles[address][key];}
    this._syncGrid();return true;
  }
  _applyStyle(key,value){if(this.readonly)return;this._recordHistory();this._cellStyles||={};for(const {address} of this._selectedPoints()){this._cellStyles[address]||={};this._cellStyles[address][key]=value;}this._syncGrid();}
  _toggleCellStyle(style) { this._cellStyles ||= {};const enabled=!this._cellStyles[this._activeAddress]?.[style];this._applyStyle(style,enabled); }
  _toggleRangeProperty(key){this._applyStyle(key,!this._cellStyles?.[this._activeAddress]?.[key]);}
  _setFormatDigits(delta){if(this.readonly)return;this._cellStyles||={};this._recordHistory();for(const {address}of this._selectedPoints()){this._cellStyles[address]||={};this._cellStyles[address].decimals=Math.max(0,Math.min(8,(this._cellStyles[address].decimals??2)+delta));}this._syncGrid();}
  _shiftFormulaReferences(axis,from,delta,deleted=false){const pattern=/([A-Z])([1-9]\d*)/g;for(const row of this._cells)for(let column=0;column<row.length;column++){const input=String(row[column]??"");if(!input.startsWith("="))continue;row[column]=input.replace(pattern,(match,letter,digit)=>{let index=axis==="row"?Number(digit)-1:letter.toUpperCase().charCodeAt(0)-65;if(index<from)return match;if(deleted&&index===from)return "#REF!";index+=delta;if(index<0||(axis==="column"&&index>25))return "#REF!";return axis==="row"?`${letter}${index+1}`:`${columnName(index)}${digit}`;});}}
  _insertDelete(axis,remove=false,append=false,requestedIndex=null){
    if(this.readonly||!["row","column"].includes(axis))return false;
    const point=parseCellAddress(this._activeAddress);if(!point)return false;
    const width=this._cells.reduce((n,row)=>Math.max(n,row.length),1),size=axis==="row"?this._cells.length:width;
    const index=requestedIndex??(append?size:axis==="row"?point.row:point.column);
    if(!Number.isInteger(index)||index<0||(axis==="column"&&index>=26)||remove&&(size<=1||index>=size)||!remove&&axis==="column"&&width>=26)return false;
    const merges=shiftSheetMerges(sheetMergeList(this),axis,index,remove,this._pageSize?.()||100);if(!merges)return this._mergeNotice("Cannot remove a merged anchor or move a merge across a page boundary.");
    this._recordHistory();this._cells=normalizeSheet(this._cells);
    if(axis==="row"){if(remove)this._cells.splice(index,1);else{while(this._cells.length<index)this._cells.push(Array(width).fill(""));this._cells.splice(index,0,Array(width).fill(""));}}
    else for(const row of this._cells){if(remove)row.splice(index,1);else{while(row.length<index)row.push("");row.splice(index,0,"");}}
    this._shiftFormulaReferences(axis,index,remove?-1:1,remove);
    const remap=source=>Object.fromEntries(Object.entries(source).flatMap(([address,value])=>{const p=parseCellAddress(address);if(!p)return [];const n=axis==="row"?p.row:p.column;if(remove&&n===index)return [];const next=n>=index?n+(remove?-1:1):n;if(axis==="column"&&next>=26)return [];return [[columnName(axis==="column"?next:p.column)+(axis==="row"?next+1:p.row+1),value]];}));
    this._formats=remap(this._formats);this._cellStyles=remap(this._cellStyles);this._sheets[this._sheetIndex].merges=merges;this._sheets[this._sheetIndex].richText=remap(sheetRichMap(this));
    if(axis==="column")this._columnWidths=Object.fromEntries(Object.entries(remap(Object.fromEntries(Object.entries(this._columnWidths).map(([key,value])=>[key+"1",value])))).map(([address,value])=>[address.slice(0,-1),value]));
    this._sheets[this._sheetIndex].cells=this._cells;
    this._headerSelection=null;this._activeAddress=this._rangeStart=this._rangeEnd=columnName(Math.min(axis==="column"?index:point.column,25))+(Math.min(axis==="row"?index:point.row,this._cells.length-1)+1);this._syncGrid();return true;
  }
  _sortRows(direction){if(this.readonly)return;if(sheetMergeList(this).length)return this._mergeNotice("Unmerge cells before sorting.");const p=parseCellAddress(this._activeAddress),hasHeader=this._cells.length>1&&this._cells[0].some(value=>value!==""&&!Number.isFinite(Number(value))&&!String(value).startsWith("=")),from=hasHeader?1:0;const order=Array.from({length:this._cells.length-from},(_,i)=>from+i);order.sort((a,b)=>{const av=this.getComputedCell(`${columnName(p.column)}${a+1}`),bv=this.getComputedCell(`${columnName(p.column)}${b+1}`),an=Number(av),bn=Number(bv);const result=Number.isFinite(an)&&Number.isFinite(bn)?an-bn:String(av??"").localeCompare(String(bv??""),undefined,{numeric:true,sensitivity:"base"});return direction==="desc"?-result:result;});this._recordHistory();const next=this._cells.slice(0,from).concat(order.map(index=>this._cells[index]));const rowMap=new Map(order.map((old,index)=>[old,from+index]));for(let r=from;r<next.length;r++)for(let c=0;c<next[r].length;c++)if(String(next[r][c]).startsWith("="))next[r][c]=String(next[r][c]).replace(/([A-Z])([1-9]\d*)/g,(match,col,digit)=>{const old=Number(digit)-1;return rowMap.has(old)?`${col}${rowMap.get(old)+1}`:match;});this._sheets[this._sheetIndex].richText=Object.fromEntries(Object.entries(sheetRichMap(this)).map(([address,entry])=>{const p=parseCellAddress(address);return [p&&rowMap.has(p.row)?columnName(p.column)+(rowMap.get(p.row)+1):address,entry];}));this._cells=next;this._sheets[this._sheetIndex].cells=next;this._syncGrid();}
  _copySelection(cut=false){const points=this._selectedPoints(),start=parseCellAddress(this._rangeStart),end=parseCellAddress(this._rangeEnd),rows=[];for(let row=Math.min(start.row,end.row);row<=Math.max(start.row,end.row);row++){const values=[];for(let column=Math.min(start.column,end.column);column<=Math.max(start.column,end.column);column++)values.push(String(this.getComputedCell(`${columnName(column)}${row+1}`)??""));rows.push(values.join("\t"));}this._clipboardText=rows.join("\n");this.ownerDocument.defaultView.navigator.clipboard?.writeText(this._clipboardText).catch(()=>{});if(cut&&!this.readonly){this._recordHistory();for(const {row,column}of points)if(this._cells[row])this._cells[row][column]="";this._sheets[this._sheetIndex].cells=this._cells;this._syncGrid();}}
  async _pasteClipboard(){if(this.readonly)return;const clipboard=this.ownerDocument.defaultView.navigator.clipboard;try{if(!clipboard?.readText)throw new Error("Clipboard unavailable");const text=await clipboard.readText();if(text)this._pasteText(text);}catch{this._status.textContent="Clipboard access is unavailable. Focus a cell and press Ctrl+V instead.";}}
  _pasteText(text){if(this.readonly)return;const start=parseCellAddress(this._activeAddress),rows=String(text).replace(/\r/g,"").split("\n").map(row=>row.split("\t"));const target={top:start.row,bottom:start.row+rows.length-1,left:start.column,right:Math.min(25,start.column+Math.max(...rows.map(r=>r.length))-1)};if((rows.length>1||rows[0].length>1)&&sheetMergeList(this).some(m=>sheetRangesOverlap(m,target)))return this._mergeNotice("Unmerge cells before pasting a range.");this._recordHistory();rows.forEach((row,r)=>row.forEach((value,c)=>{const targetRow=start.row+r,targetCol=start.column+c;if(targetCol<26){while(this._cells.length<=targetRow)this._cells.push(Array(this._cells[0]?.length||1).fill(""));while(this._cells[targetRow].length<=targetCol)this._cells[targetRow].push("");this._cells[targetRow][targetCol]=value;}}));this._sheets[this._sheetIndex].cells=this._cells;this._syncGrid();notify(this,"cu-paste",{address:this._activeAddress,rows:rows.length});}
  _action(action) { if(this.readonly&&!["copy","export","export-png","focus-cell","save-workbook","gridlines","freeze-top-row","toggle-filters","zoom-in","zoom-out"].includes(action))return;if(action==="format-painter")return this._toggleFormatPainter();if(action==="apply-format")return this._applyCopiedFormat();if(action==="clear-format")return this._clearFormats();if(action==="rich-text")return this._openRichTextDialog();if(action==="merge-menu")return this._openMergeMenu();if(action==="border-menu")return this._openBorderMenu();if(action==="border-style"||action==="cell-styles")return this._openStyleMenu(action);if(action==="insert-link")return this._openLinkDialog();if(action.startsWith("valign-")&&["top","middle","bottom"].includes(action.slice(7)))return this._applyVerticalAlignment(action.slice(7));if(action==="undo")return this.undo();if(action==="redo")return this.redo();if(action==="export")return this._exportCsv();if(action==="export-png")return this._exportSelectionPng();if(action==="focus-cell"){this._focusCell=!this._focusCell;this._applyRange();this._syncSheetChrome();return this._focusCell;}if(action==="save-workbook")return this._exportWorkbook();if(action==="open-workbook"){this._fileMode="workbook";this._fileInput.accept=".json,application/json";return this._fileInput.click();}if(action==="import"){this._fileMode="csv";this._fileInput.accept=".csv,.tsv,text/csv,text/tab-separated-values";return this._fileInput.click();}if(action==="currency"||action==="percent")return this._applyFormat(action);if(action==="font-up"||action==="font-down"){const size=parseInt(this._cellStyles?.[this._activeAddress]?.fontSize,10)||12;return this._applyStyle("fontSize",`${Math.max(8,Math.min(72,size+(action==="font-up"?1:-1)))}px`);}if(["bold","italic","underline","strike"].includes(action))return this._toggleCellStyle(action);if(action==="wrap")return this._toggleRangeProperty("wrap");if(action==="border-bottom")return this._toggleRangeProperty("borderBottom");if(action==="align-left"||action==="align-center"||action==="align-right")return this._applyStyle("align",action.slice(6));if(action==="decimal-up")return this._setFormatDigits(1);if(action==="decimal-down")return this._setFormatDigits(-1);if(action==="cut")return this._copySelection(true);if(action==="copy")return this._copySelection(false);if(action==="paste")return this._pasteClipboard();if(action==="delete-sheet")return this._deleteSheet();if(action==="add-sheet")return this.addSheet();if(action==="add-row")return this._insertDelete("row",false,true);if(action==="add-column")return this._insertDelete("column",false,true);if(action==="insert-row")return this._insertDelete("row");if(action==="delete-row")return this._insertDelete("row",true);if(action==="insert-column")return this._insertDelete("column");if(action==="delete-column")return this._insertDelete("column",true);if(action==="autofit-column")return this.autoFitColumn(columnName(parseCellAddress(this._activeAddress).column));if(action==="sort-asc"||action==="sort-desc")return this._sortRows(action.slice(5));if(action==="toggle-filters"){if(!this._filtersEnabled&&sheetMergeList(this).length)return this._mergeNotice("Unmerge cells before filtering.");this._filtersEnabled=!this._filtersEnabled;if(!this._filtersEnabled)this._columnFilters.clear();this._syncGrid();return;}if(action==="gridlines"){this._gridlines=!this._gridlines;this._render();return;}if(action==="freeze-top-row"){if(!this._freezeTop&&sheetMergeList(this).length)return this._mergeNotice("Unmerge cells before freezing rows.");this._freezeTop=!this._freezeTop;this._render();return;}if(action==="zoom-in"||action==="zoom-out"){this._zoom=Math.max(70,Math.min(150,(this._zoom||100)+(action==="zoom-in"?10:-10)));this._scroll.style.zoom=`${this._zoom}%`;this._refreshRangeFrame();this._syncSheetChrome();return;}if(action==="sum"){const point=parseCellAddress(this._activeAddress),end=point.row;this.setCell(this._activeAddress,end?`=SUM(${columnName(point.column)}1:${columnName(point.column)}${end})`:"=0");}}
  _copy(event, cut = false) { const cell=event.target.closest("td[data-row-id][data-column-key]"); if(!cell||event.target!==cell||cell.dataset.editing==="true")return; const start=parseCellAddress(this._rangeStart),end=parseCellAddress(this._rangeEnd),rows=[];for(let row=Math.min(start.row,end.row);row<=Math.max(start.row,end.row);row++){const values=[];for(let column=Math.min(start.column,end.column);column<=Math.max(start.column,end.column);column++)values.push(String(this.getComputedCell(`${columnName(column)}${row+1}`)??""));rows.push(values.join("\t"));}event.clipboardData?.setData("text/plain",rows.join("\n"));event.preventDefault();if(cut&&!this.readonly){this._recordHistory();for(let row=Math.min(start.row,end.row);row<=Math.max(start.row,end.row);row++)for(let column=Math.min(start.column,end.column);column<=Math.max(start.column,end.column);column++)if(this._cells[row])this._cells[row][column]="";this._sheets[this._sheetIndex].cells=this._cells;this._syncGrid();} }
  _paste(event) { const cell = event.target.closest("td[data-row-id][data-column-key]"); const text = event.clipboardData?.getData("text/plain"); if (!cell || event.target!==cell || cell.dataset.editing==="true" || text == null || this.readonly) return; event.preventDefault(); const start = parseCellAddress(`${cell.dataset.columnKey}${cell.dataset.rowId}`), rows = text.replace(/\r/g, "").split("\n").map(row => row.split("\t")); this._recordHistory(); rows.forEach((row, r) => row.forEach((value, c) => { const targetRow = start.row + r, targetCol = start.column + c; if (targetCol < 26) { while (this._cells.length <= targetRow) this._cells.push(Array(this._cells[0]?.length || 1).fill("")); while (this._cells[targetRow].length <= targetCol) this._cells[targetRow].push(""); this._cells[targetRow][targetCol] = value; } })); this._sheets[this._sheetIndex].cells = this._cells; this._syncGrid(); notify(this, "cu-paste", { address: this._activeAddress, rows: rows.length }); }
  async _importFile() { if(this.readonly){this._fileInput.value="";return;}const file = this._fileInput.files?.[0]; if (!file) return; try { const text = (await file.text()).replace(/^\uFEFF/, ""); if(this._fileMode==="workbook"||file.name.toLowerCase().endsWith(".json")){this._loadWorkbook(JSON.parse(text));notify(this,"cu-import",{name:file.name,worksheets:this._sheets.length});}else{const separator=file.name.toLowerCase().endsWith(".tsv")?"\t":",";const rows=parseDelimited(text,separator);this._recordHistory();this._formats={};this._cellStyles={};this.cells=rows;notify(this,"cu-import",{name:file.name,rows:rows.length});} } catch(error) { this._status.textContent = error instanceof SyntaxError ? "This file is not valid JSON/CSV data." : "Could not open this file. Check its format and try again."; } finally { this._fileInput.value = "";this._fileMode="csv"; } }
  _loadWorkbook(data){if(!data||data.format!=="cu-workbook"||data.version!==1||!Array.isArray(data.sheets)||!data.sheets.length||data.sheets.some(sheet=>typeof sheet?.name!=="string"||!Array.isArray(sheet.cells)))throw new Error("Unsupported workbook format.");this._headerSelection=null;this._recordHistory();this._sheets=data.sheets.map(sheet=>{const cells=normalizeSheet(sheet.cells);return {name:sheet.name.slice(0,31)||"Sheet",cells,merges:normalizeSheetMerges(sheet.merges,cells),richText:normalizeSheetRichMap(sheet.richText,cells)};});this._sheetIndex=Math.max(0,Math.min(data.active|0,this._sheets.length-1));this._cells=normalizeSheet(this._sheets[this._sheetIndex].cells);this._formats=data.formats&&typeof data.formats==="object"?{...data.formats}:{};this._cellStyles=data.styles&&typeof data.styles==="object"?structuredClone(data.styles):{};this._columnWidths=data.widths&&typeof data.widths==="object"?{...data.widths}:{};this._gridlines=data.view?.gridlines!==false;this._freezeTop=Boolean(data.view?.freezeTop)&&!sheetMergeList(this).length;if(sheetMergeList(this).length){this._filtersEnabled=false;this._columnFilters?.clear();}this._zoom=Math.max(70,Math.min(150,Number(data.view?.zoom)||100));this._activeAddress="A1";this._rangeStart=this._rangeEnd="A1";this._syncGrid();}
  _exportSelectionPng(){
    const bounds=sheetRangeBounds(this._rangeStart,this._rangeEnd),layout=sheetPngLayout(bounds,this._columnWidths);
    const status=message=>{if(this._status)this._status.textContent=message;};
    if(sheetMergeList(this).some(m=>sheetRangesOverlap(m,bounds)))return this._mergeNotice("PNG export of merged cells is not supported yet.");
    if(!layout){status("Selection too large for PNG. Select a smaller range.");return false;}
    const canvas=this.ownerDocument.createElement("canvas");canvas.width=layout.width;canvas.height=layout.height;
    const ctx=canvas.getContext("2d");if(!ctx||typeof canvas.toBlob!=="function"){status("PNG export is unavailable.");return false;}
    const computed=this.ownerDocument.defaultView.getComputedStyle(this),token=(name,fallback)=>computed.getPropertyValue(name).trim()||fallback;
    const surface=token("--cu-surface","#ffffff"),text=token("--cu-text","#242424"),grid=token("--cu-border","#e5e5e5"),font=token("--cu-font-body","system-ui");
    const color=(value,fallback)=>/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(value||"")?value:fallback;
    ctx.fillStyle=surface;ctx.fillRect(0,0,layout.width,layout.height);
    const edges=[["Top",0,0,1,0],["Right",1,0,1,1],["Bottom",0,1,1,1],["Left",0,0,0,1]],borders=[];
    for(let ri=0;ri<layout.rows;ri++){
      const row=bounds.top+ri,y=ri*layout.rowHeight,h=layout.rowHeight;let x=0;
      for(let ci=0;ci<layout.columns.length;ci++){
        const key=columnName(bounds.left+ci),address=key+(row+1),w=layout.columns[ci],style=this._cellStyles[address]||{},format=this._formats[address]||"general";
        ctx.fillStyle=color(style.fill,surface);ctx.fillRect(x,y,w,h);
        if(this._gridlines){ctx.strokeStyle=grid;ctx.lineWidth=1;ctx.setLineDash([]);ctx.strokeRect(x+.5,y+.5,w,h);}
        ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,w-2,h-2);ctx.clip();
        const size=Math.max(8,Math.min(72,parseInt(style.fontSize,10)||12)),family=typeof style.fontFamily==="string"&&/^[\w ,'-]{1,80}$/.test(style.fontFamily)?style.fontFamily:font;
        ctx.font="12px system-ui";ctx.font=(style.italic?"italic ":"")+(style.bold?"700 ":"400 ")+size+"px "+family;
        const value=String(this._cellDisplayValue({id:String(row+1)},{key})??"").replace(/[\r\n]+/g," ");
        const align=["left","center","right"].includes(style.align)?style.align:["currency","percent","number","integer","scientific","date","time","datetime"].includes(format)?"right":"left";
        ctx.textAlign=align;ctx.textBaseline="middle";const tx=align==="right"?x+w-6:align==="center"?x+w/2:x+6,ty=style.verticalAlign==="top"?y+Math.min(h/2,size/2+3):style.verticalAlign==="bottom"?y+h-Math.min(h/2,size/2+3):y+h/2;
        ctx.fillStyle=color(style.color,value.startsWith("#")?token("--cu-danger","#c42b1c"):style.href?token("--cu-accent","#0067c0"):text);ctx.fillText(value,tx,ty);
        if(style.underline||style.strike||style.href){const measured=ctx.measureText(value).width,left=align==="right"?tx-measured:align==="center"?tx-measured/2:tx;ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=1;ctx.setLineDash([]);for(const offset of [...(style.underline||style.href?[size*.45]:[]),...(style.strike?[0]:[])]){ctx.beginPath();ctx.moveTo(left,ty+offset);ctx.lineTo(left+measured,ty+offset);ctx.stroke();}}
        ctx.restore();
        for(const [edge,x1,y1,x2,y2] of edges)if(style["border"+edge])borders.push({x1:x+x1*w,y1:y+y1*h,x2:x+x2*w,y2:y+y2*h,style});
        x+=w;
      }
    }
    for(const line of borders){const {style}=line,kind=SHEET_BORDER_STYLES.has(style.borderStyle)?style.borderStyle:"solid";ctx.strokeStyle=color(style.borderColor,text);ctx.lineWidth=kind==="double"?1:Math.max(1,Math.min(3,Number(style.borderWidth)||1));ctx.setLineDash(kind==="dashed"?[5,3]:kind==="dotted"?[1,3]:[]);const horizontal=line.y1===line.y2;for(const offset of kind==="double"?[-1,1]:[0]){ctx.beginPath();ctx.moveTo(line.x1+(horizontal?0:offset),line.y1+(horizontal?offset:0));ctx.lineTo(line.x2+(horizontal?0:offset),line.y2+(horizontal?offset:0));ctx.stroke();}}
    const name=(this._sheets[this._sheetIndex].name.replace(/[^\w-]+/g,"-")||"worksheet")+"-"+columnName(bounds.left)+(bounds.top+1)+"-"+columnName(bounds.right)+(bounds.bottom+1)+".png";
    canvas.toBlob(blob=>{if(!blob){status("PNG export failed.");return;}downloadBlob(blob,name,"image/png",this.ownerDocument);status("PNG exported: "+name);},"image/png");return true;
  }
  _exportWorkbook(){const data={format:"cu-workbook",version:1,active:this._sheetIndex,sheets:this._sheets.map(sheet=>({name:sheet.name,cells:normalizeSheet(sheet.cells),merges:(sheet.merges||[]).map(m=>({...m})),richText:structuredClone(sheet.richText||{})})),formats:this._formats,styles:this._cellStyles,widths:this._columnWidths,view:{gridlines:this._gridlines,freezeTop:this._freezeTop,zoom:this._zoom||100}};downloadBlob(JSON.stringify(data,null,2),"workbook.json","application/json;charset=utf-8",this.ownerDocument);}
  _exportCsv() { const rows = calculateSheet(this._cells).map(row => row.map(value => { const text = String(value ?? ""); return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text; }).join(",")); downloadBlob(rows.join("\r\n"),`${this._sheets[this._sheetIndex].name.replace(/[^\w-]+/g,"-")}.csv`,"text/csv;charset=utf-8",this.ownerDocument); }
}
define("cu-spreadsheet", CuSpreadsheet);
