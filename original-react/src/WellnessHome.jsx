import React,{useMemo,useState} from "react";
import {Link} from "./Link.jsx";
import {Play,Lock,Wind,Headphones,BookOpen,Quote,Feather,ArrowUpRight,Sun,Bookmark,Clock3,LayoutGrid,AudioLines,Leaf} from "lucide-react";
import {GUIDED_PRACTICES,GUIDED_CATEGORIES} from "./practices.js";
import BohoChat from "./BohoChat.jsx";
import "./wellness-home.css";
const generatorTools=[
 {name:"Quote Generator",to:"/quote-generator",Icon:Quote,tone:"peach"},
 {name:"Affirmation Generator",to:"/affirmation-generator",Icon:Leaf,tone:"sage"},
 {name:"Gatha Generator",to:"/gatha-generator",Icon:BookOpen,tone:"lilac"}];
const practiceTools=[
 {name:"Meditate",to:"/guided",Icon:Play,scene:"forest"},
 {name:"Breathe",to:"/practice?mode=breathe",Icon:Wind,scene:"wave"},
 {name:"Soundscapes",to:"/practice?mode=soundscapes",Icon:AudioLines,scene:"moon"}];
const picture={sage:"/media/scenes/sage.jpg",peach:"/media/scenes/peach.jpg",coast:"/media/scenes/coast.jpg",glacier:"/media/scenes/glacier.jpg"};
function PracticeArtwork({scene="sage",className=""}){return <span className={"cg-artwork cg-artwork-"+scene+" "+className} aria-hidden="true"><span className="cg-artwork-sun"/><span className="cg-artwork-sweep cg-artwork-sweep-one"/><span className="cg-artwork-sweep cg-artwork-sweep-two"/><span className="cg-artwork-sweep cg-artwork-sweep-three"/></span>}
function SessionTile({session}){return <Link to="/guided" search={{session:session.id}} className="cg-v4-session" aria-label={session.title+", "+session.minutes+" minutes"+(session.member?", Member":"")}><PracticeArtwork scene={session.scene}/><div className="cg-v4-session-caption"><span><strong>{session.title}</strong><small>{session.minutes} min{session.member?" · Member":""}</small></span><span className="cg-v4-session-action">{session.member?<Lock size={16}/>:<Play size={16} fill="currentColor"/>}</span></div></Link>}
function SideLink({to,Icon,children,current=false}){return <Link to={to} className={"cg-v4-side-link"+(current?" active":"")}><Icon size={18} strokeWidth={1.75}/><span>{children}</span></Link>}
export default function WellnessHome(){
 const[category,setCategory]=useState("All"),[showBoho,setShowBoho]=useState(false);
 const selected=useMemo(()=>GUIDED_PRACTICES.filter(p=>category==="All"||p.category===category),[category]);
 return <main className="cg-v4-home"><div className="cg-v4-app-shell">
 <aside className="cg-v4-sidebar" aria-label="Studio navigation">
 <p className="cg-v4-sidebar-label">WELLNESS STUDIO</p>
 <nav><SideLink to="/wellness-studio" Icon={LayoutGrid} current>Studio</SideLink><SideLink to="/guided" Icon={Play}>Guided sessions</SideLink><SideLink to="/practice?mode=breathe" Icon={Wind}>Breathwork</SideLink><SideLink to="/practice?mode=soundscapes" Icon={Headphones}>Soundscapes</SideLink><SideLink to="/quotes" Icon={Quote}>Quote library</SideLink><SideLink to="/affirmations" Icon={Sun}>Affirmations</SideLink><SideLink to="/gathas" Icon={Feather}>Gathas</SideLink><SideLink to="/eight-pillars" Icon={Leaf}>Eight Pillars</SideLink></nav>
 <div className="cg-v4-side-bottom"><Link to="/account"><Bookmark size={17}/> My wellness</Link><Link to="/practice"><Clock3 size={17}/> Meditation timer</Link></div></aside>
 <div className="cg-v4-content">
 <section className="cg-v4-intro"><div><span className="cg-v4-kicker">YOUR SPACE</span><h1>Wellness Studio<span className="cg-v4-period">.</span></h1></div><p>Move at your own pace.</p></section>
 <section className="cg-v4-tool-row" aria-label="Create something">{generatorTools.map(({name,to,Icon,tone})=><Link to={to} key={name} className={"cg-v4-generator cg-v4-"+tone}><span className="cg-v4-tool-icon"><Icon size={25} strokeWidth={1.65}/></span><span className="cg-v4-generator-label">{name}</span><ArrowUpRight size={19} className="cg-v4-tool-arrow"/></Link>)}</section>
 <section className="cg-v4-practices" aria-label="Wellness practices">{practiceTools.map(({name,to,Icon,scene})=><Link to={to} key={name} className={"cg-v4-practice cg-v4-practice-"+scene}><PracticeArtwork scene={scene}/><span className="cg-v4-practice-icon"><Icon size={19} fill={name==="Meditate"?"currentColor":"none"}/></span><strong>{name}</strong><ArrowUpRight size={18} className="cg-v4-practice-arrow"/></Link>)}</section>
 <section className="cg-v4-low-row"><article className="cg-v4-today"><div><span className="cg-v4-kicker">TODAY'S PRACTICE</span><h2>A moment to arrive.</h2><span className="cg-v4-today-time">2 min · Guided meditation</span><Link to="/guided" search={{session:"two-minute-reset"}} className="cg-v4-start"><Play size={14} fill="currentColor"/> Begin practice</Link></div><PracticeArtwork scene="today"/></article><div className="cg-v4-side-note"><span className="cg-v4-kicker">YOUR PACE</span><h3>One small practice is enough.</h3><Link to="/practice">Set your own timer <ArrowUpRight size={15}/></Link></div></section>
 <section className="cg-v4-guided"><div className="cg-v4-section-heading"><div><span className="cg-v4-kicker">PRACTICE LIBRARY</span><h2>Guided sessions</h2></div><Link to="/guided">Explore sessions <ArrowUpRight size={17}/></Link></div><div className="cg-v4-filter-row" role="group" aria-label="Filter guided sessions">{GUIDED_CATEGORIES.map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="cg-v4-session-grid">{selected.map(session=><SessionTile key={session.id} session={session}/>)}</div></section>
 <section className="cg-v4-extras"><Link to="/quotes"><Quote size={19}/> Quotes <ArrowUpRight size={16}/></Link><Link to="/affirmations"><Sun size={19}/> Affirmations <ArrowUpRight size={16}/></Link><Link to="/gathas"><BookOpen size={19}/> Gathas <ArrowUpRight size={16}/></Link></section>
 <section className="cg-v4-boho"><button type="button" onClick={()=>setShowBoho(v=>!v)} aria-expanded={showBoho}>Ask Boho <ArrowUpRight size={16}/></button>{showBoho&&<div><BohoChat/></div>}</section>
 </div></div></main>
}
