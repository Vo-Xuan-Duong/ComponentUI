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
