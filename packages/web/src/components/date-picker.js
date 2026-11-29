import {BrowserElement,mount,notify,define,focusStyle} from "./_shared.js";
import {syncFieldValidity,wireFieldValidation} from "./_field.js";
import {placeAnchoredOverlay,watchOverlayViewport,registerOverlay,unregisterOverlay,isTopOverlay,closeOverlayTopLayer} from "./_overlay.js";
import "./calendar.js";
import "./icon.js";

function isISODate(value){
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value??""));
  if(!match)return false;
  const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]);
  const date=new Date(0);date.setUTCFullYear(year,month-1,day);
  return year>0&&date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day;
}

const css=[
  ":host{display:block;position:relative;min-width:0;color:var(--cu-text,#242424);font:13px var(--cu-font-body,system-ui);}",
  ":host([hidden]){display:none!important;}:host([open]){z-index:var(--cu-overlay-z-index,80);}",
  ".field{display:grid;gap:7px;min-width:0;}.label{font-size:13px;font-weight:600;color:var(--cu-text,#242424);}",
  ".label:empty,.hint:empty,.error:empty{display:none!important;}",
  ".control{position:relative;min-width:0;}",
  "input{box-sizing:border-box;display:block;width:100%;height:var(--cu-control-height,40px);min-width:0;padding:0 44px 0 12px;border:1px solid var(--cu-control-border,var(--cu-border-strong,#898989));border-radius:var(--cu-radius-md,6px);background:var(--cu-surface,#fff);color:var(--cu-text,#242424);font:400 14px var(--cu-font-body,system-ui);}",
  "input::placeholder{color:var(--cu-text-muted,#616161);opacity:1;}input:hover:not(:disabled):not(:focus):not([readonly]){background:var(--cu-surface-alt,#fafafa);border-color:var(--cu-accent,#0067c0);}",
  "input:focus-visible{outline:2px solid var(--cu-focus,#0067c0);outline-offset:2px;border-color:var(--cu-accent,#0067c0);}input:disabled{opacity:.55;cursor:not-allowed;}input[readonly]{background:var(--cu-surface-alt,#fafafa);}",
  ".trigger{position:absolute;inset-block:1px;inset-inline-end:1px;width:38px;display:grid;place-items:center;border:0;border-radius:var(--cu-radius-sm,4px);background:transparent;color:var(--cu-text-muted,#616161);cursor:pointer;}",
  ".trigger:hover:not(:disabled),:host([open]) .trigger{background:var(--cu-state-hover);color:var(--cu-text,#242424);}.trigger:focus-visible{outline:2px solid var(--cu-focus,#0067c0);outline-offset:-3px;}",
  ".trigger:disabled{opacity:.5;cursor:not-allowed;}.panel{position:absolute;inset-block-start:calc(100% + 6px);inset-inline-start:0;z-index:var(--cu-overlay-z-index,100);box-sizing:border-box;width:min(320px,calc(100vw - 24px));max-height:360px;overflow:auto;overscroll-behavior:contain;padding:8px;border:1px solid var(--cu-border-strong,#d1d1d1);border-radius:var(--cu-radius-lg,8px);background:var(--cu-surface-elevated,#fff);color:var(--cu-text,#242424);}",
  ".panel[hidden]{display:none!important;}cu-calendar{max-width:none;}cu-calendar::part(frame){padding:4px;border:0;border-radius:var(--cu-radius-lg,8px);}",
  ".hint,.error{font-size:12px;}.hint{color:var(--cu-text-muted,#616161);}.error{color:var(--cu-danger,#c42b1c);}",
  "@media(forced-colors:active){.panel{border-color:CanvasText;}.trigger:focus-visible{outline-color:Highlight;}}",focusStyle
].join("");

