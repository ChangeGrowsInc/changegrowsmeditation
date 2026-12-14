import React,{useState,useEffect} from "react";
import {createRoot} from "react-dom/client";
import WellnessHome from "./WellnessHome.jsx";
import WellnessNavigation from "./WellnessNavigation.jsx";
import QuoteLibrary from "./QuoteLibrary.jsx";
import {Affirmations,Gathas,Pillars} from "./LibraryPages.jsx";
import Generator from "./Generator.jsx";
import PracticeStudio from "./PracticeStudio.jsx";
import GuidedStudio from "./GuidedStudio.jsx";
import {WellnessProvider} from "./context.jsx";
import {current} from "./navigation.js";
import "./base.css";
import "./quote-library.css";
function Screen(){const [route,setRoute]=useState(()=>current());useEffect(()=>{const update=()=>setRoute(current());addEventListener("popstate",update);return()=>removeEventListener("popstate",update)},[]);if(route.route==="home")return <WellnessHome/>;if(route.route==="practice")return <PracticeStudio search={route.search}/>;if(route.route==="guided")return <GuidedStudio search={route.search}/>;if(route.route==="quotes")return <QuoteLibrary/>;if(route.route==="affirmations")return <Affirmations/>;if(route.route==="gathas")return <Gathas/>;if(route.route==="eight-pillars")return <Pillars/>;if(route.route==="quote-generator")return <Generator key="quotes" type="quote"/>;if(route.route==="affirmation-generator")return <Generator key="affirmations" type="affirmation"/>;if(route.route==="gatha-generator")return <Generator key="gathas" type="gatha"/>;return <main className="cg-original-unported"><h1>{({guided:"Guided meditation",practice:"Meditation & breathwork",affirmations:"Affirmations",gathas:"Gathas",articles:"Read",saved:"Saved",membership:"Membership",account:"Account","quote-generator":"Quote generator","affirmation-generator":"Affirmation generator","gatha-generator":"Gatha generator","eight-pillars":"8 Pillars"})[route.route]||"Wellness"}</h1><p>This original screen is still being restored. The public version remains available separately.</p><a href="https://wellness.changegrowsinc.com/" target="_blank" rel="noopener noreferrer">Open current Wellness</a></main>}
function App(){return <WellnessProvider><WellnessNavigation/><Screen/></WellnessProvider>}
createRoot(document.getElementById("root")).render(<App/>);
