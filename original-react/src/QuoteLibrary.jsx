import React,{useState,useEffect,useMemo} from "react";
import {Link} from "./Link.jsx";
import {Search,X,ArrowUpRight,Share2} from "lucide-react";
const normalize=rows=>rows.filter(x=>x&&typeof(x.text||x.body)==="string").map(x=>({id:x.id,text:x.text||x.body,author:x.author||"ChangeGrows",theme:x.theme||x.topic||"Other"}));
export default function QuoteLibrary(){
 const [quotes,setQuotes]=useState([]),[search,setSearch]=useState(""),[topic,setTopic]=useState("All"),[page,setPage]=useState(1),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 useEffect(()=>{let alive=true;(async()=>{
  try{
   let rows;
   try{const r=await fetch("/api/data/wellness_quotes?select=id,body,author,topic&published=eq.true&limit=500");if(!r.ok)throw Error("API unavailable");rows=await r.json();if(!Array.isArray(rows))throw Error("Unexpected API response")}
   catch{const r=await fetch("/media/quotes-public.json");if(!r.ok)throw Error("Quote snapshot unavailable");rows=await r.json()}
   if(alive){setQuotes(normalize(rows));setError("")}
  }catch{if(alive)setError("The quote library could not load. Please try again.")}finally{if(alive)setLoading(false)}
 })();return()=>{alive=false}},[]);
 const topics=useMemo(()=>["All",...new Set(quotes.map(x=>x.theme).filter(Boolean))].sort((a,b)=>a==="All"?-1:b==="All"?1:a.localeCompare(b)),[quotes]);
 const filtered=useMemo(()=>quotes.filter(x=>(topic==="All"||x.theme.toLowerCase()===topic.toLowerCase())&&[x.text,x.author,x.theme].join(" ").toLowerCase().includes(search.trim().toLowerCase())),[quotes,search,topic]);
 function chooseTopic(next){setTopic(next);setPage(1)}
 async function share(quote){const text='"'+quote.text+'" — '+quote.author;try{if(navigator.share)await navigator.share({title:"ChangeGrows Wellness",text});else await navigator.clipboard.writeText(text)}catch{}}
 return <main className="cg-original-library"><header className="cg-original-quote-banner"><div className="cg-original-quote-top"><h1>Quote library</h1><Link to="/quote-generator">Quote generator <ArrowUpRight size={17}/></Link></div><div className="cg-original-quote-search"><Search size={20}/><input aria-label="Search quotes, authors or feelings" type="search" placeholder="Search quotes, authors or feelings" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/>{search&&<button aria-label="Clear search" onClick={()=>setSearch("")}><X size={18}/></button>}</div></header><section className="cg-original-quote-content"><h2>Browse by feeling</h2><div className="cg-original-quote-topics">{topics.map(t=><button key={t} className={topic===t?"selected":""} onClick={()=>chooseTopic(t)}>{t}</button>)}</div>{loading&&<p role="status">Loading quotes…</p>}{error&&<p role="alert">{error}</p>}<div className="cg-original-quote-cards">{filtered.slice(0,page*12).map(q=><article className="cg-original-quote-card" key={q.id}><p>“{q.text}”</p><footer><span>{q.author}</span><button aria-label="Share quote" onClick={()=>share(q)}><Share2 size={17}/></button></footer></article>)}</div>{filtered.length>page*12&&<button className="cg-original-load" onClick={()=>setPage(p=>p+1)}>Load more quotes</button>}{!loading&&!error&&filtered.length===0&&<p className="cg-original-quote-empty">No quotes match that search.</p>}</section></main>
}
