import test from "node:test";
import assert from "node:assert/strict";
import {paletteThemeColors,recentPaletteColors,CuColorPalette} from "../packages/web/src/components/color-palette.js";

test("compact palette contains sixty valid theme swatches",()=>{
 const colors=paletteThemeColors();assert.equal(colors.length,60);assert.ok(colors.every(c=>/^#[0-9a-f]{6}$/.test(c)));assert.equal(colors[0],"#ffffff");assert.equal(colors[1],"#000000");
});
test("recent palette is deduplicated, newest first and bounded",()=>{
 assert.deepEqual(recentPaletteColors(["#ff0000","#0000ff"],"#f00"),["#ff0000","#0000ff"]);
 assert.deepEqual(recentPaletteColors(["#123456","invalid"],""),["#123456"]);
 assert.equal(recentPaletteColors(Array.from({length:20},(_,i)=>"#"+i.toString(16).padStart(6,"0")),"#abcdef").length,10);
 assert.ok(CuColorPalette.observedAttributes.includes("compact"));
});
