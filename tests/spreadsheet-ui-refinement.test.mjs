import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const source=await readFile(new URL("../packages/web/src/components/spreadsheet.js",import.meta.url),"utf8");
test("Spreadsheet chrome composes shared controls and accessible ribbon panels",()=>{
 for(const name of ["file","home","insert","formulas","data","view"]){assert.ok(source.includes('data-ribbon-panel=\\"'+name+'\\"')); }
 for(const tag of ["cu-icon-button","cu-select","cu-text-field","cu-color-picker","cu-context-menu","cu-dialog","cu-confirm-dialog"])assert.ok(source.includes(tag));
 assert.doesNotMatch(source,/defaultView\.(prompt|confirm)\(/);
 assert.match(source,/this\._pagePrev\.disabled=this\._prev\.disabled/);
 assert.match(source,/this\._pageNext\.disabled=this\._next\.disabled/);
 assert.match(source,/clipboard\.readText\(\)/);
});
test("formatting and history respect readonly",()=>{
 assert.match(source,/_applyFormat\(format\) \{ if\(this\.readonly\)return/);
 assert.match(source,/undo\(\) \{ if \(this\.readonly\|\|/);
 assert.match(source,/redo\(\) \{ if \(this\.readonly\|\|/);
});
