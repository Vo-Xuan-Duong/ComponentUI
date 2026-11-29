import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {ICON_NAMES} from "../packages/icons/src/icons.js";
const source=await readFile(new URL("../packages/web/src/components/spreadsheet.js",import.meta.url),"utf8");
test("Spreadsheet has one compact shared toolbar without ribbon panels",()=>{
 assert.match(source,/<cu-toolbar class=\\"sheet-tools/);
 assert.doesNotMatch(source,/data-ribbon-tab|data-ribbon-panel|_selectRibbon/);
 assert.match(source,/\.sheet-tool-group\{display:flex;align-items:center;flex:none/);
 assert.match(source,/\.sheet-tools::part\(toolbar\).*flex-wrap:nowrap/);
 for(const tag of ["cu-icon-button","cu-select","cu-text-field","cu-color-picker","cu-context-menu","cu-dialog","cu-confirm-dialog","cu-popover"])assert.ok(source.includes(tag));
 assert.doesNotMatch(source,/defaultView\.(prompt|confirm)\(/);
 assert.match(source,/this\._pagePrev\.disabled=this\._prev\.disabled/);
 assert.match(source,/this\._pageNext\.disabled=this\._next\.disabled/);
 assert.match(source,/clipboard\.readText\(\)/);
 for(const match of source.matchAll(/<cu-icon-button[^>]*?name=\\"([^"\\]+)\\"/g))assert.ok(ICON_NAMES.includes(match[1]),match[1]);
});
test("formatting and history respect readonly",()=>{
 assert.match(source,/_applyFormat\(format\) \{ if\(this\.readonly\)return/);
 assert.match(source,/undo\(\) \{ if \(this\.readonly\|\|/);
 assert.match(source,/redo\(\) \{ if \(this\.readonly\|\|/);
 assert.match(source,/styles: structuredClone\(this\._cellStyles/);
});
test("overflow actions and selection statistics remain available",()=>{
 for(const action of ["open-workbook","save-workbook","insert-row","delete-column","gridlines","freeze-top-row"])assert.ok(source.includes('["'+action+'"'));
 assert.match(source,/this\._moreMenu\.showAt/);
 assert.match(source,/Sum: /);
 assert.match(source,/Avg: /);
});

import {CuSpreadsheet,sheetRangeBounds,sheetFillExtent,shiftSheetFillFormula,sheetRangeFrameRect,sheetBorderSpec,safeSheetLink,formatSheetDate,sheetPngLayout,sheetRangesOverlap,expandMergedSheetRange,sheetMergeProblem,normalizeSheetMerges,sheetHeaderRange,shiftSheetMerges,normalizeSheetRichRuns,applySheetRichStyle} from "../packages/web/src/components/spreadsheet.js";
test("inline spreadsheet editor uses full-cell styling and shared field parts",()=>{
 assert.match(source,/td\[data-editing=true\]>\.cell-editor\[data-cell-editor\]\{position:absolute;inset:0/);
 assert.match(source,/\.cell-editor::part\(input\).*border:0;border-radius:0;outline:none/);
 assert.doesNotMatch(source,/\.cell-editor\{min-width:130px/);
 assert.match(source,/\.cell-editor::part\(field\)/);
 assert.match(source,/cu-select::part\(control\)\{padding-inline:8px;gap:4px/);
});
test("typing starts an edit, Delete clears selection and editor shortcuts stay local",()=>{
 const calls=[],cell={dataset:{rowId:"3",columnKey:"A"},matches:()=>true};
 const host={readonly:false,_activeAddress:"A3",_beginTypedEdit:(c,v)=>calls.push(["edit",v]),_clearSelectedCells:()=>calls.push(["clear"]),_moveActive:(...v)=>calls.push(v)};
 const key=(key,extra={})=>CuSpreadsheet.prototype._handleSheetKey.call(host,{target:cell,key,preventDefault(){},...extra});
 key("x");key("Backspace");key("Delete");key("Tab");key("Tab",{shiftKey:true});key("ArrowDown");
 cell.dataset.editing="true";key("Delete");cell.dataset.editing="false";host.readonly=true;key("x");
 assert.deepEqual(calls,[["edit","x"],["edit",""],["clear"],[0,1],[1,0,undefined]]);
});
test("clear selected cells records one history entry and ignores empty cells",()=>{
 const calls=[],host={readonly:false,_cells:[["a",""],["b","c"]],_sheets:[{}],_sheetIndex:0,_activeAddress:"A1",_rows:[],_selectedPoints:()=>[{row:0,column:0},{row:0,column:1},{row:1,column:0}],_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render"),_rootCell:()=>null,dispatchEvent:()=>true};
 // The browser-independent method emits normal CustomEvents in browser environments.
 if(typeof CustomEvent!=="function")return;
 assert.equal(CuSpreadsheet.prototype._clearSelectedCells.call(host),true);
 assert.deepEqual(host._cells,[["",""],["","c"]]);assert.deepEqual(calls,["history","render"]);
});

test("spreadsheet selection cursor, text cursor and resize cursor are distinct",()=>{
 assert.match(source,/--cu-spreadsheet-cell-cursor/);
 assert.match(source,/cursor:var\(--cu-spreadsheet-cell-cursor,default\)/);
 assert.match(source,/--cu-spreadsheet-intersection-cursor/);
 assert.match(source,/10 10, default/);
 assert.match(source,/data-intersection-cursor=true\]:not\(\[data-editing=true\]\)/);
 assert.match(source,/td:not\(\[data-editing=true\]\)\{cursor:default\}/);
 assert.match(source,/cursor:text;user-select:text/);
 assert.match(source,/cursor:col-resize/);
 assert.match(source,/dataset\.rangeHeader/);
 assert.match(source,/this\._selectionPointer!==event\.pointerId/);
});
test("column width changes are clamped, undoable and respect readonly",()=>{
 const calls=[],host={readonly:false,_columnWidths:{},_recordHistory:()=>calls.push("history"),_syncColumnWidths:()=>calls.push("width"),_syncSheetChrome:()=>calls.push("chrome")};
 const set=CuSpreadsheet.prototype._setSheetColumnWidth;
 assert.equal(set.call(host,"A",900),true);assert.equal(host._columnWidths.A,800);
 assert.equal(set.call(host,"A",900),false);assert.equal(set.call(host,"A",10),true);assert.equal(host._columnWidths.A,72);
 host.readonly=true;assert.equal(set.call(host,"A",100),false);
 assert.deepEqual(calls,["history","width","chrome","history","width","chrome"]);
});
test("AutoFit measures all stored rows including formatted values",()=>{
 const context={font:"",measureText:value=>({width:value.length*10})},host={readonly:false,_columns:[{key:"A"}],_cells:[["x"],["longest content"]],_cellStyles:{},ownerDocument:{createElement:()=>({getContext:()=>context}),defaultView:{getComputedStyle:()=>({getPropertyValue:()=>"system-ui"})}},_cellDisplayValue:row=>row.id==="1"?"x":"longest content",_setSheetColumnWidth:(key,width)=>({key,width})};
 assert.deepEqual(CuSpreadsheet.prototype.autoFitColumn.call(host,"A"),{key:"A",width:168});
});

test("rounded plus appears only at a genuine four-data-cell intersection",()=>{
 const make=(left,top,index)=>({dataset:{},cellIndex:index,matches:()=>true,getBoundingClientRect:()=>({left,top,right:left+100,bottom:top+28})});
 const a=make(0,0,0),b=make(100,0,1),c=make(0,28,0),d=make(100,28,1);
 const upper={cells:[a,b]},lower={cells:[c,d]};upper.nextElementSibling=lower;lower.previousElementSibling=upper;
 for(const el of upper.cells)el.parentElement=upper;for(const el of lower.cells)el.parentElement=lower;
 a.nextElementSibling=b;b.previousElementSibling=a;c.nextElementSibling=d;d.previousElementSibling=c;
 const hit=(el,x,y)=>CuSpreadsheet.prototype._isCellIntersection.call({},el,x,y);
 assert.equal(hit(a,99,27),true);assert.equal(hit(b,101,27),true);assert.equal(hit(c,99,29),true);assert.equal(hit(d,101,29),true);
 assert.equal(hit(a,50,14),false);assert.equal(hit(a,99,14),false);assert.equal(hit(a,50,27),false);
 assert.equal(hit(a,1,1),false);assert.equal(hit(d,199,55),false);assert.equal(hit(a,96,24),false);
 d.dataset.editing="true";assert.equal(hit(a,99,27),false);delete d.dataset.editing;
 lower.cells=[c];assert.equal(hit(a,99,27),false);
});
test("intersection cursor clears on leaving a corner or entering the editor",()=>{
 const cell={dataset:{}},host={_intersectionCell:null,_isCellIntersection:()=>true,_clearIntersectionCursor:CuSpreadsheet.prototype._clearIntersectionCursor};
 const move=CuSpreadsheet.prototype._updateIntersectionCursor;
 move.call(host,{target:{closest:()=>cell},pointerType:"mouse",buttons:0,clientX:10,clientY:10});assert.equal(cell.dataset.intersectionCursor,"true");
 move.call(host,{target:{closest:()=>cell},pointerType:"mouse",buttons:1,clientX:10,clientY:10});assert.equal(cell.dataset.intersectionCursor,undefined);
 move.call(host,{target:{closest:()=>cell},pointerType:"touch",buttons:0});assert.equal(host._intersectionCell,null);
});

test("range perimeter and fill handle preserve the selection anchor",()=>{
 for(const edge of ["top","bottom","left","right"])assert.ok(source.includes("data-range-"+edge+"=true"));
 assert.match(source,/sheet-fill-handle::before/);assert.match(source,/data-fill-preview=true/);assert.match(source,/border-style:dashed/);
 assert.match(source,/this\._rangeEnd=address;this\._applyRange\(\)/);
 assert.deepEqual(sheetRangeBounds("B5","A2"),{top:1,bottom:4,left:0,right:1});
 const bounds=sheetRangeBounds("B2","C3");
 assert.deepEqual(sheetFillExtent(bounds,{row:5,column:2}),{top:1,bottom:5,left:1,right:2});
 assert.deepEqual(sheetFillExtent(bounds,{row:0,column:1}),{top:0,bottom:2,left:1,right:2});
 assert.deepEqual(sheetFillExtent(bounds,{row:1,column:5}),{top:1,bottom:2,left:1,right:5});
 assert.deepEqual(sheetFillExtent(bounds,{row:2,column:0}),{top:1,bottom:2,left:0,right:2});
 assert.equal(sheetFillExtent(bounds,{row:2,column:1}),null);
});
test("fill formula relative references and plain data",()=>{
 assert.equal(shiftSheetFillFormula("=A1+B2",2,1),"=B3+C4");
 assert.equal(shiftSheetFillFormula("=SUM(A1:A3)",1,0),"=SUM(A2:A4)");
 assert.equal(shiftSheetFillFormula("=A1",-1,0),"=#REF!");
 assert.equal(shiftSheetFillFormula("123",5,0),"123");
 assert.equal(shiftSheetFillFormula("=1E2+A1",1,0),"=1E2+A2");
});
test("fill copies source pattern and formatting once per gesture",()=>{
 const calls=[],host={readonly:false,_filtersEnabled:false,_rows:Array(5),_cells:[["=B1","10"],["=B2","20"],["","30"],["","40"],["","50"]],_sheets:[{}],_sheetIndex:0,_formats:{A1:"currency"},_cellStyles:{A1:{bold:true}},_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render"),_rootCell:()=>null,dispatchEvent:()=>true};
 if(typeof CustomEvent!=="function")return;
 assert.equal(CuSpreadsheet.prototype._fillSelection.call(host,sheetRangeBounds("A1","A2"),sheetRangeBounds("A1","A5")),true);
 assert.deepEqual(host._cells.map(r=>r[0]),["=B1","=B2","=B3","=B4","=B5"]);assert.equal(host._formats.A3,"currency");assert.deepEqual(host._cellStyles.A5,{bold:true});assert.deepEqual(calls,["history","render"]);assert.equal(host._activeAddress,"A1");assert.equal(host._rangeEnd,"A5");
 host.readonly=true;assert.equal(CuSpreadsheet.prototype._fillSelection.call(host,sheetRangeBounds("A1","A2"),sheetRangeBounds("A1","A5")),false);
});

test("spreadsheet suppresses inherited row hover without overriding cell fills",()=>{
 assert.match(source,/\.sheet-scroll tbody tr:hover,\.sheet-scroll tbody tr\[data-selected=true\],\.sheet-scroll tbody tr\[data-context=true\]\{background:transparent\}/);
 assert.match(source,/style\?\.fill\)cell\.style\.backgroundColor=style\.fill/);
 assert.match(source,/data-selected=true\]:not\(\[data-editing=true\]\)::after/);
});
test("toolbar exposes real format painter, clear format, vertical alignment and borders",()=>{
 for(const action of ["format-painter","clear-format","font-down","font-up","strike","valign-top","valign-middle","valign-bottom","border-menu","gridlines"])assert.ok(source.includes('data-action=\\"'+action+'\\"'),action);
 assert.match(source,/this\._borderMenu\.show\(\)/);
});
test("format painter copies style and number format but never cell data",()=>{
 const cells=[["10","20"]],calls=[],host={readonly:false,_activeAddress:"A1",_cells:cells,_formats:{A1:"currency"},_cellStyles:{A1:{bold:true}},_selectedPoints:()=>[{address:"B1"}],_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render"),_syncSheetChrome:()=>{}};
 assert.equal(CuSpreadsheet.prototype._toggleFormatPainter.call(host),true);assert.equal(CuSpreadsheet.prototype._applyCopiedFormat.call(host),true);
 assert.deepEqual(host._cellStyles.B1,{bold:true});assert.equal(host._formats.B1,"currency");assert.deepEqual(host._cells,[["10","20"]]);assert.equal(host._formatPainter,null);
 assert.equal(CuSpreadsheet.prototype._clearFormats.call(host),true);assert.equal(host._formats.B1,undefined);assert.equal(host._cellStyles.B1,undefined);assert.deepEqual(calls,["history","render","history","render"]);
});
test("outer and inner borders target only the requested edges",()=>{
 const host={readonly:false,_rangeStart:"A1",_rangeEnd:"B2",_cellStyles:{},_selectedPoints:()=>[{row:0,column:0,address:"A1"},{row:0,column:1,address:"B1"},{row:1,column:0,address:"A2"},{row:1,column:1,address:"B2"}],_recordHistory:()=>{},_syncGrid:()=>{}};
 assert.equal(CuSpreadsheet.prototype._applyBorders.call(host,"outer"),true);assert.deepEqual(host._cellStyles.A1,{borderTop:true,borderLeft:true});assert.deepEqual(host._cellStyles.B2,{borderBottom:true,borderRight:true});
 assert.equal(CuSpreadsheet.prototype._applyBorders.call(host,"none"),true);assert.deepEqual(host._cellStyles.A1,{});assert.equal(CuSpreadsheet.prototype._applyBorders.call(host,"inner"),true);assert.deepEqual(host._cellStyles.A1,{borderBottom:true,borderRight:true});
 host.readonly=true;assert.equal(CuSpreadsheet.prototype._applyBorders.call(host,"all"),false);
});

test("column resize uses a transparent hit area and a subtle one-pixel guide",()=>{
 assert.match(source,/\.sheet-resizer\{[^}]*width:7px;cursor:col-resize[^}]*background:transparent/);
 assert.match(source,/\.sheet-resizer::after\{[^}]*width:1px[^}]*opacity:0/);
 assert.match(source,/\.sheet-resizer:hover::after,\.sheet-resizer:focus-visible::after\{opacity:1\}/);
 assert.doesNotMatch(source,/\.sheet-resizer:hover\{background:/);
 assert.match(source,/\.sheet-resizer\[data-resizing=true\]::after\{[^}]*background:var\(--cu-accent/);
 assert.match(source,/resize\.dataset\.resizing="true"/);
 assert.match(source,/delete resize\.dataset\.resizing/);
 assert.match(source,/event\.key==="Escape"&&drag/);
});

test("worksheet context menu is independent of inherited DataGrid menus",()=>{
 assert.doesNotMatch(source,/super\._actionsFor/);
 assert.match(source,/addEventListener\("contextmenu",event=>this\._openSpreadsheetMenu\(event\),true\)/);
 assert.match(source,/event\.stopImmediatePropagation\(\)/);
 assert.match(source,/if\(!this\._isInRange\(address\)\)/);
 const host={readonly:false,_cells:[["a","b"],["c","d"]],_columnFilters:new Map(),_filtersEnabled:true};
 const items=CuSpreadsheet.prototype._spreadsheetMenuItems;
 for(const [kind,expected] of [["cell",["cut","copy","paste","clear-cells"]],["row",["copy","insert-row","insert-row-below","delete-row"]],["column",["copy","insert-column","insert-column-right","delete-column","autofit-column"]]]){
   const actions=items.call(host,kind,{row:0,column:0});
   assert.deepEqual(actions.filter(item=>!item.separator).map(item=>item.value),expected);
   assert.ok(actions.filter(item=>!item.separator).every(item=>!item.disabled));
   assert.ok(actions.some(item=>item.separator));
 }
 host.readonly=true;for(const kind of ["cell","row","column"]){const actions=items.call(host,kind,{row:0,column:0});assert.deepEqual(actions.map(i=>i.value),["copy"]);assert.equal(actions[0].disabled,false);}
 host.readonly=false;host._cells=[["a"]];assert.equal(items.call(host,"row",{row:0,column:0}).find(i=>i.value==="delete-row").disabled,true);assert.equal(items.call(host,"column",{row:0,column:0}).find(i=>i.value==="delete-column").disabled,true);
});
test("structural insert below and right remap existing formats and preserve formulas",()=>{
 const host={readonly:false,_activeAddress:"A1",_cells:[["1","=A1"],["2","=A2"]],_formats:{A2:"currency"},_cellStyles:{B2:{bold:true}},_columnWidths:{B:120},_sheets:[{}],_sheetIndex:0,_recordHistory:()=>{},_syncGrid:()=>{},_shiftFormulaReferences:CuSpreadsheet.prototype._shiftFormulaReferences};
 assert.equal(CuSpreadsheet.prototype._insertDelete.call(host,"row",false,false,1),true);
 assert.deepEqual(host._cells,[["1","=A1"],["",""],["2","=A3"]]);assert.equal(host._formats.A3,"currency");assert.deepEqual(host._cellStyles.B3,{bold:true});
 assert.equal(CuSpreadsheet.prototype._insertDelete.call(host,"column",false,false,1),true);
 assert.deepEqual(host._cells[2],["2","","=A3"]);assert.deepEqual(host._cellStyles.C3,{bold:true});assert.equal(host._columnWidths.C,120);
});

test("worksheet bar places compact controls on the left and exposes active tab actions",()=>{
 assert.match(source,/sheet-bottom-actions.*data-sheet-action="add".*data-sheet-action="list".*role="tablist"/);
 assert.match(source,/\.sheet-bottom\{[^}]*min-height:32px/);
 assert.match(source,/\.sheet-scroll::-webkit-scrollbar,\.sheet-tabs::-webkit-scrollbar\{height:7px;width:7px\}/);
 assert.match(source,/menu.setAttribute\("name","chevron-down"\)/);
 assert.match(source,/this\._sheetMenu\.showAt/);
 assert.match(source,/if\(signature===this\._sheetTabSignature\)return/);
});
test("worksheet list and menu have only essential actions, including readonly navigation",()=>{
 const host={readonly:false,_sheets:[{name:"Sheet 1"},{name:"Budget"}],_sheetIndex:1};
 const proto=CuSpreadsheet.prototype;
 assert.deepEqual(proto._sheetListItems.call(host),[{value:"sheet:0",label:"Sheet 1",icon:"file",disabled:false},{value:"sheet:1",label:"Budget",icon:"check",disabled:false}]);
 assert.deepEqual(proto._sheetTabActions.call(host,1).map(x=>x.value),["rename","delete"]);
 host.readonly=true;assert.equal(proto._sheetTabActions.call(host,1).length,0);assert.equal(proto._sheetListItems.call(host).length,2);
 host.readonly=false;host._sheets=[{name:"Sheet 1"}];assert.equal(proto._sheetTabActions.call(host,0)[1].disabled,true);
});
test("adding a worksheet avoids reused default names; selecting same sheet preserves selection",()=>{
 const host={readonly:false,_sheets:[{name:"Sheet 1"},{name:"Sheet 3"}],_sheetIndex:0,_activeAddress:"C3",_recordHistory(){},_switchSheet(index){this._sheetIndex=index;},dispatchEvent(){return true;}};
 assert.equal(CuSpreadsheet.prototype.addSheet.call(host),true);assert.equal(host._sheets[2].name,"Sheet 2");
 assert.equal(CuSpreadsheet.prototype._switchSheet.call(host,2),false);assert.equal(host._activeAddress,"C3");assert.equal(CuSpreadsheet.prototype._switchSheet.call(host,99),false);
});

test("selection uses a single continuous outline and centered fill handle",()=>{
 assert.match(source,/\.sheet-range-frame\{position:absolute;box-sizing:border-box;border:1px solid/);
 assert.match(source,/data-range-frame=true\] td\[data-selected=true\]/);
 assert.match(source,/\.sheet-range-frame \.sheet-fill-handle\{right:-7px;bottom:-7px;width:14px;height:14px/);
 assert.match(source,/\.sheet-range-frame \.sheet-fill-handle::before\{right:3px;bottom:3px;width:8px;height:8px/);
 assert.match(source,/this\._rangeResizeObserver\.disconnect|this\._rangeResizeObserver\?\.disconnect/);
});
test("selection geometry remains aligned through zoom and scrolling",()=>{
 const viewport={left:100,top:50};
 const first={left:160,top:80},last={right:340,bottom:200};
 assert.deepEqual(sheetRangeFrameRect(first,last,viewport,1,1,20,30),{left:80,top:60,width:180,height:120});
 assert.deepEqual(sheetRangeFrameRect(first,last,viewport,1.5,1.5,20,30),{left:60,top:50,width:120,height:80});
 assert.deepEqual(sheetRangeFrameRect(first,last,viewport,1,1,20,30,1,2),{left:79,top:58,width:180,height:120});
 assert.equal(sheetRangeFrameRect(first,last,viewport,0,1,0,0),null);
 assert.equal(sheetRangeFrameRect(first,{right:100,bottom:100},viewport,1,1,0,0),null);
});

test("extended toolbar includes border color, line style, cell presets and hyperlinks",()=>{
 for(const action of ["border-style","cell-styles","insert-link"])assert.ok(source.includes('data-action=\\"'+action+'\\"'),action);
 assert.match(source,/data-style-color=\\"borderColor\\"/);
 for(const format of ["integer","scientific","text"])assert.ok(source.includes('value=\\"'+format+'\\"'));
 assert.match(source,/anchor.rel="noopener noreferrer"/);
 assert.match(source,/this\._linkDialog.showModal\(\)/);
});
test("border formatting validates styles and colors",()=>{
 assert.equal(sheetBorderSpec({borderColor:"#ff8800",borderStyle:"dashed",borderWidth:2}),"2px dashed #ff8800");
 assert.equal(sheetBorderSpec({borderStyle:"double",borderWidth:1}),"3px double var(--cu-text,#242424)");
 assert.equal(sheetBorderSpec({borderStyle:"invalid",borderColor:"red;display:none",borderWidth:50}),"3px solid var(--cu-text,#242424)");
});
test("cell styles update selected formatting in one history entry",()=>{
 const calls=[],host={readonly:false,_cellStyles:{A1:{italic:true}},_selectedPoints:()=>[{address:"A1"},{address:"B1"}],_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render")};
 assert.equal(CuSpreadsheet.prototype._applyCellPreset.call(host,"total"),true);
 assert.deepEqual(host._cellStyles.A1,{italic:true,bold:true,borderTop:true});assert.deepEqual(host._cellStyles.B1,{bold:true,borderTop:true});assert.deepEqual(calls,["history","render"]);
 assert.equal(CuSpreadsheet.prototype._applyCellPreset.call(host,"unknown"),false);host.readonly=true;assert.equal(CuSpreadsheet.prototype._applyCellPreset.call(host,"good"),false);
});
test("additional number formats display numeric values without changing data",()=>{
 const host={_formats:{A1:"scientific"},_cellStyles:{A1:{decimals:2}},getComputedCell:()=>12345};
 const display=CuSpreadsheet.prototype._cellDisplayValue;assert.equal(display.call(host,{id:"1"},{key:"A"}),"1.23e+4");
 host._formats.A1="text";assert.equal(display.call(host,{id:"1"},{key:"A"}),"12345");
});
test("hyperlink sanitizer rejects unsafe protocols and credentials",()=>{
 const URLMock=class{constructor(raw){const match=/^(https?):\/\/([^/]+)(.*)$/.exec(raw);if(!match)throw Error("invalid");this.protocol=match[1]+":";this.hostname=match[2];this.username=match[2].includes("@")?"user":"";this.password="";this.href=raw;}};
 assert.equal(safeSheetLink("javascript:alert(1)",URLMock),"");assert.equal(safeSheetLink("data:text/html,test",URLMock),"");
 assert.equal(safeSheetLink("https://user@example.com",URLMock),"");assert.equal(safeSheetLink(" https://example.com/a ",URLMock),"https://example.com/a");
});

test("date and time formats preserve raw cell data and validate calendar dates",()=>{
 assert.equal(formatSheetDate(1,"date"),"1900-01-01");
 assert.equal(formatSheetDate(60,"date"),"1900-02-29");
 assert.equal(formatSheetDate(61.5,"datetime"),"1900-03-01 12:00:00");
 assert.equal(formatSheetDate(0.25,"time"),"06:00:00");
 assert.equal(formatSheetDate("2024-02-29 13:45","datetime"),"2024-02-29 13:45:00");
 assert.equal(formatSheetDate("2025-02-29","date"),"2025-02-29");
 assert.equal(formatSheetDate("23:59:59","time"),"23:59:59");
 assert.equal(formatSheetDate("#VALUE!","date"),"#VALUE!");
 assert.equal(formatSheetDate("","date"),"");
});
test("PNG export bounds allocation and uses selected column widths",()=>{
 assert.deepEqual(sheetPngLayout(sheetRangeBounds("B2","C4"),{B:130,C:170}),{columns:[130,170],rows:3,width:301,height:85,rowHeight:28});
 assert.equal(sheetPngLayout(sheetRangeBounds("A1","Z100000")),null);
 assert.equal(sheetPngLayout(sheetRangeBounds("A1","Z20"),Object.fromEntries(Array.from({length:26},(_,i)=>[String.fromCharCode(65+i),800]))),null);
 assert.match(source,/canvas\.toBlob/);
 assert.match(source,/this\._cellDisplayValue\(\{id:String\(row\+1\)\},\{key\}\)/);
});
test("focus cell is opt-in, independent of hover, and allowed in readonly",()=>{
 const calls=[],host={readonly:true,_focusCell:false,_applyRange:()=>calls.push("range"),_syncSheetChrome:()=>calls.push("chrome")};
 assert.equal(CuSpreadsheet.prototype._action.call(host,"focus-cell"),true);
 assert.equal(CuSpreadsheet.prototype._action.call(host,"focus-cell"),false);
 assert.deepEqual(calls,["range","chrome","range","chrome"]);
 assert.match(source,/data-focus-cell=true.*data-focus-axis=true/);
});
test("new toolbar actions and formats have real handlers",()=>{
 for(const action of ["focus-cell","export-png"])assert.ok(source.includes('data-action=\\"'+action+'\\"'));
 for(const format of ["date","time","datetime"])assert.ok(source.includes('value=\\"'+format+'\\"'));
 assert.match(source,/if\(action==="export-png"\)return this\._exportSelectionPng\(\)/);
});

test("merged range expansion includes every intersecting span",()=>{
 const merges=[{top:1,bottom:2,left:1,right:2},{top:2,bottom:3,left:3,right:4}];
 assert.deepEqual(expandMergedSheetRange({top:0,bottom:2,left:2,right:3},merges),{top:0,bottom:3,left:1,right:4});
 assert.equal(sheetRangesOverlap(merges[0],merges[1]),false);
});
test("merge validation refuses data loss, overlaps and page crossings",()=>{
 const bounds=sheetRangeBounds("A1","B2");
 assert.equal(sheetMergeProblem(bounds,[],[["title",""],["",""]]),"");
 assert.match(sheetMergeProblem(bounds,[],[["title","other"]]),/data would be lost/);
 assert.match(sheetMergeProblem(bounds,[bounds],[["title",""]]),/Unmerge/);
 assert.match(sheetMergeProblem(sheetRangeBounds("A100","A101"),[],[]),/one page/);
 assert.match(sheetMergeProblem(sheetRangeBounds("A1","A1"),[],[]),/two or more/);
 assert.deepEqual(normalizeSheetMerges([bounds,bounds,{top:0,bottom:1,left:0,right:30}],[["title",""],["",""]]),[bounds]);
});
test("merge and center and unmerge preserve content and worksheet metadata",()=>{
 const calls=[],host={readonly:false,_cells:[["Title",""],["",""]],_sheets:[{},{}],_sheetIndex:0,_rangeStart:"A1",_rangeEnd:"B2",_rows:[{},{}],_columns:[{},{},{}],_cellStyles:{},_pageSize:()=>100,_mergeNotice:message=>{calls.push(message);return false;},_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render"),_rootCell:()=>null};
 const p=CuSpreadsheet.prototype;assert.equal(p._mergeSelection.call(host,true),true);
 assert.deepEqual(host._sheets[0].merges,[{top:0,bottom:1,left:0,right:1}]);assert.equal(host._sheets[1].merges,undefined);
 assert.deepEqual(host._cellStyles.A1,{align:"center",verticalAlign:"middle"});assert.deepEqual(host._cells,[["Title",""],["",""]]);
 assert.equal(p._unmergeSelection.call(host),true);assert.deepEqual(host._sheets[0].merges,[]);assert.deepEqual(host._cells,[["Title",""],["",""]]);assert.deepEqual(calls,["history","render","history","render"]);
 host._cells[1][1]="Do not lose";assert.equal(p._mergeSelection.call(host,false),false);assert.equal(host._cells[1][1],"Do not lose");
});
test("merged cells render real spans and hide covered coordinates",()=>{
 const cell=(key,id)=>({dataset:{columnKey:key,rowId:id},setAttribute(){}}),a=cell("A","1"),b=cell("B","1"),c=cell("A","2"),d=cell("B","2");
 const host={_sheets:[{merges:[{top:0,bottom:1,left:0,right:1}]}],_sheetIndex:0,_body:{querySelectorAll:()=>[a,b,c,d]}};
 CuSpreadsheet.prototype._renderMergedCells.call(host);assert.equal(a.rowSpan,2);assert.equal(a.colSpan,2);
 for(const el of [b,c,d]){assert.equal(el.hidden,true);assert.equal(el.tabIndex,-1);assert.equal(el.dataset.editable,"false");}
 assert.match(source,/data-action=\\"merge-menu\\"/);assert.match(source,/merges:normalizeSheetMerges/);
});

test("merge metadata survives snapshots and legacy workbook imports",()=>{
 const p=CuSpreadsheet.prototype,bounds={top:0,bottom:1,left:0,right:1};
 const host={_sheets:[{name:"Sheet 1",cells:[["Title",""],["",""]],merges:[bounds]}],_sheetIndex:0,_formats:{},_cellStyles:{},_columnWidths:{},_recordHistory(){},_syncGrid(){},_filtersEnabled:true,_columnFilters:new Map([["A",{}]])};
 const snapshot=p._snapshot.call(host);assert.deepEqual(snapshot.sheets[0].merges,[bounds]);assert.ok(snapshot.sheets[0].merges[0]!==bounds);
 p._loadWorkbook.call(host,{format:"cu-workbook",version:1,active:0,sheets:snapshot.sheets,view:{freezeTop:true}});assert.deepEqual(host._sheets[0].merges,[bounds]);assert.equal(host._filtersEnabled,false);assert.equal(host._freezeTop,false);assert.equal(host._columnFilters.size,0);
 p._loadWorkbook.call(host,{format:"cu-workbook",version:1,sheets:[{name:"Legacy",cells:[["A"]]}]});assert.deepEqual(host._sheets[0].merges,[]);
});
test("merged anchors preserve lowercase address compatibility",()=>{
 const host={_sheets:[{merges:[{top:0,bottom:0,left:0,right:1}]}],_sheetIndex:0};
 const cell=address=>({dataset:{columnKey:address[0],rowId:address.slice(1)}});
 const a=cell("A1"),c=cell("C1");host._scroll={querySelectorAll:()=>[a,c]};
 assert.equal(CuSpreadsheet.prototype._rootCell.call(host,"b1"),a);assert.equal(CuSpreadsheet.prototype._rootCell.call(host,"c1"),c);
});

test("vertical alignment toolbar uses directional Lucide icons",()=>{
 const toolbar=JSON.parse(/ribbon\.innerHTML = ("(?:\\.|[^"\\])*");/.exec(source)[1]);
 for(const [action,name] of [["top","arrow-up-to-line"],["middle","fold-vertical"],["bottom","arrow-down-to-line"]]){
  const button=toolbar.match(new RegExp('<cu-icon-button[^>]*data-action="valign-'+action+'"[^>]*>'))?.[0];
  assert.ok(button?.includes('name="'+name+'"'));assert.ok(ICON_NAMES.includes(name));
  assert.ok(button.includes(" toggle"));
 }
});
test("vertical alignment applies to range, avoids duplicate history, and respects readonly",()=>{
 const p=CuSpreadsheet.prototype,calls=[],host={readonly:false,_cellStyles:{A1:{verticalAlign:"top"},B1:{}},_selectedPoints:()=>[{address:"A1"},{address:"B1"}],_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render"),_syncFormulaBar:()=>calls.push("sync"),_applyStyle:p._applyStyle};
 assert.equal(p._applyVerticalAlignment.call(host,"bottom"),true);
 assert.equal(host._cellStyles.A1.verticalAlign,"bottom");assert.equal(host._cellStyles.B1.verticalAlign,"bottom");
 assert.equal(p._applyVerticalAlignment.call(host,"bottom"),false);
 assert.deepEqual(calls,["history","render","sync"]);
 assert.equal(p._applyVerticalAlignment.call(host,"invalid"),false);
 host.readonly=true;assert.equal(p._applyVerticalAlignment.call(host,"top"),false);
});

test("header selection covers complete worksheet rows, columns and all cells",()=>{
 assert.deepEqual(sheetHeaderRange("row",2,4,60,16),{start:"A3",end:"P5",active:"A3"});
 assert.deepEqual(sheetHeaderRange("column",4,1,60,16),{start:"E1",end:"B60",active:"E1"});
 assert.deepEqual(sheetHeaderRange("all",0,0,60,16),{start:"A1",end:"P60",active:"A1"});
 assert.equal(sheetHeaderRange("column",26,26,60,16),null);
});
test("header pointer selection extends ranges and supports shift click without changing data",()=>{
 const p=CuSpreadsheet.prototype,calls=[],host={_rows:Array(60),_columns:Array(17),_headerTarget:target=>target,_selectHeaders:p._selectHeaders,_applyRange:()=>calls.push("range"),_syncFormulaBar:()=>calls.push("formula")};
 const e=(kind,index,shiftKey=false)=>({button:0,buttons:1,pointerId:7,shiftKey,target:{kind,index},preventDefault(){}});
 assert.equal(p._startHeaderSelection.call(host,e("column",4)),true);
 assert.equal(host._rangeEnd,"E60");p._extendHeaderSelection.call(host,e("column",6));assert.equal(host._rangeEnd,"G60");assert.equal(host._activeAddress,"E1");
 assert.equal(p._startHeaderSelection.call(host,e("column",2,true)),true);assert.equal(host._rangeStart,"E1");assert.equal(host._rangeEnd,"C60");
 assert.equal(p._startHeaderSelection.call(host,e("row",2)),true);assert.equal(host._rangeEnd,"P3");
 assert.equal(p._startHeaderSelection.call(host,e("all",0)),true);assert.equal(host._rangeEnd,"P60");
 assert.equal(calls.length,10);
});
test("header hit detection excludes column resize and filter controls",()=>{
 const p=CuSpreadsheet.prototype;
 assert.equal(p._headerTarget.call({}, {closest:()=>({})}),null);
 assert.match(source,/this\._startHeaderSelection\(event\)/);
 assert.match(source,/this\._extendHeaderSelection\(event,target,final\)/);
 assert.match(source,/this\._handleHeaderKey\(event\)/);
});

test("whole header selection paints all cells uniformly without a first-cell outline",()=>{
 const p=CuSpreadsheet.prototype,cell=(key,id)=>({dataset:{columnKey:key,rowId:id},setAttribute(k,v){this[k]=v;}}),a=cell("A","1"),b=cell("B","1"),c=cell("A","2"),d=cell("B","2");
 const host={_sheets:[{}],_sheetIndex:0,_rangeStart:"A1",_rangeEnd:"A2",_activeAddress:"A1",_headerSelection:{kind:"column",anchor:0,end:0},_focusCell:true,_scroll:{dataset:{},querySelectorAll:()=>[a,b,c,d]},_head:{querySelectorAll:()=>[]},_body:{querySelectorAll:()=>[]},_isInRange:p._isInRange,_refreshRangeFrame(){},_syncFillHandle(){}};
 p._applyRange.call(host);
 assert.equal(a.dataset.active,"false");assert.equal(c.dataset.active,"false");assert.equal(a.dataset.selected,"true");assert.equal(c.dataset.selected,"true");assert.equal(b.dataset.selected,"false");assert.equal(host._activeAddress,"A1");assert.equal(host._scroll.dataset.headerSelection,"column");assert.equal(host._scroll.dataset.focusCell,"false");
 host._headerSelection={kind:"row",anchor:0,end:0};host._rangeEnd="B1";p._applyRange.call(host);assert.equal(a.dataset.active,"false");assert.equal(b.dataset.selected,"true");assert.equal(c.dataset.selected,"false");
 host._headerSelection={kind:"all",anchor:0,end:0};host._rangeEnd="B2";p._applyRange.call(host);assert.ok([a,b,c,d].every(el=>el.dataset.selected==="true"&&el.dataset.active==="false"));
 host._headerSelection=null;host._rangeEnd="A1";p._applyRange.call(host);assert.equal(a.dataset.active,"true");assert.equal(c.dataset.selected,"false");assert.equal(host._scroll.dataset.headerSelection,undefined);assert.equal(host._scroll.dataset.focusCell,"true");
 assert.match(source,/data-header-selection\] td\[data-selected=true\]:not\(\[data-editing=true\]\):focus-visible\{outline:none\}/);
});

test("single-cell selection uses one frame outline and preserves range and header modes",()=>{
 const p=CuSpreadsheet.prototype,cell=(key,id)=>({dataset:{columnKey:key,rowId:id},setAttribute(){}}),a=cell("A","1"),b=cell("B","1"),c=cell("A","2"),d=cell("B","2");
 const host={_sheets:[{}],_sheetIndex:0,_rangeStart:"A1",_rangeEnd:"A1",_activeAddress:"A1",_scroll:{dataset:{},querySelectorAll:()=>[a,b,c,d]},_head:{querySelectorAll:()=>[]},_body:{querySelectorAll:()=>[]},_isInRange:p._isInRange,_refreshRangeFrame(){},_syncFillHandle(){}};
 p._applyRange.call(host);assert.equal(host._scroll.dataset.singleSelection,"true");assert.equal(a.dataset.active,"true");
 host._rangeEnd="A2";p._applyRange.call(host);assert.equal(host._scroll.dataset.singleSelection,"false");assert.equal(a.dataset.active,"true");assert.equal(c.dataset.selected,"true");
 host._rangeEnd="A1";host._headerSelection={kind:"column"};p._applyRange.call(host);assert.equal(host._scroll.dataset.singleSelection,"false");assert.equal(a.dataset.active,"false");
 host._headerSelection=null;host._sheets[0].merges=[{top:0,bottom:0,left:0,right:1}];b.dataset.mergeCovered="true";host._rootCell=()=>a;p._applyRange.call(host);assert.equal(host._scroll.dataset.singleSelection,"true");
 const css=JSON.parse(/const spreadsheetCss = ("(?:\\.|[^"\\])*");/.exec(source)[1]);
 assert.match(css,/data-single-selection=true\] \.sheet-range-frame\{border-width:2px\}/);
 assert.match(css,/data-single-selection=true\]\[data-range-frame=true\] td\[data-active=true\]:not\(\[data-editing=true\]\)\{outline:none\}/);
 assert.match(css,/data-single-selection=true\] td\[data-active=true\]:not\(\[data-editing=true\]\):not\(\[data-fill-preview=true\]\)::after\{border-width:0\}/);
 assert.match(css,/data-single-selection=true\] \.sheet-range-frame \.sheet-fill-handle\{right:-9px;bottom:-9px\}/);
});

test("selected row and column headers share a subtle fill without accent edge lines",()=>{
 const css=JSON.parse(/const spreadsheetCss = ("(?:\\.|[^"\\])*");/.exec(source)[1]);
 assert.match(css,/\.sheet-scroll thead th\[data-range-header=true\],\.sheet-scroll tbody th\.row-index\[data-range-header=true\]\{background:var\(--cu-state-selected\);color:var\(--cu-accent,#0067c0\);box-shadow:none\}/);
 assert.doesNotMatch(css,/th(?:\.row-index)?\[data-range-header=true\]\{box-shadow:inset/);
 assert.match(css,/th\.row-index\[data-range-header=true\]\{background:Highlight;color:HighlightText\}/);
 assert.match(css,/data-single-selection=true\] \.sheet-range-frame\{border-width:2px\}/);
 assert.match(css,/\.sheet-scroll \.sheet-resizer\{cursor:col-resize\}/);
});

test("structural changes move or expand merge ranges without losing anchor content",()=>{
 const m={top:2,bottom:4,left:1,right:2};
 assert.deepEqual(shiftSheetMerges([m],"row",1),[{top:3,bottom:5,left:1,right:2}]);
 assert.deepEqual(shiftSheetMerges([m],"row",3),[{top:2,bottom:5,left:1,right:2}]);
 assert.deepEqual(shiftSheetMerges([m],"row",5),[m]);
 assert.deepEqual(shiftSheetMerges([m],"column",2),[{top:2,bottom:4,left:1,right:3}]);
 assert.equal(shiftSheetMerges([m],"row",2,true),null);
 assert.equal(shiftSheetMerges([{top:98,bottom:99,left:0,right:1}],"row",0),null);
 const host={readonly:false,_activeAddress:"A1",_cells:[["Title",""],["",""],["3","4"]],_formats:{},_cellStyles:{},_columnWidths:{},_sheets:[{merges:[{top:0,bottom:1,left:0,right:1}],richText:{A1:{text:"Title",runs:[{start:0,end:5,style:{bold:true}}]}}}],_sheetIndex:0,_recordHistory(){},_syncGrid(){},_shiftFormulaReferences:CuSpreadsheet.prototype._shiftFormulaReferences};
 assert.equal(CuSpreadsheet.prototype._insertDelete.call(host,"row",false,false,0),true);
 assert.equal(host._cells[1][0],"Title");assert.deepEqual(host._sheets[0].merges,[{top:1,bottom:2,left:0,right:1}]);assert.equal(host._sheets[0].richText.A2.text,"Title");
});
test("rich text applies independent character styles and validates input",()=>{
 const text="Red Blue";
 const red=applySheetRichStyle(text,[],0,3,{color:"#ff0000"});
 const both=applySheetRichStyle(text,red,4,8,{color:"#0000ff",bold:true});
 assert.deepEqual(both,[{start:0,end:3,style:{color:"#ff0000"}},{start:4,end:8,style:{bold:true,color:"#0000ff"}}]);
 assert.deepEqual(applySheetRichStyle(text,both,1,2,{italic:true}),[{start:0,end:1,style:{color:"#ff0000"}},{start:1,end:2,style:{italic:true,color:"#ff0000"}},{start:2,end:3,style:{color:"#ff0000"}},{start:4,end:8,style:{bold:true,color:"#0000ff"}}]);
 assert.deepEqual(applySheetRichStyle(text,both,0,3,null),[both[1]]);
 assert.deepEqual(normalizeSheetRichRuns("=A1",[{start:0,end:3,style:{bold:true}}]),[]);
 assert.deepEqual(normalizeSheetRichRuns("hi",[{start:0,end:2,style:{color:"url(x)",size:500}}]),[]);
});
test("merged editing uses explicit formula editor and anchor addressing",()=>{
 assert.match(source,/return this\._editMergedCell\(id,key,anchor\)/);
 assert.match(source,/const ok=this\.setCell\(address,value\)/);
 assert.match(source,/setCell\(address, value\) \{ address=sheetAnchorAddress/);
 assert.match(source,/richText:normalizeSheetRichMap/);
 assert.match(source,/cu-text-area label="Select the text to format"/);
});

test("formula bar is compact without cancel or apply buttons",()=>{
 const markup=source.match(/formula\.innerHTML = '([^']+)';/)[1];
 assert.doesNotMatch(markup,/cu-icon-button/);
 assert.match(markup,/aria-label="Cell address"/);
 assert.match(markup,/class="sheet-fx"/);
 assert.match(markup,/aria-label="Cell value or formula"/);
 assert.doesNotMatch(source,/data-formula-action|dataset\.formulaAction/);
});
test("formula bar retains keyboard commit and cancel, readonly and IME protection",()=>{
 const calls=[],host={readonly:false,_activeAddress:"B2",_formulaInput:{value:"=1+2"},getCell:()=>"",setCell:(address,value)=>{calls.push([address,value]);return true;},_moveActive:(r,c)=>calls.push([r,c]),_syncFormulaBar:()=>calls.push("cancel"),_rootCell:()=>({focus:()=>calls.push("focus")})};
 const key=(key,extra={})=>({key,preventDefault(){},...extra});
 const handle=CuSpreadsheet.prototype._handleFormulaBarKey;
 handle.call(host,key("Enter"));assert.deepEqual(calls,[["B2","=1+2"],[1,0]]);
 handle.call(host,key("Escape"));assert.deepEqual(calls.slice(2),["cancel","focus"]);
 host.readonly=true;handle.call(host,key("Enter"));assert.equal(calls.length,4);
 host.readonly=false;handle.call(host,key("Enter",{isComposing:true}));assert.equal(calls.length,4);
 host.getCell=()=>host._formulaInput.value;handle.call(host,key("Enter"));assert.deepEqual(calls.slice(4),[[1,0]]);
});

test("spreadsheet uses compact shared palettes for all three color controls",()=>{
 const toolbar=JSON.parse(/ribbon\.innerHTML = ("(?:\\.|[^"\\])*");/.exec(source)[1]);
 for(const key of ["color","fill","borderColor"])assert.match(toolbar,new RegExp('<cu-color-palette compact[^>]*data-style-color="'+key+'"'));
 assert.match(source,/input\.recentColors/);assert.match(source,/popover\.hide\(\)/);
});
test("default colors remove only the targeted formatting and avoid redundant history",()=>{
 const calls=[],host={readonly:false,_cellStyles:{A1:{color:"#ff0000",bold:true},B1:{fill:"#ffffff"}},_selectedPoints:()=>[{address:"A1"},{address:"B1"}],_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render")};
 const apply=CuSpreadsheet.prototype._applySheetColor;
 assert.equal(apply.call(host,"color",""),true);assert.deepEqual(host._cellStyles.A1,{bold:true});
 assert.equal(apply.call(host,"color",""),false);assert.equal(apply.call(host,"fill","#123456"),true);
 assert.equal(host._cellStyles.A1.fill,"#123456");assert.equal(host._cellStyles.B1.fill,"#123456");
 assert.equal(apply.call(host,"fill","url(x)"),false);host.readonly=true;assert.equal(apply.call(host,"fill",""),false);
 assert.deepEqual(calls,["history","render","history","render"]);
});

test("border popover uses ten visual patterns and shared color and style panels",()=>{
 const toolbar=JSON.parse(/ribbon\.innerHTML = ("(?:\\.|[^"\\])*");/.exec(source)[1]);
 assert.deepEqual([...toolbar.matchAll(/data-border-mode="([^"]+)"/g)].map(m=>m[1]),["all","inner","horizontal","vertical","outer","none","top","left","bottom","right"]);
 assert.match(toolbar,/data-border-view="color" hidden/);assert.match(toolbar,/data-border-view="style" hidden/);
 assert.match(toolbar,/data-border-style="double"/);assert.match(toolbar,/aria-label="Border patterns"/);
 assert.match(source,/this\._showBorderSection\(borderSection\)/);
});
test("horizontal and vertical inner border patterns are independent",()=>{
 const points=[{row:0,column:0,address:"A1"},{row:0,column:1,address:"B1"},{row:1,column:0,address:"A2"},{row:1,column:1,address:"B2"}],calls=[];
 const host={readonly:false,_rangeStart:"A1",_rangeEnd:"B2",_cellStyles:{},_selectedPoints:()=>points,_recordHistory:()=>calls.push("history"),_syncGrid:()=>calls.push("render")};
 const apply=CuSpreadsheet.prototype._applyBorders;
 assert.equal(apply.call(host,"horizontal"),true);assert.deepEqual(host._cellStyles.A1,{borderBottom:true});assert.deepEqual(host._cellStyles.A2,{borderTop:true});
 assert.equal(apply.call(host,"horizontal"),false);
 assert.equal(apply.call(host,"vertical"),true);assert.deepEqual(host._cellStyles.A1,{borderBottom:true,borderRight:true});
 assert.equal(apply.call(host,"none"),true);assert.deepEqual(host._cellStyles.A1,{});
 assert.equal(apply.call(host,"none"),false);assert.equal(calls.length,6);
});
test("identical adjacent borders draw once without hiding page-edge borders",()=>{
 const fn=CuSpreadsheet.prototype._sharedBorderAlreadyDrawn,style={borderTop:true,borderLeft:true};
 const host={_cellStyles:{A2:{borderRight:true},B1:{borderBottom:true},B100:{borderBottom:true}},_pageSize:()=>100};
 assert.equal(fn.call(host,"B2","Left",style),true);assert.equal(fn.call(host,"B2","Top",style),true);
 assert.equal(fn.call(host,"B2","Right",style),false);assert.equal(fn.call(host,"B101","Top",style),false);
 assert.equal(fn.call(host,"B2","Top",{...style,borderColor:"#ff0000"}),false);
 host._filtersEnabled=true;assert.equal(fn.call(host,"B2","Top",style),false);
});

test("single pointer selection focuses the cell immediately without waiting for pointerup",()=>{
 const p=CuSpreadsheet.prototype,calls=[],cell={dataset:{rowId:"3",columnKey:"E"}};
 const host={_headerSelection:{kind:"row"},_applyRange:()=>calls.push("range"),_syncFormulaBar:()=>calls.push("formula"),_focusSelectionCell:()=>calls.push("focus")};
 const event={button:0,pointerId:4,pointerType:"mouse",target:{closest:selector=>selector.startsWith("td[")?cell:null},preventDefault:()=>calls.push("prevent")};
 assert.equal(p._startCellSelection.call(host,event),true);
 assert.equal(host._activeAddress,"E3");assert.equal(host._rangeEnd,"E3");assert.equal(host._headerSelection,null);
 assert.deepEqual(calls,["prevent","range","formula","focus"]);
 cell.dataset.editing="true";assert.equal(p._startCellSelection.call(host,event),false);
 assert.equal(calls.length,4);
});
test("direct typing focuses the new inline editor and preserves the first character",()=>{
 const p=CuSpreadsheet.prototype,calls=[],editor={value:"old",focus:()=>calls.push("focus"),shadowRoot:{querySelector:()=>({setSelectionRange:(a,b)=>calls.push([a,b])})}};
 const cell={dataset:{rowId:"3",columnKey:"E"},matches:()=>true};
 const host={readonly:false,editCell:(id,key)=>{calls.push([id,key]);return true;},_rootCell:()=>({querySelector:()=>editor}),_beginTypedEdit:p._beginTypedEdit};
 const event={target:cell,key:"7",preventDefault:()=>calls.push("prevent"),stopPropagation:()=>calls.push("stop")};
 p._handleSheetKey.call(host,event);assert.equal(editor.value,"7");assert.deepEqual(calls,[["3","E"],"focus",[1,1],"prevent","stop"]);
 calls.length=0;p._handleSheetKey.call(host,{...event,key:"="});assert.equal(editor.value,"=");
 calls.length=0;p._handleSheetKey.call(host,{...event,key:"đ"});assert.equal(editor.value,"đ");
 calls.length=0;p._handleSheetKey.call(host,{...event,key:"v",ctrlKey:true});assert.deepEqual(calls,[]);
 calls.length=0;host.readonly=true;p._handleSheetKey.call(host,event);assert.deepEqual(calls,[]);
 host.readonly=false;host.editCell=()=>false;p._handleSheetKey.call(host,event);assert.deepEqual(calls,[]);
});
test("sheet key routing captures cell keys while leaving live editors untouched",()=>{
 const p=CuSpreadsheet.prototype,calls=[],cell={dataset:{rowId:"2",columnKey:"B"},matches:()=>true};
 const host={readonly:false,editCell:(...args)=>{calls.push(args);return true;}};
 const e={target:cell,key:"F2",preventDefault:()=>calls.push("prevent"),stopPropagation:()=>calls.push("stop")};
 p._handleSheetKey.call(host,e);assert.deepEqual(calls,[["2","B"],"prevent","stop"]);
 calls.length=0;cell.dataset.editing="true";p._handleSheetKey.call(host,e);assert.deepEqual(calls,[]);
 cell.dataset.editing="false";p._handleSheetKey.call(host,{...e,key:"Process"});assert.deepEqual(calls,[["2","B"]]);
 assert.match(source,/this\._scroll\.addEventListener\("keydown",event=>\{this\._clearIntersectionCursor\(\);if\(this\._handleHeaderKey\(event\)\)event\.stopPropagation\(\);else this\._handleSheetKey\(event\);\},true\)/);
});

test("range drag uses pointer coordinates and keeps its original anchor in both directions",()=>{
 const p=CuSpreadsheet.prototype,calls=[],cell=address=>({dataset:{columnKey:address[0],rowId:address.slice(1)},closest:()=>cell(address)});
 const host={_selectionPointer:7,_selectionAnchor:"E3",_selectionEnd:"E3",_rangeStart:"E3",_rangeEnd:"E3",_activeAddress:"E3",_scroll:{dataset:{selecting:"true"}},_selectionHit:event=>event.hit,_applyRange(){calls.push([this._rangeStart,this._rangeEnd]);},_resetRangeDrag:p._resetRangeDrag,_moveRangeSelection:p._moveRangeSelection,_focusSelectionCell:()=>calls.push("focus")};
 const e=(address,extra={})=>({pointerId:7,buttons:1,hit:address?cell(address):null,...extra});
 assert.equal(p._moveRangeSelection.call(host,e("G6")),true);
 assert.equal(p._moveRangeSelection.call(host,e("G6")),false);
 assert.equal(p._moveRangeSelection.call(host,e(null)),false);assert.equal(host._selectionPointer,7);
 assert.equal(p._moveRangeSelection.call(host,e("B2")),true);assert.equal(host._activeAddress,"E3");
 assert.equal(p._moveRangeSelection.call(host,e("A1",{pointerId:9})),false);
 assert.equal(p._finishRangeSelection.call(host,e("B1",{buttons:0}),true),true);
 assert.deepEqual(calls,[["E3","G6"],["E3","B2"],["E3","B1"],"focus"]);
 assert.equal(host._selectionPointer,null);assert.equal(host._scroll.dataset.selecting,undefined);
 assert.equal(host._rangeEnd,"B1");
});
test("pointer cancel and missing buttons end a drag without changing selection",()=>{
 const p=CuSpreadsheet.prototype,host={_selectionPointer:2,_rangeStart:"A1",_rangeEnd:"C3",_scroll:{dataset:{selecting:"true"}},_resetRangeDrag:p._resetRangeDrag,_moveRangeSelection:()=>{throw Error("must not extend on cancel")},_focusSelectionCell:()=>{throw Error("must not focus on cancel")}};
 assert.equal(p._finishRangeSelection.call(host,{pointerId:9},false),false);
 assert.equal(p._finishRangeSelection.call(host,{pointerId:2},false),true);assert.equal(host._selectionPointer,null);assert.equal(host._rangeEnd,"C3");
 host._selectionPointer=2;assert.equal(p._moveRangeSelection.call(host,{pointerId:2,buttons:0}),false);assert.equal(host._selectionPointer,null);
});
test("selection hit testing resolves actual cells and headers, even if hit is retargeted",()=>{
 const p=CuSpreadsheet.prototype,rect={left:10,right:100,top:20,bottom:200};
 const make=(kind,bounds)=>({closest:()=>null,matches:selector=>selector.includes(kind),getBoundingClientRect:()=>bounds});
 const cell=make("td[",{left:20,right:60,top:40,bottom:60});cell.closest=()=>cell;
 const header=make("thead th",{left:20,right:60,top:20,bottom:40});header.closest=()=>header;
 const generic={closest:()=>null};
 const scroll={getBoundingClientRect:()=>rect,contains:el=>[cell,header,generic].includes(el),querySelectorAll:selector=>selector.startsWith("thead")?[header]:[cell]};
 const host={_scroll:scroll,shadowRoot:{elementFromPoint:()=>generic}};
 assert.equal(p._selectionHit.call(host,{clientX:25,clientY:45,target:{},composedPath:()=>[cell,scroll]}),cell);
 assert.equal(p._selectionHit.call(host,{clientX:25,clientY:45,target:generic}),cell);
 assert.equal(p._selectionHit.call(host,{clientX:101,clientY:45,target:generic}),null);
 host._headerDrag={kind:"column"};assert.equal(p._selectionHit.call(host,{clientX:25,clientY:30,target:generic}),header);
 assert.equal(p._selectionHit.call(host,{clientX:25,clientY:45,target:generic}),null);
 host._headerDrag=null;assert.equal(p._selectionHit.call(host,{clientX:25,clientY:30,target:generic}),null);
 assert.match(source,/this\._selectionDocument\.addEventListener\("pointerup",this\._selectionUp,true\)/);
 assert.match(source,/this\._scroll\.addEventListener\("pointermove",this\._selectionMove\)/);
 assert.match(source,/data-selecting=true\] \.sheet-fill-handle\{visibility:hidden;pointer-events:none!important\}/);
});

test("header clicks select rows and columns without collapsing a completed drag",()=>{
 const p=CuSpreadsheet.prototype,calls=[],host={_headerTarget:target=>target,_selectHeaders(kind,anchor,end){this._headerSelection={kind,anchor,end};calls.push([kind,anchor,end]);return true;},_focusSelectionCell:()=>calls.push("focus")};
 const e=(kind,index,extra={})=>({button:0,detail:1,target:{kind,index},...extra});
 assert.equal(p._handleSelectionClick.call(host,e("column",2)),true);
 host._headerSelection={kind:"column",anchor:2,end:5};
 assert.equal(p._handleSelectionClick.call(host,e("column",5)),false);
 assert.equal(p._handleSelectionClick.call(host,e("row",3)),true);
 assert.equal(p._handleSelectionClick.call(host,e("row",6,{shiftKey:true})),true);
 assert.deepEqual(calls,[["column",2,2],"focus",["row",3,3],"focus",["row",3,6],"focus"]);
});

test("spreadsheet owns worksheet lifecycle without DataGrid or DataTable",()=>{
 assert.match(source,/export class CuSpreadsheet extends BrowserElement/);
 assert.doesNotMatch(source,/from "\.\/data-(?:grid|table)\.js"/);
 assert.doesNotMatch(source,/super\.(?:_render|editCell|_applyCellValue|_renderDataCell|connectedCallback|disconnectedCallback)/);
 assert.match(source,/this\._renderWorksheet\(\)/);
 assert.match(source,/this\._body\.replaceChildren\(fragment\)/);
});
