// Original ChangeGrows practices. The cues are prompts, not licensed recordings.
// Voice narration uses the listener's device voice only when explicitly enabled.
export const GUIDED_PRACTICES = Object.freeze([
  {
    id:"two-minute-reset",title:"A moment to arrive",minutes:2,category:"Start here",mood:"Reset",member:false,
    intro:"A gentle beginning, even on a busy day.",scene:"sage"
  },
  {
    id:"first-breath",title:"Your first meditation",minutes:3,category:"Start here",mood:"Beginners",member:false,
    intro:"An easy introduction to mindful attention.",scene:"coast"
  },
  {
    id:"release-the-day",title:"Leave the day behind",minutes:5,category:"Unwind",mood:"Evening",member:false,
    intro:"A quiet pause between everything you've done and what's next.",scene:"peach"
  },
  {
    id:"find-your-focus",title:"One thing at a time",minutes:5,category:"Focus",mood:"Clarity",member:false,
    intro:"Create a little room for your attention.",scene:"sage"
  },
  {
    id:"soften-the-edges",title:"A gentler kind of rest",minutes:10,category:"Unwind",mood:"Rest",member:true,
    intro:"Let tension loosen without demanding that it disappear.",scene:"glacier"
  },
  {
    id:"sleep-transition",title:"Drift toward rest",minutes:10,category:"Sleep",mood:"Bedtime",member:true,
    intro:"A softer ending to the evening.",scene:"coast"
  },
  {
    id:"return-to-yourself",title:"Steady in the middle",minutes:15,category:"Focus",mood:"Balance",member:true,
    intro:"A longer practice of noticing and returning.",scene:"sage"
  },
  {
    id:"quiet-gratitude",title:"Enough for today",minutes:20,category:"Reflect",mood:"Gratitude",member:true,
    intro:"An unhurried practice of appreciation and perspective.",scene:"peach"
  }
]);
export const GUIDED_CATEGORIES=["All","Start here","Unwind","Focus","Sleep","Reflect"];
export function getGuidedPractice(id){return GUIDED_PRACTICES.find(p=>p.id===id)??GUIDED_PRACTICES[0];}
export function canOpenGuidedPractice(practice,isMember){return !!practice&&(!practice.member||!!isMember);}
export function guidedCueIndex(cues,seconds){
 if(!Array.isArray(cues)||!Number.isFinite(seconds))return 0;
 for(let i=cues.length-1;i>=0;i--)if(seconds>=cues[i].at)return i;
 return 0;
}
export function guidedSuggestions(hour){
 if(hour>=20||hour<6)return ["sleep-transition","release-the-day","two-minute-reset"];
 if(hour<12)return ["two-minute-reset","find-your-focus","first-breath"];
 return ["find-your-focus","release-the-day","two-minute-reset"];
}