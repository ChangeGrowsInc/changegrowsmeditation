import React,{useState,useEffect} from "react";
import {createRoot} from "react-dom/client";
import WellnessHome from "./WellnessHome.jsx";
import WellnessNavigation from "./WellnessNavigation.jsx";
import QuoteLibrary from "./QuoteLibrary.jsx";
import {WellnessProvider} from "./context.jsx";
import {current} from "./navigation.js";
import "./base.css";
import "./quote-library.css";
function Screen(){const [route,setRoute]=useState(()=>current());useEffect(()=>{const update=()=>setRoute(current());addEventListener("popstate",update);return()=>removeEventListener("popstate",update)},[]);if(route.route==="home")return <WellnessHome/>;if(route.route==="quotes")return <QuoteLibrary/>;return <main className="cg-original-unported"><h1>{({guided:"Guided meditation",practice:"Meditation & breathwork",affirmations:"Affirmations",gathas:"Gathas",articles:"Read",saved:"Saved",membership:"Membership",account:"Account","quote-generator":"Quote generator","affirmation-generator":"Affirmation generator","gatha-generator":"Gatha generator","eight-pillars":"8 Pillars"})[route.route]||"Wellness"}</h1><p>This original screen is still being restored. The public version remains available separately.</p><a href="https://wellness.changegrowsinc.com/" target="_blank" rel="noopener noreferrer">Open current Wellness</a></main>}
function App(){return <WellnessProvider><WellnessNavigation/><Screen/></WellnessProvider>}
createRoot(document.getElementById("root")).render(<App/>);
