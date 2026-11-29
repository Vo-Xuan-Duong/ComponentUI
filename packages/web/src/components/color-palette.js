import {BrowserElement,mount,define,notify} from "./_shared.js";
import {parseColor,formatColor} from "./color-picker.js";
import "./button.js";
import "./icon-button.js";
export function normalizePaletteColors(colors){
  const seen=new Set();return (Array.isArray(colors)?colors:[]).flatMap(c=>{
    const raw=typeof c==="string"?{value:c}:c,parsed=parseColor(raw?.value);
    if(!parsed)return [];
    const value=formatColor(parsed,"hex",parsed.a!==1);if(seen.has(value))return [];
    seen.add(value);return [{value,label:String(raw.label??value)}];
  });
}
const themeBase=["#ffffff","#000000","#e7e6e6","#44546a","#4472c4","#ed7d31","#a5a5a5","#ffc000","#5b9bd5","#70ad47"];
const standardColors=["#800000","#ff0000","#ffa500","#ffff00","#92d050","#00b050","#00b0f0","#0070c0","#002060","#7030a0"];
function mixColor(color,target,amount){const c=parseColor(color);return formatColor({r:Math.round(c.r+(target-c.r)*amount),g:Math.round(c.g+(target-c.g)*amount),b:Math.round(c.b+(target-c.b)*amount),a:1});}
export function paletteThemeColors(){return [...themeBase,...[.8,.6,.4,.25,.5].flatMap((amount,row)=>themeBase.map((color,col)=>col===0?mixColor(color,0,[.06,.15,.25,.4,.5][row]):col===1?mixColor(color,255,[.55,.4,.25,.15,.08][row]):mixColor(color,row<3?255:0,amount)))];}
export function recentPaletteColors(colors,value){const parsed=parseColor(value);return normalizePaletteColors([...(parsed?[formatColor(parsed)]:[]),...(Array.isArray(colors)?colors:[])]).map(c=>c.value).filter(c=>c.length===7).slice(0,10);}
const compactCss=`
:host([compact]) .legacy,:host(:not([compact])) .compact-panel{display:none!important}
.compact-panel{display:grid;gap:0;min-width:0;font-size:12px;line-height:1.4}
.compact-section{padding:9px 11px;border-top:1px solid var(--cu-border,#e5e5e5);display:grid;gap:6px}
.compact-section:first-child{border-top:0;padding-block:6px}
.section-label{color:var(--cu-text-muted,#616161);font-size:12px}
.compact-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
.compact-swatch{width:100%;aspect-ratio:1;min-width:0;box-sizing:border-box;padding:0;border:1px solid color-mix(in srgb,var(--cu-text,#242424) 16%,transparent);border-radius:4px;cursor:pointer;forced-color-adjust:none}
.compact-swatch:hover:not(:disabled),.compact-swatch:focus-visible{outline:1px solid var(--cu-focus,#0067c0);outline-offset:1px}
.compact-swatch[aria-pressed=true]{outline:2px solid var(--cu-accent,#0067c0);outline-offset:1px}
.compact-swatch:disabled{opacity:.55;cursor:default}
.default-choice::part(button){width:100%;justify-content:flex-start;gap:8px;min-height:28px}
.default-sample{display:inline-block;width:14px;height:14px;border:1px solid var(--cu-border-strong,#d1d1d1);border-radius:3px;background:var(--cu-palette-default-swatch,var(--cu-text,#242424))}
.custom-panel{display:grid;gap:8px}.custom-panel[hidden]{display:none!important}.custom-panel cu-color-picker{--cu-control-height:30px}
.custom-actions{display:flex;justify-content:flex-end;gap:5px}
`;
const css=":host{display:block;min-width:0;font:13px var(--cu-font-body,system-ui);color:var(--cu-text,#242424);}.panel{display:grid;gap:12px;}.swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;}.swatch::part(button){width:100%;justify-content:flex-start;white-space:normal;}.sample{width:22px;height:22px;flex:none;border:1px solid var(--cu-border-strong,#d1d1d1);border-radius:var(--cu-radius-md,6px);}.actions{display:flex;gap:8px;flex-wrap:wrap;}.status{font-size:12px;color:var(--cu-text-muted,#616161);}";
export class CuColorPalette extends BrowserElement{
  static get observedAttributes(){return ["disabled","value","compact","default-label"];}
  constructor(){
    super();this._colors=[];
    const root=mount(this,css+compactCss,'<section class="panel legacy" aria-label="Color palette"><div class="swatches"></div><cu-color-picker label="Custom color" alpha></cu-color-picker><div class="actions"><cu-button class="add" variant="outline">Add color</cu-button><cu-button class="remove" variant="outline">Remove selected</cu-button></div><span class="status" role="status"></span></section><section class="compact-panel" aria-label="Compact color palette"><div class="compact-section"><cu-button class="default-choice" variant="subtle" size="sm"><span class="default-sample" aria-hidden="true"></span><span class="default-label">Default</span></cu-button></div><div class="compact-section"><span class="section-label">Theme colors</span><div class="compact-grid theme" role="group" aria-label="Theme colors"></div></div><div class="compact-section"><span class="section-label">Standard colors</span><div class="compact-grid standard" role="group" aria-label="Standard colors"></div></div><div class="compact-section"><span class="section-label">Recent</span><div class="compact-grid recent" role="group" aria-label="Recent colors"></div><cu-icon-button class="custom-toggle" name="plus" size="sm" label="Custom color" aria-expanded="false"></cu-icon-button><div class="custom-panel" hidden><cu-color-picker compact label="Custom color"></cu-color-picker><div class="custom-actions"><cu-button class="custom-cancel" variant="subtle" size="sm">Cancel</cu-button><cu-button class="custom-apply" variant="accent" size="sm">Apply</cu-button></div></div></div></section>');
    this._compact=root.querySelector(".compact-panel");this._recentColors=[];
    this._custom=root.querySelector(".custom-panel");this._customPicker=this._custom.querySelector("cu-color-picker");this._customApply=root.querySelector(".custom-apply");this._customToggle=root.querySelector(".custom-toggle");
    this._defaultChoice=root.querySelector(".default-choice");
    this._defaultChoice.addEventListener("cu-press",e=>{e.stopPropagation();this._chooseCompact("");});
    this._customToggle.addEventListener("cu-press",e=>{e.stopPropagation();if(!this.disabled){this._setCustomOpen(this._custom.hidden);if(!this._custom.hidden){this._customPicker.value=this.value||"#000000";this._customApply.disabled=false;this._customPicker.focus();}}});
    root.querySelector(".custom-cancel").addEventListener("cu-press",e=>{e.stopPropagation();this._setCustomOpen(false);this._customToggle.focus();});
    this._customApply.addEventListener("cu-press",e=>{e.stopPropagation();if(this._customPicker.value&&this._customPicker.checkValidity())this._chooseCompact(this._customPicker.value);});
    for(const type of ["cu-input","cu-change"])this._customPicker.addEventListener(type,e=>{e.stopPropagation();this._customApply.disabled=this.disabled||!this._customPicker.value;});
    this._swatches=root.querySelector(".swatches");this._picker=root.querySelector("cu-color-picker");this._add=root.querySelector(".add");this._remove=root.querySelector(".remove");this._status=root.querySelector(".status");
    this._picker.addEventListener("cu-input",e=>{e.stopPropagation();this._syncButtons();});
    this._picker.addEventListener("cu-change",e=>{e.stopPropagation();if(e.detail.value)this._select(e.detail.value);});
    this._add.addEventListener("cu-press",e=>{e.stopPropagation();if(this.disabled)return;const [color]=normalizePaletteColors([this._picker.value]);if(!color||this._colors.some(c=>c.value===color.value))return;this._colors.push(color);this.value=color.value;notify(this,"cu-action",{action:"add",value:color.value,colors:this.colors});});
    this._remove.addEventListener("cu-press",e=>{e.stopPropagation();if(this.disabled||!this._colors.some(c=>c.value===this.value))return;const value=this.value;this._colors=this._colors.filter(c=>c.value!==value);this.value="";notify(this,"cu-action",{action:"remove",value,colors:this.colors});});
  }
  connectedCallback(){this._render();}attributeChangedCallback(){this._render();}
  get colors(){return this._colors.map(c=>({...c}));}set colors(v){this._colors=normalizePaletteColors(v);this._render();}
  get disabled(){return this.hasAttribute("disabled");}set disabled(v){this.toggleAttribute("disabled",Boolean(v));}
  get value(){return normalizePaletteColors([this.getAttribute("value")])[0]?.value??"";}set value(v){this.setAttribute("value",normalizePaletteColors([v])[0]?.value??"");}
  get compact(){return this.hasAttribute("compact");}set compact(v){this.toggleAttribute("compact",Boolean(v));}
  get recentColors(){return [...this._recentColors];}set recentColors(v){this._recentColors=recentPaletteColors(v,"");if(this.compact)this._renderCompact();}
  resetCustom(){this._setCustomOpen(false);}
  _setCustomOpen(open){if(!this._custom)return;this._custom.hidden=!open;this._customToggle.setAttribute("aria-expanded",String(open));}
  _chooseCompact(value){
    if(this.disabled)return;
    const normalized=value?normalizePaletteColors([value])[0]?.value:"";
    if(normalized===undefined)return;
    this._recentColors=recentPaletteColors(this._recentColors,normalized);this._setCustomOpen(false);this.value=normalized;
    notify(this,"cu-change",{value:normalized,default:normalized===""});
  }
  _renderCompact(){
    if(!this._compact)return;
    this._compact.querySelector(".default-label").textContent=this.getAttribute("default-label")||"Default";
    this._defaultChoice.disabled=this.disabled;this._defaultChoice.setAttribute("aria-pressed",String(!this.value));
    this._customToggle.disabled=this.disabled;this._customPicker.disabled=this.disabled;this._customApply.disabled=this.disabled||!this._customPicker.value;
    for(const [selector,colors] of [[".theme",paletteThemeColors()],[".standard",standardColors],[".recent",this._recentColors]]){
      const grid=this._compact.querySelector(selector),signature=colors.join(",");if(grid.dataset.colors!==signature){
        grid.dataset.colors=signature;grid.replaceChildren(...colors.map(value=>{const button=this.ownerDocument.createElement("button");button.type="button";button.className="compact-swatch";button.dataset.color=value;button.style.backgroundColor=value;button.title=value;button.setAttribute("aria-label",value);button.addEventListener("click",()=>this._chooseCompact(value));return button;}));
      }
      for(const button of grid.children){button.disabled=this.disabled;button.setAttribute("aria-pressed",String(button.dataset.color===this.value));}
    }
  }
  _select(v){if(this.disabled)return;const value=normalizePaletteColors([v])[0]?.value;if(value&&value!==this.value){this.value=value;notify(this,"cu-change",{value});}}
  _syncButtons(){if(!this._picker)return;const value=normalizePaletteColors([this._picker.value])[0]?.value;this._add.disabled=this.disabled||!value||this._colors.some(c=>c.value===value);this._remove.disabled=this.disabled||!this._colors.some(c=>c.value===this.value);}
  _render(){
    if(!this._swatches)return;if(this.compact){this._renderCompact();return;}const doc=this.ownerDocument;
    this._swatches.replaceChildren(...this._colors.map(c=>{const b=doc.createElement("cu-button");b.className="swatch";b.setAttribute("variant",c.value===this.value?"accent":"outline");b.setAttribute("aria-label",c.label+" "+c.value+(c.value===this.value?", selected":""));b.disabled=this.disabled;const sample=doc.createElement("span");sample.className="sample";sample.style.backgroundColor=c.value;b.append(sample,doc.createTextNode(c.label));b.addEventListener("cu-press",e=>{e.stopPropagation();this._select(c.value);});return b;}));
    this._picker.disabled=this.disabled;
    if(normalizePaletteColors([this._picker.value])[0]?.value!==this.value)this._picker.value=this.value;
    this._status.textContent=this._colors.length+" colors"+(this.value?" · "+this.value:"");this._syncButtons();
  }
}
define("cu-color-palette",CuColorPalette);
