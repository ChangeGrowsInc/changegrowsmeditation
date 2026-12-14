import {useEffect,useMemo,useRef,useState} from "react";
import {createFileRoute,Link} from "@tanstack/react-router";
import {ArrowLeft,ArrowRight,Lock,Pause,Play,RotateCcw,Volume2,VolumeX,Wind} from "lucide-react";
import {useAuth} from "@/lib/AuthContext";
import {fetchMembership} from "@/lib/membership";
import {isOwnerAdmin,readAdminFreePreview} from "@/lib/owner-testing";
import {GUIDED_PRACTICES,getGuidedPractice,canOpenGuidedPractice,guidedCueIndex} from "@/lib/wellness-guided-content";
import {getGuidedSessionCues} from "@/lib/wellness-guided-fns";
import usePracticeConsistency from "@/hooks/use-practice-consistency";
import {SOUNDSCAPE_OPTIONS,playSoundscape,playSingingBowl,setSoundscapeDucked,stopSoundscape,unlockSoundscapeAudio} from "@/lib/soundscapes";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";
import "./guided.css";

export const Route=createFileRoute("/_site/guided")({
 ssr:false,
 validateSearch:search=>({session:typeof search.session==="string"&&search.session.length<60?search.session:undefined}),
 head:()=>({meta:[{title:"Guided meditation · ChangeGrows Wellness"},{name:"description",content:"Original guided meditations for quiet moments, focus and rest."}]}),
 component:GuidedPage
});
const BACKGROUNDS={
 sage:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/4518e896b72bb0a81c0f8b594dd8a8f4_sage-forest.jpg",
 peach:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/fd28c5dc8e37383faa769614817eaa29_peach-dunes.jpg",
 coast:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/d59bc221740275d273a69cdccd95467a_coastal-blue.jpg",
 glacier:"https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/ecc253b2533010d0b89c04bfc02bca73_glacier-blue.jpg"
};
const SOUNDS=[{id:"none",label:"Silence"},...SOUNDSCAPE_OPTIONS];
function durationTime(value){const m=Math.floor(value/60).toString().padStart(2,"0"),s=Math.max(0,value%60).toString().padStart(2,"0");return m+":"+s;}
function GuidedPage(){
 const {session:sessionId}=Route.useSearch();
 const session=useMemo(()=>getGuidedPractice(sessionId),[sessionId]);
 const duration=session.minutes*60;
 const {user,isLoadingAuth}=useAuth();
 const {recordPractice}=usePracticeConsistency();
 const [isMember,setIsMember]=useState(false),[membershipLoaded,setMembershipLoaded]=useState(false);
 const [elapsed,setElapsed]=useState(0),[playing,setPlaying]=useState(false),[completed,setCompleted]=useState(false);
 const [cues,setCues]=useState([]),[cuesLoading,setCuesLoading]=useState(true),[cuesError,setCuesError]=useState("");
 const [sound,setSound]=useState("none"),[narration,setNarration]=useState(true),[bell,setBell]=useState(false),[audioError,setAudioError]=useState("");
 const deadlineRef=useRef(0),recordedRef=useRef(false),spokenCueRef=useRef(-1),ownsSoundRef=useRef(false),voiceAudioRef=useRef(null);
 const permitted=canOpenGuidedPractice(session,isMember);
 const cueIndex=guidedCueIndex(cues,elapsed);
 const stopNarration=()=>{
  const player=voiceAudioRef.current;
  if(player){player.pause();try{player.currentTime=0;}catch{/* audio can be loading */}}
  setSoundscapeDucked(false);
 };
 const playNarrationCue=index=>{
  const clip=cues[index];
  if(!narration||!clip?.audio_url)return;
  const player=voiceAudioRef.current||new Audio();
  voiceAudioRef.current=player;
  player.pause();
  player.src=clip.audio_url;
  player.preload="auto";
  player.volume=.85;
  player.onplaying=()=>setSoundscapeDucked(true);
  player.onended=()=>setSoundscapeDucked(false);
  player.onerror=()=>{setSoundscapeDucked(false);setAudioError("Narration is unavailable. Continue with the guide on screen.");};
  player.play().catch(()=>{setSoundscapeDucked(false);setAudioError("Tap play again to enable narration.");});
 };
 useEffect(()=>{
  if(!membershipLoaded||!permitted){setCues([]);setCuesLoading(false);return;}
  let active=true;
  setCues([]);setCuesLoading(true);setCuesError("");
  getGuidedSessionCues({data:{sessionId:session.id}}).then(result=>{
   if(active&&result?.sessionId===session.id)setCues(result.cues||[]);
  }).catch(()=>{if(active)setCuesError("This guided practice could not be loaded right now.");})
    .finally(()=>{if(active)setCuesLoading(false);});
  return()=>{active=false;};
 },[session.id,membershipLoaded,permitted]);

 useEffect(()=>{
  if(isLoadingAuth)return;
  let live=true;
  setMembershipLoaded(false);
  if(!user){setIsMember(false);setMembershipLoaded(true);return;}
  const owner=isOwnerAdmin(user)&&!readAdminFreePreview();
  if(owner){setIsMember(true);setMembershipLoaded(true);return;}
  fetchMembership(user).then(result=>{if(live)setIsMember(!!result?.isMember&&!readAdminFreePreview());})
   .catch(()=>{if(live)setIsMember(false);}).finally(()=>{if(live)setMembershipLoaded(true);});
  return()=>{live=false;};
 },[user,isLoadingAuth]);
 useEffect(()=>{
  setPlaying(false);setElapsed(0);setCompleted(false);setAudioError("");
  recordedRef.current=false;spokenCueRef.current=-1;
  stopNarration();
  if(ownsSoundRef.current){stopSoundscape(1.5);ownsSoundRef.current=false;}
 },[session.id]);
 useEffect(()=>()=>{const p=voiceAudioRef.current;if(p){p.pause();p.src="";}setSoundscapeDucked(false);if(ownsSoundRef.current)stopSoundscape(1);},[]);
 useEffect(()=>{
  if(!playing)return undefined;
  const tick=()=>{
   const remaining=Math.max(0,Math.ceil((deadlineRef.current-Date.now())/1000));
   const next=duration-remaining;
   setElapsed(Math.min(duration,Math.max(0,next)));
   if(remaining<=0){setPlaying(false);setCompleted(true);}
  };
  tick();
  const timer=window.setInterval(tick,350);
  window.addEventListener("focus",tick);
  window.addEventListener("visibilitychange",tick);
  return()=>{window.clearInterval(timer);window.removeEventListener("focus",tick);window.removeEventListener("visibilitychange",tick);};
 },[playing,duration]);
 useEffect(()=>{
  if(!playing||!narration||!cues.length)return;
  if(spokenCueRef.current===cueIndex)return;
  spokenCueRef.current=cueIndex;
  playNarrationCue(cueIndex);
 },[playing,narration,cueIndex,cues]);
 useEffect(()=>{
  if(!completed||recordedRef.current)return;
  recordedRef.current=true;
  stopNarration();
  if(ownsSoundRef.current){stopSoundscape(4);ownsSoundRef.current=false;}
  if(bell)playSingingBowl("bronze");
  recordPractice("meditation",session.minutes);
  try{window.localStorage.setItem("cg-guided-last:"+(user?.id||"guest"),session.id);}catch{ /* browsing still works */ }
 },[completed,bell,recordPractice,session.id,session.minutes,user?.id]);
 const stopAudio=()=>{
  stopNarration();
  if(ownsSoundRef.current){stopSoundscape(1.8);ownsSoundRef.current=false;}
 };
 const toggle=()=>{
  if(!membershipLoaded||!permitted||cuesLoading||!cues.length)return;
  if(playing){setPlaying(false);setElapsed(Math.min(duration,Math.max(0,duration-Math.ceil((deadlineRef.current-Date.now())/1000))));stopAudio();return;}
  if(completed){setElapsed(0);setCompleted(false);recordedRef.current=false;}
  const from=completed?0:elapsed;
  deadlineRef.current=Date.now()+(duration-from)*1000;
  const index=guidedCueIndex(cues,from);
  spokenCueRef.current=index;
  unlockSoundscapeAudio();
  playNarrationCue(index);
  if(bell&&from===0)playSingingBowl("bronze");
  if(sound!=="none"){
   ownsSoundRef.current=true;
   playSoundscape(sound,.33).then(ok=>{if(!ok){ownsSoundRef.current=false;setAudioError("This sound is unavailable right now. The session can continue in silence.");}});
  }
  setPlaying(true);setAudioError("");
 };
 const reset=()=>{setPlaying(false);setElapsed(0);setCompleted(false);recordedRef.current=false;spokenCueRef.current=-1;stopAudio();};
 const chooseSound=id=>{
  if(id!=="none"&&id!=="rain"&&!isMember)return;
  setSound(id);setAudioError("");
  if(playing){
   unlockSoundscapeAudio();
   if(id==="none")stopAudio();
   else{ownsSoundRef.current=true;playSoundscape(id,.33).then(ok=>{if(!ok){ownsSoundRef.current=false;setAudioError("This sound is unavailable right now.");}});}
  }
 };
 const activeScene=BACKGROUNDS[session.scene];
 const related=GUIDED_PRACTICES.filter(item=>item.id!==session.id&&item.category===session.category).slice(0,2);
 return <>
  <WellnessNavigation/>
  <main className="guided-app">
   <section className="guided-player" style={{backgroundImage:`linear-gradient(90deg,rgba(14,31,24,.79),rgba(14,31,24,.45)),url("${activeScene}")`}}>
    <div className="guided-player-inner">
     <Link to="/wellness-studio" className="guided-back"><ArrowLeft size={17}/> Back</Link>
     <header className="guided-player-heading"><h1>{session.title}</h1><span>{session.minutes} min</span></header>
     {!membershipLoaded?<div className="guided-loading">Loading…</div>:!permitted?(
      <div className="guided-locked"><Lock size={23}/><h2>Member session</h2>
       <div><Link to="/guided" search={{session:"two-minute-reset"}}>Free meditation</Link><Link to="/membership">View membership</Link></div>
      </div>
     ):(
      <div className="guided-player-center">
       <div className={`guided-orb ${playing?"guided-orb-active":""}`} aria-hidden="true"><div/></div>
       <div className="guided-cue" aria-live="polite" aria-atomic="true">{completed?"Session complete":cuesLoading?"":cuesError||cues[cueIndex]?.text||""}</div>
       <div className="guided-progress"><div className="guided-progress-fill" style={{width:(elapsed/duration*100)+"%"}}/></div>
       <div className="guided-time"><span>{durationTime(elapsed)}</span><span>{durationTime(duration)}</span></div>
       <div className="guided-player-controls">
        <button type="button" disabled={cuesLoading||!cues.length} onClick={toggle} className="guided-play" aria-label={playing?"Pause":completed?"Begin again":"Begin"}>
         {playing?<Pause size={20} fill="currentColor"/>:<Play size={20} fill="currentColor"/>}{playing?"Pause":completed?"Again":elapsed?"Resume":"Begin"}
        </button>
        <button type="button" className="guided-reset" onClick={reset} aria-label="Reset"><RotateCcw size={19}/></button>
       </div>
      </div>
     )}
    </div>
   </section>
   <section className="guided-controls-wrap">
    <details className="guided-options">
     <summary><Volume2 size={17}/> Sound options</summary>
     <div className="guided-options-body">
      <div className="guided-sounds">{SOUNDS.map(option=><button key={option.id} type="button" onClick={()=>chooseSound(option.id)} disabled={option.id!=="none"&&option.id!=="rain"&&!isMember} aria-pressed={sound===option.id}>{option.label}{option.id!=="none"&&option.id!=="rain"&&!isMember&&<Lock size={11}/>}</button>)}</div>
      <div className="guided-switches">
       <button type="button" aria-pressed={narration} onClick={()=>{
        if(narration)stopNarration();
        else if(playing){const clip=cues[cueIndex];if(clip?.audio_url){
         const player=voiceAudioRef.current||new Audio();voiceAudioRef.current=player;
         player.pause();player.src=clip.audio_url;player.volume=.85;
         player.onplaying=()=>setSoundscapeDucked(true);
         player.onended=()=>setSoundscapeDucked(false);
         player.onerror=()=>setSoundscapeDucked(false);
         player.play().catch(()=>setAudioError("Tap play again to enable narration."));
         spokenCueRef.current=cueIndex;
        }}
        setNarration(value=>!value);
       }}>{narration?<Volume2 size={17}/>:<VolumeX size={17}/>} Voice <span>{narration?"On":"Off"}</span></button>
       <button type="button" aria-pressed={bell} onClick={()=>setBell(value=>!value)}><Wind size={17}/> Bell <span>{bell?"On":"Off"}</span></button>
      </div>
     </div>
    </details>
    {audioError&&<p role="status" className="guided-audio-error">{audioError}</p>}
    {related.length>0&&<nav className="guided-discover" aria-label="Other meditations">
      {related.map(item=><Link key={item.id} to="/guided" search={{session:item.id}}>{item.title} <ArrowRight size={16}/></Link>)}
    </nav>}
   </section>
  </main>
 </>;
}