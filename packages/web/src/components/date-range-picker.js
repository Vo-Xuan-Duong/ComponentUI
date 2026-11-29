import {BrowserElement,mount,notify,define,focusStyle} from "./_shared.js";
import "./date-picker.js";

function isISODate(value){
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value??""));
  if(!match)return false;
  const y=Number(match[1]),m=Number(match[2]),d=Number(match[3]);
  const date=new Date(0);date.setUTCFullYear(y,m-1,d);
  return y>0&&date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d;
}
export function splitDateRange(value){
  const parts=String(value??"").split("/");
  if(parts.length!==2)return {start:"",end:""};
  return {start:isISODate(parts[0])?parts[0]:"",end:isISODate(parts[1])?parts[1]:""};
}
export function dateRangeValidity(start,end,{required=false,min="",max=""}={}){
  const result=(flag,message,field)=>({flags:flag?{[flag]:true}:{},message,field});
  if(!start&&!end&&!required)return result("","","start");
  if(!start||!end)return result("valueMissing","Choose both start and end dates.",start?"end":"start");
  for(const [field,value] of [["start",start],["end",end]]){
    if(!isISODate(value))return result("badInput","Enter a valid date.",field);
    if(isISODate(min)&&value<min)return result("rangeUnderflow","Date must be on or after "+min+".",field);
    if(isISODate(max)&&value>max)return result("rangeOverflow","Date must be on or before "+max+".",field);
  }
  if(end<start)return result("customError","End date must be on or after start date.","end");
  return result("","","start");
}

const css=[
  ":host{display:block;min-width:0;color:var(--cu-text,#242424);font:13px var(--cu-font-body,system-ui);}",
  "fieldset{border:0;margin:0;padding:0;min-inline-size:0;display:grid;gap:7px;}",
  "legend{padding:0;margin:0;font-size:13px;font-weight:600;color:var(--cu-text,#242424);}",
  ".range{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;min-width:0;}",
  ".range label{display:grid;gap:6px;min-width:0;color:var(--cu-text-muted,#616161);font-size:12px;}",
  "cu-date-picker{min-width:0;}cu-date-picker::part(input){width:100%;}",
  ".hint,.error{font-size:12px;line-height:1.4;}.hint{color:var(--cu-text-muted,#616161);}.error{color:var(--cu-danger,#c42b1c);}",
  ".hint:empty,.error:empty{display:none!important;}",
  "@media(forced-colors:active){fieldset{border-color:CanvasText;}}",focusStyle
].join("");