export class CuDatePicker extends BrowserElement{
  static formAssociated=true;
  static get observedAttributes(){return ["label","hint","error","name","value","min","max","required","disabled","readonly","aria-label","aria-invalid"];}
  constructor(){
    super();this._internals=this.attachInternals?.()??null;
    const root=mount(this,css,
      '<div class="field"><label class="label" for="date-value"></label><div class="control">'+
      '<input id="date-value" part="input" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="YYYY-MM-DD">'+
      '<button class="trigger" type="button" aria-label="Choose date" aria-haspopup="dialog" aria-expanded="false" aria-controls="date-calendar"><cu-icon name="chevron-down" size="16" aria-hidden="true"></cu-icon></button></div>'+
      '<span class="hint" part="hint"></span><span class="error" part="error" role="alert"></span></div>'+
      '<div class="panel" id="date-calendar" role="dialog" aria-label="Choose date" hidden><cu-calendar label="Choose date"></cu-calendar></div>');
    this._input=root.querySelector("input");this._label=root.querySelector(".label");this._hint=root.querySelector(".hint");
    this._error=root.querySelector(".error");this._trigger=root.querySelector(".trigger");this._control=root.querySelector(".control");this._panel=root.querySelector(".panel");this._calendar=root.querySelector("cu-calendar");
    this._initialized=false;this._outsidePointer=event=>{if(!event.composedPath().includes(this))this._close(false);};
    this._input.addEventListener("input",()=>{this._syncCalendar();this._syncForm();notify(this,"cu-input",{value:this.value});});
    this._input.addEventListener("change",()=>{this._syncForm();notify(this,"cu-change",{value:this.value});});
    this._trigger.addEventListener("click",()=>this.open?this._close(true):this._open());
    this._calendar.addEventListener("cu-input",event=>{event.stopPropagation();this._setFromCalendar(event.detail.value);});
    this._calendar.addEventListener("cu-change",event=>event.stopPropagation());
    this.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&this.open&&isTopOverlay(this)){event.preventDefault();event.stopPropagation();this._close(true);}
      else if((event.key==="ArrowDown"&&(event.altKey||event.ctrlKey))&&!this.open){event.preventDefault();this._open();}
    });
    this.addEventListener("focusout",()=>queueMicrotask(()=>{if(this.open&&!this.matches(":focus-within"))this._close(false);}));
    wireFieldValidation(this,this._input,()=>this._syncForm());
  }
  connectedCallback(){
    if(!this._initialized){this._defaultValue=this.getAttribute("value")??"";if(!this._valueAssigned)this._input.value=isISODate(this._defaultValue)?this._defaultValue:"";this._initialized=true;}
    this._sync();this._stopViewport?.();this._stopViewport=watchOverlayViewport(this,()=>this._placePopup());
  }
  disconnectedCallback(){this.ownerDocument.removeEventListener("pointerdown",this._outsidePointer,true);this._stopViewport?.();this._stopViewport=null;this._close(false);unregisterOverlay(this);closeOverlayTopLayer(this._panel);}
  attributeChangedCallback(name){
    if(!this._input)return;
    if(name==="value"&&this._initialized){this._defaultValue=this.getAttribute("value")??"";this.value=this._defaultValue;return;}
    this._sync();
  }
  get value(){return this._input.value;}
  set value(value){this._valueAssigned=true;const next=String(value??"");this._input.value=!next||isISODate(next)?next:"";this._syncCalendar();this._syncForm();}
  get open(){return !this._panel.hidden;}
  get disabled(){return this.hasAttribute("disabled");}set disabled(value){this.toggleAttribute("disabled",Boolean(value));}
  get required(){return this.hasAttribute("required");}set required(value){this.toggleAttribute("required",Boolean(value));}
  get min(){return this.getAttribute("min")||"";}set min(value){if(value)this.setAttribute("min",value);else this.removeAttribute("min");}
  get max(){return this.getAttribute("max")||"";}set max(value){if(value)this.setAttribute("max",value);else this.removeAttribute("max");}
  focus(options){this._input.focus(options);}
  checkValidity(){return this._internals?.checkValidity()??this._valid;}
  reportValidity(){this._validationRevealed=true;this._syncForm();return this._internals?.reportValidity()??this._valid;}
  formDisabledCallback(disabled){this._formDisabled=disabled;this._sync();}
  formResetCallback(){this._validationRevealed=false;this._close(false);this.value=this._defaultValue??"";}
  formStateRestoreCallback(value){this.value=String(value??"");}
  _open(){
    if(this.disabled||this._formDisabled||this.hasAttribute("readonly"))return;
    this._syncCalendar();
    this._panel.hidden=false;this._trigger.setAttribute("aria-expanded","true");this.toggleAttribute("open",true);registerOverlay(this);
    this.ownerDocument.addEventListener("pointerdown",this._outsidePointer,true);this._placePopup();this._calendar.focus();
  }
  _close(restoreFocus){
    if(!this._panel||this._panel.hidden)return;
    this._panel.hidden=true;this._trigger.setAttribute("aria-expanded","false");this.toggleAttribute("open",false);
    this.ownerDocument.removeEventListener("pointerdown",this._outsidePointer,true);unregisterOverlay(this);closeOverlayTopLayer(this._panel);
    if(restoreFocus)this._trigger.focus({preventScroll:true});
  }
  _placePopup(){if(this.open)placeAnchoredOverlay(this._control,this._panel,{maxHeight:360,gap:6,topLayer:true});}
  _setFromCalendar(value){
    if(!isISODate(value))return;
    const changed=value!==this.value;this._input.value=value;this._syncForm();this._close(true);
    if(changed){notify(this,"cu-input",{value});notify(this,"cu-change",{value});}
  }
  _syncCalendar(){
    if(!this._calendar)return;
    if(this._calendar.value!==this.value)this._calendar.value=isISODate(this.value)?this.value:"";
    for(const [name,value] of [["min",this.min],["max",this.max]]){if(value)this._calendar.setAttribute(name,value);else this._calendar.removeAttribute(name);}
    this._calendar.disabled=this.disabled||Boolean(this._formDisabled);
  }
  _sync(){
    if(!this._input)return;
    this._label.textContent=this.getAttribute("label")||"";this._hint.textContent=this.getAttribute("hint")||"";
    this._input.required=this.required;this._input.disabled=this.disabled||Boolean(this._formDisabled);this._input.readOnly=this.hasAttribute("readonly");
    const accessibleName=this.getAttribute("aria-label");
    if(accessibleName)this._input.setAttribute("aria-label",accessibleName);else if(this._label.textContent)this._input.setAttribute("aria-label",this._label.textContent);else this._input.removeAttribute("aria-label");
    this._trigger.disabled=this.disabled||Boolean(this._formDisabled)||this.hasAttribute("readonly");
    this._syncCalendar();this._syncForm();
    if(this.hasAttribute("aria-invalid"))this._input.setAttribute("aria-invalid",this.getAttribute("aria-invalid"));
  }
  _syncForm(){
    if(!this._input)return;
    let rangeError="";
    if(this.value&&!isISODate(this.value))rangeError="Enter a valid date in YYYY-MM-DD format.";
    else if(this.value&&this.min&&isISODate(this.min)&&this.value<this.min)rangeError="Date must be on or after "+this.min+".";
    else if(this.value&&this.max&&isISODate(this.max)&&this.value>this.max)rangeError="Date must be on or before "+this.max+".";
    syncFieldValidity(this,this._input,{hint:this._hint,errorNode:this._error,additionalError:rangeError});
    this._valid=this._input.validity.valid;
    this._internals?.setFormValue(!this.disabled&&!this._formDisabled&&isISODate(this.value)?this.value:null);
  }
}
define("cu-date-picker",CuDatePicker);
