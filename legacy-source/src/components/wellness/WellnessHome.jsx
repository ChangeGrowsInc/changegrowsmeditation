import {useEffect,useMemo,useState} from "react";
import {Link} from "@tanstack/react-router";
import {ArrowRight,Lock,Play} from "lucide-react";
import {useAuth} from "@/lib/AuthContext";
import {GUIDED_PRACTICES,GUIDED_CATEGORIES} from "@/lib/wellness-guided-content";
import usePracticeConsistency from "@/hooks/use-practice-consistency";
import BohoChat from "@/components/boho/BohoChat";
import "./wellness-home.css";

const SCENES={
 sage:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/4518e896b72bb0a81c0f8b594dd8a8f4_sage-forest.jpg",
 peach:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/fd28c5dc8e37383faa769614817eaa29_peach-dunes.jpg",
 coast:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/d59bc221740275d273a69cdccd95467a_coastal-blue.jpg",
 glacier:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/ecc253b2533010d0b89c04bfc02bca73_glacier-blue.jpg"
};

function SessionTile({session}){
 return <Link to="/guided" search={{session:session.id}} className="wellness-session-tile" aria-label={session.title+", "+session.minutes+" minutes"+(session.member?", Member":"")}>
  <div className="wellness-session-image" style={{backgroundImage:`linear-gradient(180deg,transparent 40%,rgba(14,29,23,.25)),url("${SCENES[session.scene]}")`}}>
   {session.member?<Lock size={16}/>:<Play size={18} fill="currentColor"/>}
  </div>
  <div className="wellness-session-copy"><strong>{session.title}</strong><span>{session.minutes} min{session.member?" · Member":""}</span></div>
 </Link>;
}

export default function WellnessHome(){
 const {user}=useAuth();
 const [hour,setHour]=useState(12),[category,setCategory]=useState("All"),[showBoho,setShowBoho]=useState(false),[last,setLast]=useState("");
 const {streak,activeDays,loading}=usePracticeConsistency();
 useEffect(()=>{
  const update=()=>{setHour(new Date().getHours());try{setLast(window.localStorage.getItem("cg-guided-last:"+(user?.id||"guest"))||"");}catch{setLast("");}};
  update();window.addEventListener("focus",update);return()=>window.removeEventListener("focus",update);
 },[user?.id]);
 const first=String(user?.full_name||"").trim().split(/\s+/)[0];
 const selected=useMemo(()=>GUIDED_PRACTICES.filter(p=>category==="All"||p.category===category),[category]);
 const welcome=hour<12?"Good morning":hour<17?"Good afternoon":"Good evening";
 const next=GUIDED_PRACTICES.find(p=>p.id===last);
 return <main className="wellness-home">
  <section className="wellness-home-hero">
   <div className="wellness-home-hero-veil" aria-hidden="true"/>
   <div className="wellness-home-hero-inner">
    <span className="wellness-home-greeting">{welcome}{first?", "+first:""}</span>
    <h1>Make space for yourself.</h1>
    <Link className="wellness-home-primary" to="/guided" search={{session:"two-minute-reset"}}><Play size={18} fill="currentColor"/> Begin</Link>
    {!loading&&activeDays>0&&<div className="wellness-home-tiny-progress">{streak?streak+" day streak":activeDays+" days practiced"}</div>}
   </div>
  </section>
  <div className="wellness-home-body">
   <nav className="wellness-home-shortcuts" aria-label="Explore Wellness">
    <Link to="/guided">Meditation <ArrowRight size={17}/></Link>
    <Link to="/practice" search={{mode:"breathe"}}>Breathwork <ArrowRight size={17}/></Link>
    <Link to="/practice" search={{mode:"soundscapes"}}>Soundscapes <ArrowRight size={17}/></Link>
    <Link to="/guided" search={{session:"release-the-day"}}>Unwind <ArrowRight size={17}/></Link>
   </nav>
   {next&&<div className="wellness-home-resume"><span>Continue</span><Link to="/guided" search={{session:next.id}}>{next.title} <ArrowRight size={17}/></Link></div>}
   <section className="wellness-home-section">
    <div className="wellness-home-section-head"><h2>Guided sessions</h2><Link to="/practice">Meditation timer <ArrowRight size={15}/></Link></div>
    <div className="wellness-home-filters" aria-label="Filter guided sessions">{GUIDED_CATEGORIES.map(c=><button key={c} type="button" aria-pressed={c===category} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    <div className="wellness-home-session-grid">{selected.map(s=><SessionTile key={s.id} session={s}/>)}</div>
   </section>
   <footer className="wellness-home-footer">
    <Link to="/quotes">Quote Library <ArrowRight size={16}/></Link>
    <button type="button" aria-expanded={showBoho} onClick={()=>setShowBoho(value=>!value)}>Ask Boho <ArrowRight size={16}/></button>
   </footer>
   {showBoho&&<section className="wellness-home-boho" aria-label="Boho wellness companion"><BohoChat/></section>}
  </div>
 </main>;
}