export class CuDateRangePicker extends BrowserElement{
  static formAssociated=true;
  static get observedAttributes(){return ["label","hint","error","name","value","min","max","required","disabled","readonly","aria-label","start-label","end-label"];}
  constructor(){
    super();this._internals=this.attachInternals?.()??null;
    const root=mount(this,css,
      '<fieldset><legend part="label"></legend><div class="range">'+
      '<label><span class="start-label"></span><cu-date-picker part="start"></cu-date-picker></label>'+
      '<label><span class="end-label"></span><cu-date-picker part="end"></cu-date-picker></label></div>'+
      '<span class="hint" id="range-hint" part="hint"></span><span class="error" id="range-error" part="error" role="alert"></span></fieldset>');
    this._group=root.querySelector("fieldset");this._label=root.querySelector("legend");
    this._startLabel=root.querySelector(".start-label");this._endLabel=root.querySelector(".end-label");
    this._start=root.querySelector('[part="start"]');this._end=root.querySelector('[part="end"]');
    this._hint=root.querySelector(".hint");this._error=root.querySelector(".error");
    for(const picker of [this._start,this._end]){
      picker.addEventListener("cu-input",event=>{event.stopPropagation();this._syncForm();notify(this,"cu-input",{value:this.value,start:this.start,end:this.end});});
      picker.addEventListener("cu-change",event=>{event.stopPropagation();this._syncForm();notify(this,"cu-change",{value:this.value,start:this.start,end:this.end});});
    }
    this.addEventListener("focusout",()=>queueMicrotask(()=>{if(!this.matches(":focus-within")){this._validationRevealed=true;this._syncForm();}}));
    this.addEventListener("invalid",()=>{this._validationRevealed=true;this._syncForm();});
  }
  connectedCallback(){
    if(!this._initialized){this._defaultValue=this.getAttribute("value")??"";if(!this._valueAssigned)this.value=this._defaultValue;this._initialized=true;}
    this._sync();
  }
  attributeChangedCallback(name){
    if(!this._start)return;
    if(name==="value"&&this._initialized){this._defaultValue=this.getAttribute("value")??"";this.value=this._defaultValue;return;}
    this._sync();
  }
  get start(){return this._start.value;}
  set start(value){this._valueAssigned=true;this._start.value=String(value??"");this._syncForm();}
  get end(){return this._end.value;}
  set end(value){this._valueAssigned=true;this._end.value=String(value??"");this._syncForm();}
  get value(){return this.start||this.end?this.start+"/"+this.end:"";}
  set value(value){const range=splitDateRange(value);this._valueAssigned=true;this._start.value=range.start;this._end.value=range.end;this._syncForm();}
  get disabled(){return this.hasAttribute("disabled");}set disabled(value){this.toggleAttribute("disabled",Boolean(value));}
  get required(){return this.hasAttribute("required");}set required(value){this.toggleAttribute("required",Boolean(value));}
  get min(){return this.getAttribute("min")||"";}set min(value){if(value)this.setAttribute("min",value);else this.removeAttribute("min");}
  get max(){return this.getAttribute("max")||"";}set max(value){if(value)this.setAttribute("max",value);else this.removeAttribute("max");}
  formDisabledCallback(disabled){this._formDisabled=disabled;this._sync();}
  formResetCallback(){this._validationRevealed=false;this.value=this._defaultValue??"";}
  formStateRestoreCallback(value){this.value=String(value??"");}
  focus(options){(this._invalidPicker||this._start).focus(options);}
  checkValidity(){return this._internals?.checkValidity()??this._stateValid;}
  reportValidity(){this._validationRevealed=true;this._syncForm();return this._internals?.reportValidity()??this._stateValid;}
  _sync(){
    if(!this._start)return;
    this._label.textContent=this.getAttribute("label")||"Date range";
    this._group.setAttribute("aria-label",this.getAttribute("aria-label")||this._label.textContent);
    this._startLabel.textContent=this.getAttribute("start-label")||"Start date";
    this._endLabel.textContent=this.getAttribute("end-label")||"End date";
    this._hint.textContent=this.getAttribute("hint")||"";
    this._start.setAttribute("aria-label",this._startLabel.textContent);
    this._end.setAttribute("aria-label",this._endLabel.textContent);
    for(const picker of [this._start,this._end]){
      picker.min=this.min;picker.max=this.max;picker.disabled=this.disabled||Boolean(this._formDisabled);
      picker.toggleAttribute("readonly",this.hasAttribute("readonly"));
    }
    this._syncForm();
  }
  _syncForm(){
    if(!this._start)return;
    const barred=this.disabled||Boolean(this._formDisabled)||this.hasAttribute("readonly");
    const error=this.getAttribute("error")||"";
    let state=barred?{flags:{},message:"",field:"start"}:dateRangeValidity(this.start,this.end,{
      required:this.required,min:this.min,max:this.max
    });
    if(!barred&&error)state={flags:{customError:true},message:error,field:"start"};
    this._stateValid=Object.keys(state.flags).length===0;
    this._invalidPicker=state.field==="end"?this._end:this._start;
    const revealed=!this._stateValid&&Boolean(error||this._validationRevealed);
    const message=revealed?state.message:"";
    if(this._error.textContent!==message)this._error.textContent=message;
    for(const picker of [this._start,this._end]){
      const invalid=revealed&&picker===this._invalidPicker;
      if(invalid)picker.setAttribute("aria-invalid","true");else picker.removeAttribute("aria-invalid");
    }
    const ids=this._hint.textContent?"range-hint":"";
    if(ids)this._group.setAttribute("aria-describedby",ids);else this._group.removeAttribute("aria-describedby");
    this._internals?.setFormValue(this.disabled||this._formDisabled?null:this.value);
    if(this._stateValid)this._internals?.setValidity({});
    else this._internals?.setValidity(state.flags,state.message,this._invalidPicker);
  }
}
define("cu-date-range-picker",CuDateRangePicker);
