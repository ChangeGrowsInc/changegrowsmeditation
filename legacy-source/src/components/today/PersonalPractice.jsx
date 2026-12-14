import React from "react";
import {Link} from "@tanstack/react-router";
import usePracticeConsistency from "@/hooks/use-practice-consistency";
import {todayInSiteZone} from "@/lib/streak";
import {weeklyPractice,dailyPracticeSuggestion} from "@/lib/wellness-weekly-progress";
export default function PersonalPractice(){
 const {dates,loading}=usePracticeConsistency();
 const week=weeklyPractice(dates,todayInSiteZone());
 const suggestion=dailyPracticeSuggestion(week);
 const count=week.filter(d=>d.completed).length;
 if(loading)return null;
 return <section className="mx-auto max-w-3xl px-5 py-8 sm:px-8" aria-label="Your practice this week"><div className="border-y border-current/15 py-7"><p className="text-xs font-medium uppercase tracking-[0.12em] opacity-65">Your practice</p><h2 className="mt-3 font-display text-2xl font-medium tracking-tight sm:text-3xl">{suggestion.title}</h2><p className="mt-2 max-w-lg text-sm leading-relaxed opacity-80">{suggestion.detail}</p><div className="mt-6 flex flex-wrap items-center justify-between gap-5"><div><p className="text-sm font-medium">{count} of 7 days with recorded activity</p><div className="mt-3 flex gap-3" aria-label="Last seven days">{week.map(d=><div key={d.date} className="flex flex-col items-center gap-2" aria-label={d.date+(d.completed?", activity recorded":", no activity recorded")}><span className="text-xs opacity-65">{new Date(d.date+"T12:00:00Z").toLocaleDateString("en-US",{weekday:"narrow",timeZone:"UTC"})}</span><span aria-hidden="true" className={"h-2.5 w-2.5 rounded-full border border-current "+(d.completed?"bg-current":"opacity-30")}/></div>)}</div></div><Link to="/practice" className="border-b border-current pb-1 text-sm font-medium">Open practice <span aria-hidden="true">→</span></Link></div></div></section>
}