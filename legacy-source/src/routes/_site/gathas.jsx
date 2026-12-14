import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMAGERY } from "@/lib/imagery";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";

export const Route = createFileRoute("/_site/gathas")({
  head: () => ({
    meta: [
      { title: "Gathas · ChangeGrows" },
      { name: "description", content: "Short mindful verses for waking, drinking coffee, breathing, stepping outside and preparing for sleep." },
    ],
  }),
  component: GathasPage,
});

const practices = [
  { moment: "Waking Up", verse: ["A new morning opens,", "light reaches the room,", "I meet this day as it arrives."], reflection: "Before the day fills with plans, notice that you have arrived at a new beginning. Feel the surface beneath you and take in the light around you." },
  { moment: "Brushing My Teeth", verse: ["I care for this body,", "I begin with this small act,", "I carry care into my day."], reflection: "Feel the toothbrush in your hand and notice the simple rhythm of caring for your teeth. Let this familiar task be a moment of attention." },
  { moment: "Washing My Face", verse: ["Cool water meets my skin,", "my hands move gently,", "I greet myself with care."], reflection: "Notice the temperature of the water and the movement of your hands. This is a simple way to arrive in your body at the beginning or end of the day." },
  { moment: "Taking a Shower", verse: ["Water moves across my skin,", "I feel its warmth and movement,", "I am here for this moment."], reflection: "Notice the sound of the water, its temperature, and the feeling against your skin. Let the shower be an experience you are actually present for." },
  { moment: "Getting Dressed", verse: ["I choose what will carry me today,", "I feel the fabric against my skin,", "I meet the day as I am."], reflection: "Notice the texture of your clothes and the movements involved in getting ready. You are preparing to step into the day one small action at a time." },
  { moment: "Putting On My Shoes", verse: ["I feel the ground waiting,", "I prepare to move with care,", "the next step starts here."], reflection: "Feel your feet inside your shoes and notice the ground beneath you. Let this be a small transition into wherever you are going." },
  { moment: "Walking Across a Parking Lot", verse: ["My feet meet the ground,", "I notice the space around me,", "I arrive with each step."], reflection: "Notice your steps, the ground, and the movement around you. Keep your attention on your surroundings as you make your way to the next place." },
  { moment: "Walking to My Destination", verse: ["The path unfolds beneath me,", "my pace belongs to this moment,", "I move with steady attention."], reflection: "Feel the rhythm of your steps and notice what is around you. Let the walk be more than the distance between two places." },
  { moment: "Waiting at a Crosswalk", verse: ["I pause at the edge,", "I notice the movement around me,", "I wait with patient attention."], reflection: "While you wait for the signal, notice the street, the sounds, and the feeling of standing still. Stay aware of traffic and your surroundings." },
  { moment: "Getting Into the Car", verse: ["I settle into my seat,", "I take a breath before moving,", "I begin this journey with care."], reflection: "Settle into the seat, adjust your mirrors, and notice that you have arrived at the start of a journey. Give driving your full attention once you begin moving." },
  { moment: "Drinking a Glass of Water", verse: ["Cool water meets my lips,", "I notice each swallow,", "I care for what carries me."], reflection: "Notice the glass in your hand, the temperature of the water, and each sip. Let hydration become a moment of care rather than an automatic action." },
  { moment: "Making Coffee or Tea", verse: ["The cup warms my hands,", "the scent rises with the steam,", "I give this moment my attention."], reflection: "Notice the sound of the kettle or coffee maker, the aroma, and the warmth of the cup. Let the preparation itself be part of the pause." },
  { moment: "Eating a Meal", verse: ["This food has traveled far,", "I take time to receive it,", "I nourish myself with gratitude."], reflection: "Notice the colors, flavors, and textures of your food. Consider the people and work involved in bringing it to your table." },
  { moment: "Washing My Hands", verse: ["Water runs over my hands,", "I feel this simple action,", "I return to what is here."], reflection: "Feel the water and soap, notice your hands moving, and take in this brief pause between activities." },
  { moment: "Washing the Dishes", verse: ["Warm water moves around each plate,", "one thing is cared for at a time,", "ordinary work becomes attention."], reflection: "Notice the warmth of the water, the sound of each dish, and the repeated movement of your hands. Focus on the dish in front of you." },
  { moment: "Standing in Line", verse: ["I have arrived at this pause,", "I soften my need to rush,", "I let this moment be enough."], reflection: "Notice your feet on the floor and the space around you. Let waiting be a pause rather than a problem to fight." },
  { moment: "Waiting for an Elevator", verse: ["The doors have not opened yet,", "I feel the ground beneath me,", "I do not need to rush this breath."], reflection: "Notice the floor beneath your feet and the sounds in the building. Give yourself a moment before moving on." },
  { moment: "Opening a Door", verse: ["My hand meets the handle,", "I notice the threshold,", "I enter with attention."], reflection: "Feel your hand on the handle and notice the transition from one space to another. Arrive where you are going." },
  { moment: "Folding Laundry", verse: ["I fold one piece at a time,", "my hands know this simple rhythm,", "care lives in ordinary tasks."], reflection: "Notice the fabric, the repeated folds, and the steady movement of your hands. One piece at a time is enough." },
  { moment: "Taking Out the Trash", verse: ["I carry what is finished outside,", "I make room for what comes next,", "small tasks also have their place."], reflection: "Notice the weight in your hands and the movement from inside to outside. A small task is still a completed act of care for your space." },
  { moment: "Sitting Down to Work or Study", verse: ["I settle into this place,", "I choose the next useful step,", "my attention begins here."], reflection: "Feel yourself settle into the chair. Choose one task to begin with and let your attention rest there." },
  { moment: "Stepping Outside", verse: ["The open sky above,", "the ground beneath my feet,", "the world meets me here."], reflection: "Notice the air on your skin, a nearby sound, or the shape of a leaf. Simply give your attention to the world around you." },
  { moment: "Turning Off the Lights", verse: ["The room grows quiet,", "the day releases its hold,", "I welcome the evening."], reflection: "Notice the room changing as the lights go out. Let this small action mark a transition toward the close of the day." },
  { moment: "Before Sleep", verse: ["The day is growing quiet,", "I set down what can wait,", "night gives room to begin again."], reflection: "Notice what is still on your mind, then consider which parts can wait until tomorrow. Let the transition toward sleep be simple and unhurried." },
];

function GathasPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 4;
  const filteredPractices = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return practices;
    return practices.filter((practice) => `${practice.moment} ${practice.verse.join(" ")} ${practice.reflection}`.toLowerCase().includes(query));
  }, [search]);

  const pageCount = Math.ceil(filteredPractices.length / pageSize);
  const visiblePractices = filteredPractices.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <>
      <WellnessNavigation />
      <main className="min-h-screen bg-[#F9F6F1] font-sans text-[#22352C]">
      <section className="border-b border-[#e4dfd5]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-12 md:px-10 md:py-14">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6f806f]">GATHAS</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.06] tracking-tight text-[#22352C] md:text-5xl">Small verses for real moments.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6d756d]">
              Gathas are part of a Buddhist tradition of using short verses to bring awareness to a moment or activity. These pages introduce that practice through original reflections for familiar moments.
            </p>
            <div className="mt-8 flex flex-wrap gap-6 text-[10px] uppercase tracking-[0.2em]">
              <Link to="/affirmations" className="text-muted-foreground hover:text-primary">Explore affirmations</Link>
              <Link to="/quotes" className="text-muted-foreground hover:text-primary">Explore quotes</Link>
            </div>
            <Link to="/gatha-generator" className="mt-5 inline-flex text-xs font-semibold text-[#42634B] underline underline-offset-4 hover:text-[#2e4936]">Generate a free gatha</Link>
            <a href="#gatha-library" className="mt-5 ml-5 inline-flex rounded-md bg-[#37634b] px-4 py-2.5 text-sm font-semibold text-white">Browse gathas</a>
          </div>
          <figure className="overflow-hidden rounded-lg border border-[#e4dfd5] bg-white">
            <Image
              src={IMAGERY.membership.src}
              alt={IMAGERY.membership.alt}
              fittingType="fill"
              className="aspect-[4/3] w-full object-cover md:aspect-[4/5]"
            />
          </figure>
        </div>
      </section>
        <section className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
          <div className="grid gap-8 md:grid-cols-2 text-sm">
            <section className="py-5">
              <h2 className="text-xl font-semibold tracking-tight">About gathas</h2>
              <div className="mt-3 max-w-2xl space-y-3 leading-7 text-[#46584b]">
                <p>The word <em>gāthā</em> means verse. In Buddhist practice, short verses can bring mindfulness to everyday activities. Zen teachers such as Thich Nhat Hanh have shared gathas for ordinary moments, from waking up to washing dishes.</p>
                <p>These are original ChangeGrows writings inspired by that practice, not traditional Buddhist scriptures or translations.</p>
              </div>
            </section>
            <section className="py-5">
              <h2 className="text-xl font-semibold tracking-tight">How to practice</h2>
              <div className="mt-3 max-w-2xl space-y-3 leading-7 text-[#46584b]">
                <p>Choose a verse for an activity and return to its words while noticing your surroundings and what you are doing. This can support present-moment awareness, a pause in habitual reactions, mindful transitions, gratitude and care. These are possibilities to cultivate, not guaranteed results.</p>
              </div>
            </section>
          </div>
        </section>
        <section id="gatha-library" className="border-t border-[#dfddd3] bg-[#fffefa]">
          <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
          <h2 className="text-2xl font-semibold tracking-tight">Gatha library</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="relative w-full sm:max-w-sm">
              <span className="sr-only">Search gathas</span>
              <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#526657]"/>
              <input type="search" value={search} onChange={event=>{setSearch(event.target.value);setPage(0);}} placeholder="Search gathas" className="min-h-11 w-full rounded-sm border border-[#afa99b] bg-[#fffefa] pl-10 pr-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#37634b]"/>
            </label>
            <span aria-live="polite" className="text-sm text-[#526657]">{filteredPractices.length} moments</span>
          </div>
          <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {visiblePractices.map(practice=>(
              <article key={practice.moment} className="min-w-0 border-b border-[#dfddd3] pb-5">
                <h2 className="text-base font-semibold">{practice.moment}</h2>
                <blockquote className={`mt-3 border-l-4 px-5 py-5 text-lg font-medium leading-relaxed tracking-tight ${["border-[#a1b6a0] bg-[#e4eddf]","border-[#cfab71] bg-[#f5e8cb]","border-[#a2b6bb] bg-[#e1ebed]","border-[#b9afd4] bg-[#eae6f4]"][practices.indexOf(practice)%4]}`}>
                  {practice.verse.map(line=><p key={line}>{line}</p>)}
                </blockquote>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-medium text-[#37634b]">Reflection</summary>
                  <p className="mt-2 leading-6 text-[#46584b]">{practice.reflection}</p>
                </details>
              </article>
            ))}
          </div>
          {!filteredPractices.length && <p className="py-8 text-sm">No matching moments.</p>}
          {pageCount > 1 && <nav aria-label="Gatha library pages" className="mt-6 flex items-center justify-between gap-3 text-sm">
            <button type="button" disabled={page===0} onClick={()=>setPage(p=>p-1)} className="rounded-md border border-[#b6c0b3] px-4 py-2 font-medium disabled:opacity-40">Previous</button>
            <span aria-live="polite">Page {page+1} of {pageCount}</span>
            <button type="button" disabled={page+1>=pageCount} onClick={()=>setPage(p=>p+1)} className="rounded-md border border-[#b6c0b3] px-4 py-2 font-medium disabled:opacity-40">Next</button>
          </nav>}
          </div>

        </section>
      </main>
    </>
  );
}