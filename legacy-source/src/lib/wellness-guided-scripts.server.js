import narrationAssets from "./wellness-narration-assets.server.json";
// Full guided scripts remain server-side so Member content is never bundled for guests.
import {verifiedMembership} from "@/lib/membership-access.server";
import {GUIDED_PRACTICES} from "@/lib/wellness-guided-content";
const GUIDED_CUES={
  "two-minute-reset":[
      {at:0,text:"Find a comfortable position. You can close your eyes, or simply soften your gaze. There is nothing to get right."},
      {at:24,text:"Notice the feeling of your body being supported. The chair, the floor, the ground beneath you."},
      {at:48,text:"Let your next breath arrive naturally. You do not need to make it deeper or slower."},
      {at:76,text:"If your attention wanders, that's okay. Notice where it went, then gently come back to this moment."},
      {at:105,text:"Take one more ordinary breath. When you are ready, notice the space around you and carry this steadiness forward."}
  ],
  "first-breath":[
      {at:0,text:"Welcome. Let yourself settle, without trying to change anything about how you feel."},
      {at:36,text:"Turn your attention to the breath. Notice where it is easiest to feel: the nose, the chest, or the belly."},
      {at:78,text:"The mind will move. Each time you notice, that is a moment of awareness. Gently return."},
      {at:126,text:"Let the breath be just as it is. There is no need to count or force it."},
      {at:163,text:"Feel the room around you again. A few moments of attention are enough to begin."}
  ],
  "release-the-day":[
      {at:0,text:"For these few minutes, your to-do list can wait. Take a comfortable position and let your shoulders settle."},
      {at:48,text:"Notice where the day is still living in your body. Perhaps in your jaw, your hands, or your chest. No need to change it yet."},
      {at:105,text:"On the next exhale, invite a little less effort into your shoulders. If that doesn't happen, that's fine too."},
      {at:166,text:"Thoughts about earlier today may appear. You can acknowledge them without following them."},
      {at:228,text:"Make room for what has already happened and what remains unfinished. You don't have to resolve it right now."},
      {at:275,text:"Allow this pause to be complete. Come back gently, at your own pace."}
  ],
  "find-your-focus":[
      {at:0,text:"Take a seat and choose one simple point of attention: the feeling of your breathing."},
      {at:50,text:"Notice the beginning and ending of each breath. No counting is necessary."},
      {at:108,text:"If something pulls at your attention, name it softly in your mind: planning, remembering, or wondering."},
      {at:170,text:"Come back to the next breath. Attention is a practice of returning, not of staying perfectly still."},
      {at:232,text:"Imagine giving just one thing your full attention after this session. Let the rest wait."},
      {at:278,text:"Notice your surroundings and take that sense of focus into your next moment."}
  ],
  "soften-the-edges":[
      {at:0,text:"Find a position that feels supported. You are not here to accomplish anything."},
      {at:80,text:"Begin with your feet. Notice their weight, their temperature, the place where they meet the ground."},
      {at:176,text:"Bring awareness to your legs and hips. Let them be heavy if that feels comfortable."},
      {at:276,text:"Notice your hands. Allow your fingers to rest without holding on to anything."},
      {at:380,text:"Bring awareness to your face. A softer forehead or jaw is welcome, but never required."},
      {at:488,text:"There is no correct feeling to reach. Rest can be a quiet willingness to be here as you are."},
      {at:565,text:"Let sound and sensation return to the foreground. When you're ready, gently open your eyes."}
  ],
  "sleep-transition":[
      {at:0,text:"Get comfortable. If you're settling in for sleep, you can let your eyes close. There's nowhere else you need to be."},
      {at:92,text:"Listen to the sounds around you without naming them. Let them come and go."},
      {at:192,text:"Notice the weight of your body sinking into the surface beneath you."},
      {at:290,text:"If thoughts appear, imagine setting them on a shelf for tomorrow. You can return to them later."},
      {at:407,text:"Let your breathing find its own rhythm. Nothing to force, nothing to finish."},
      {at:530,text:"You may stay here and rest. There is nothing more you need to do."}
  ],
  "return-to-yourself":[
      {at:0,text:"Settle into an upright or supported position. Take a moment to feel the ground beneath you."},
      {at:145,text:"Pay attention to the natural rhythm of breathing. Let your mind return whenever it wanders."},
      {at:300,text:"Notice sounds as they arise, then fade. You don't need to decide which ones belong here."},
      {at:470,text:"Return to the breath once more. Even a single moment of awareness matters."},
      {at:650,text:"Notice how you're feeling now, without comparing it to how you think you should feel."},
      {at:822,text:"Take your time bringing your awareness back to the room. You can begin again whenever you need."}
  ],
  "quiet-gratitude":[
      {at:0,text:"Find a quiet position. Take a moment to settle without changing your thoughts or feelings."},
      {at:175,text:"Bring to mind something ordinary that made your day a little easier. It can be small."},
      {at:366,text:"Let yourself appreciate the moment without needing to hold onto it."},
      {at:560,text:"Notice if difficult feelings are here too. Appreciation and difficulty can exist side by side."},
      {at:751,text:"Remember a person, place, or simple comfort that matters to you."},
      {at:950,text:"Give yourself permission to appreciate what is here, even if today wasn't easy."},
      {at:1140,text:"Return to the room slowly. You can carry a small part of this with you."}
  ],
};
export async function loadGuidedSessionCues(context,sessionId){
 const practice=GUIDED_PRACTICES.find(item=>item.id===sessionId);
 if(!practice)throw Object.assign(new Error("Guided session not found."),{status:404});
 if(practice.member){
  const base44=context.getBase44();
  const user=await base44.auth.me().catch(error=>{
   if(error?.status===401||error?.status===403)return null;
   throw error;
  });
  if(!user)throw Object.assign(new Error("Sign in to use this Member session."),{status:401});
  const access=await verifiedMembership(base44,user);
  if(!access.isMember)throw Object.assign(new Error("This guided session requires ChangeGrows Member."),{status:403});
 }
 const assets=narrationAssets[practice.id]||{};
 return {sessionId:practice.id,cues:GUIDED_CUES[practice.id].map((cue,index)=>({
  ...cue,
  audio_url:typeof assets[index]==="string"&&assets[index].startsWith("https://media.base44.com/")?assets[index]:null
 }))};
}