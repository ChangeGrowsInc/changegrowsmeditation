import {useAuth} from "@/lib/AuthContext";
import {base44} from "@/api/base44Client";
import {useEffect,useRef,useState} from "react";
import {Check,Palette} from "lucide-react";
import "./product-appearance.css";
const choices={
 wellness:[{id:"signature",label:"Signature",swatch:"#396247"},{id:"sage",label:"Eucalyptus",swatch:"#527C70"},{id:"desert",label:"Desert",swatch:"#A56C50"},{id:"lavender",label:"Lavender",swatch:"#776887"},{id:"mist",label:"Ocean",swatch:"#315D70"},{id:"cocoa",label:"Cocoa",swatch:"#654332"},{id:"dusk",label:"Midnight forest",swatch:"#304B3C"}],
 convert:[{id:"signature",label:"Signature orange",swatch:"#B54E23"},{id:"light",label:"Light",swatch:"#FFFFFF"},{id:"dark",label:"Dark",swatch:"#32241F"},{id:"amber",label:"Amber",swatch:"#E7A04A"},{id:"terracotta",label:"Terracotta",swatch:"#C67656"},{id:"ivory",label:"Warm ivory",swatch:"#F7E7D5"}],
};
export default function ProductAppearance({company}){
 const ref=useRef(null),[choice,setChoice]=useState("signature"),[saving,setSaving]=useState(false),[error,setError]=useState("");
 const {user,refresh}=useAuth();
 const items=choices[company]||[];
 const key="cg-product-appearance:"+company+(company==="wellness"&&user?.id?":"+user.id:"");
 useEffect(()=>{const sync=()=>{let stored;try{stored=localStorage.getItem(key)}catch{}const preferred=company==="wellness"&&user?.id?user.wellness_appearance||stored:stored;const next=items.some(t=>t.id===preferred)?preferred:"signature";setChoice(next);if(document.documentElement.dataset.cgProduct===company)document.documentElement.dataset.cgAppearance=next;};sync();window.addEventListener("cg-product-appearance-change",sync);return()=>window.removeEventListener("cg-product-appearance-change",sync)},[company,key,user?.wellness_appearance]);
 useEffect(()=>{if(company!=="wellness")return;const close=e=>{if(ref.current&&!ref.current.contains(e.target))ref.current.open=false;};const escape=e=>{if(e.key==="Escape"&&ref.current?.open){ref.current.open=false;ref.current.querySelector("summary")?.focus();}};document.addEventListener("pointerdown",close);document.addEventListener("keydown",escape);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape);};},[company]);
 const choose=async id=>{if(saving)return;setError("");setChoice(id);try{localStorage.setItem(key,id)}catch{}if(document.documentElement.dataset.cgProduct===company)document.documentElement.dataset.cgAppearance=id;
 if(company==="wellness"&&user?.id){setSaving(true);try{await base44.auth.updateMe({wellness_appearance:id});await refresh();}catch{setError("Could not sync to your account. Try again.");return;}finally{setSaving(false);}}
 window.dispatchEvent(new Event("cg-product-appearance-change"));if(company!=="wellness"&&ref.current)ref.current.open=false;};
 return <details ref={ref} className="cg-product-appearance"><summary aria-label={"Change "+company+" appearance"} title="Appearance"><Palette size={18}/><span>Appearance</span></summary><div className="cg-product-appearance-menu"><strong>Appearance</strong>{items.map(item=><button key={item.id} type="button" disabled={saving} aria-pressed={choice===item.id} onClick={()=>choose(item.id)}><span className="cg-product-appearance-swatch" style={{background:company==="wellness"?({signature:"linear-gradient(135deg,#396247 50%,#f4f1e8 50%)",sage:"linear-gradient(135deg,#263e36 50%,#b8e4c8 50%)",desert:"linear-gradient(135deg,#8b492d 50%,#ffd0a0 50%)",lavender:"linear-gradient(135deg,#654681 50%,#e4c4ff 50%)",mist:"linear-gradient(135deg,#285a88 50%,#a9d8ff 50%)",cocoa:"linear-gradient(135deg,#69442f 50%,#f3c49c 50%)",dusk:"linear-gradient(135deg,#25372b 50%,#b2e2b7 50%)"}[item.id]):item.swatch}}/>{item.label}{choice===item.id&&<Check size={15} className="cg-product-appearance-selected"/>}</button>)}{error&&<p role="alert" className="px-2 py-1 text-xs">{error}</p>}</div></details>;
}