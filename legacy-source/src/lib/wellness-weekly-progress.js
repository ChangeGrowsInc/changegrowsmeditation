export function weeklyPractice(dates,today){
 const valid=new Set(dates);
 const end=Date.parse(today+"T00:00:00Z");
 if(!Number.isFinite(end))return [];
 return Array.from({length:7},(_,i)=>{
 const date=new Date(end-(6-i)*86400000).toISOString().slice(0,10);
 return {date,completed:valid.has(date)};
 });
}
export function dailyPracticeSuggestion(week){
 if(week.at(-1)?.completed)return {title:"You've made time for yourself today.",detail:"You can rest here, or return whenever you need a little space."};
 if(week.slice(0,-1).some(d=>d.completed))return {title:"Return to your practice.",detail:"Two quiet minutes is enough. There is no need to make up for missed days."};
 return {title:"Start with a little space.",detail:"Try two minutes of quiet meditation, at your own pace."};
}