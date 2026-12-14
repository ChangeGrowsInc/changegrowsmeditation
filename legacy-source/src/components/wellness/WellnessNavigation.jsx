import {useEffect,useRef} from "react";
import {Link,useLocation} from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import ProductAppearance from "@/components/brand/ProductAppearance";
import {ChevronDown} from "lucide-react";

const tabs=[
 {label:"Home",to:"/wellness-studio"},
 {label:"Meditate",to:"/guided"},
 {label:"Breathe",to:"/practice",search:{mode:"breathe"}},
 {label:"Listen",to:"/practice",search:{mode:"soundscapes"}},
 {label:"Quote Library",to:"/quotes"}
];
const more=[
 {label:"Affirmations",to:"/affirmations"},
 {label:"Gathas",to:"/gathas"},
 {label:"Read",to:"/articles"},
 {label:"Saved",to:"/saved"},
 {label:"8 Pillars",to:"/eight-pillars"}
];
export default function WellnessNavigation(){
 const {pathname,search}=useLocation();
 const moreRef=useRef(null);
 useEffect(()=>{
  const closeOutside=e=>{const menu=moreRef.current;if(menu?.open&&!menu.contains(e.target))menu.open=false;};
  const closeEscape=e=>{if(e.key==="Escape"&&moreRef.current?.open){moreRef.current.open=false;moreRef.current.querySelector("summary")?.focus();}};
  document.addEventListener("pointerdown",closeOutside);
  document.addEventListener("keydown",closeEscape);
  return ()=>{document.removeEventListener("pointerdown",closeOutside);document.removeEventListener("keydown",closeEscape);};
 },[]);
 const active=pathname.startsWith("/articles/")?"/articles":pathname.startsWith("/q/")?"/quotes":pathname;
 const currentMode=search?.mode;
 return <header className="cg-wellness-navigation relative z-40 bg-[#FAF9F5] text-[#22352C]">
  <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12">
   <Link to="/wellness-studio" className="flex min-w-0 items-center gap-3"><span className="cg-wellness-wordmark" aria-label="ChangeGrows Wellness"><span aria-hidden="true" className="cg-wellness-wordmark-main">{"ChangeGrows".split("").map((letter,i)=><span key={i} style={{color:"var(--wl-"+(i%7)+")"}}>{letter}</span>)}</span><span aria-hidden="true" className="cg-wellness-wordmark-sub">{"Wellness".split("").map((letter,i)=><span key={i} style={{color:"var(--wl-"+(i%7)+")"}}>{letter}</span>)}</span></span></Link>
   <div className="flex shrink-0 items-center gap-2"><ProductAppearance company="wellness"/><SiteHeader compact/></div>
  </div>
  <nav className="mx-auto flex max-w-[1440px] items-center gap-6 flex-wrap overflow-visible border-t border-[#e9ebe5] px-5 py-3 sm:gap-8 sm:px-8 lg:px-12" aria-label="Wellness navigation" style={{scrollbarWidth:"none"}}>
   {tabs.map(item=>{
    const selected=item.to===active&&(active!=="/practice"||currentMode===item.search?.mode||(!currentMode&&item.label==="Meditate"));
    return <Link key={item.label} to={item.to} search={item.search} aria-current={selected?"page":undefined} className={`shrink-0 whitespace-nowrap text-[13px] transition-colors ${selected?"font-bold text-[#1e3b2b]":"font-medium text-[#6b776b] hover:text-[#22352C]"}`}>{item.label}</Link>;
   })}
   <details ref={moreRef} className="group relative shrink-0"><summary className="flex cursor-pointer list-none items-center gap-1 text-[13px] font-medium text-[#6b776b]">More <ChevronDown size={14}/></summary>
    <div className="absolute left-0 top-full mt-3 z-50 min-w-44 max-sm:left-auto max-sm:right-0 rounded-md border border-[#d9dfd6] bg-[#FAF9F5] py-2 shadow-xl">{more.map(item=><Link key={item.to} to={item.to} onClick={e=>{e.currentTarget.closest("details").open=false;}} className="block px-4 py-2 text-[13px] text-[#22352C] hover:bg-[#e8eee6]">{item.label}</Link>)}</div>
   </details>
  </nav>
 </header>;
}