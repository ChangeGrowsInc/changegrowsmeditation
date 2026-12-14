import "./quote-generator.css";
import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Copy, RefreshCw } from "lucide-react";
import BohoToolAssistant from "@/components/boho/BohoToolAssistant";

const FALLBACK_QUOTES = [
  { text: "A clear next step is enough to begin moving forward.", author: "ChangeGrows", theme: "Motivation" },
  { text: "A quieter mind begins with giving one moment your full attention.", author: "ChangeGrows", theme: "Calm" },
  { text: "Growth can be measured in the care you bring to the next small choice.", author: "ChangeGrows", theme: "Growth" },
];

const AFFIRMATIONS = {
  "Self-kindness": [
    "I can speak to myself with patience while I learn.",
    "My needs deserve my attention and care.",
    "One difficult moment does not define my whole story.",
    "I can offer myself the same understanding I give to others.",
    "I am allowed to learn without criticizing every step.",
    "I can acknowledge what is hard without overlooking what is helping me.",
  ],
  "Confidence": [
    "I can trust myself to work out the next step.",
    "My perspective has value, even when I express it quietly.",
    "I can begin before I feel completely ready.",
    "I am capable of learning what I do not know yet.",
    "I can take up space while remaining considerate of others.",
    "My progress does not need to look like anyone else's.",
  ],
  "Calm": [
    "I can return my attention to what is happening right now.",
    "I can pause and choose how I want to respond.",
    "I do not have to solve every question in this moment.",
    "I can make room for a slower breath and a clearer thought.",
    "I can meet this moment one manageable step at a time.",
    "I can let urgency settle before deciding what comes next.",
  ],
  "Motivation": [
    "A small action is still meaningful progress.",
    "I can give my attention to the next useful step.",
    "I can keep learning through effort, feedback, and practice.",
    "My direction matters more than a perfect first attempt.",
    "I can make steady progress without rushing the process.",
    "I have the ability to begin again with what I know now.",
  ],
  "Gratitude": [
    "I can notice one good thing that is already here.",
    "I can appreciate the people and efforts that support me.",
    "There is value in paying attention to ordinary moments.",
    "I can recognize what is working alongside what needs care.",
    "I can make space for appreciation without ignoring difficulty.",
    "I can receive this moment with a little more attention.",
  ],
  "Rest": [
    "Rest is a useful part of how I care for myself.",
    "I can set down what does not need to be solved tonight.",
    "My worth is not measured by how much I complete.",
    "I can give myself permission to pause and recover.",
    "I can finish this day without finishing every task.",
    "I can return to tomorrow with renewed attention.",
  ],
};

const GATHAS = [
  { category: "Morning", moment: "Waking up", lines: ["A new morning opens,", "light reaches this room,", "I meet the day as it arrives."], reflection: "Notice the first light, the surface beneath you, and the feeling of beginning again." },
  { category: "Morning", moment: "Beginning work", lines: ["I settle into this place,", "one clear task comes into view,", "my attention begins here."], reflection: "Choose one useful next step and give it your attention before moving to the next." },
  { category: "Morning", moment: "Getting ready", lines: ["My hands prepare for the day,", "each small action has its place,", "I move with care."], reflection: "Notice the familiar movements of getting ready and the sensations that accompany them." },
  { category: "Eating", moment: "Eating a meal", lines: ["This food has traveled far,", "I pause to receive it,", "I nourish myself with gratitude."], reflection: "Notice the colors, flavors, and textures of the meal, along with the work that brought it to you." },
  { category: "Eating", moment: "Drinking water", lines: ["Cool water meets my hands,", "each sip brings me back,", "care can be this simple."], reflection: "Feel the glass and the temperature of the water. Give each sip your attention." },
  { category: "Eating", moment: "Making tea or coffee", lines: ["Warmth gathers in this cup,", "steam rises and disappears,", "I stay with this pause."], reflection: "Notice the aroma, warmth, and small sounds involved in preparing your drink." },
  { category: "Movement", moment: "Walking", lines: ["The ground receives each step,", "the air moves around me,", "I arrive as I go."], reflection: "Feel your steps and notice the space around you while staying aware of your surroundings." },
  { category: "Movement", moment: "Stepping outside", lines: ["The open sky above,", "the ground beneath my feet,", "the world meets me here."], reflection: "Notice the air on your skin, a nearby sound, or the shape of something growing." },
  { category: "Movement", moment: "Stretching", lines: ["I notice where I hold tension,", "I move within my own range,", "I listen as I go."], reflection: "Move gently and pay attention to what feels comfortable for your body today." },
  { category: "Work", moment: "Studying", lines: ["One page, one thought,", "one question at a time,", "learning unfolds here."], reflection: "Bring your attention back to the line, problem, or idea directly in front of you." },
  { category: "Work", moment: "Taking a break", lines: ["I step away from the task,", "my attention has room to rest,", "I will return in time."], reflection: "Let your eyes and attention move away from the task. Notice something beyond the screen or page." },
  { category: "Work", moment: "Finishing a task", lines: ["This part is complete,", "I notice the effort it took,", "I make room for what follows."], reflection: "Take a moment to recognize what you finished before turning toward the next responsibility." },
  { category: "Waiting", moment: "Standing in line", lines: ["I have arrived at this pause,", "my feet meet the ground,", "I wait with patient attention."], reflection: "Notice your feet, the sounds nearby, and the space around you while you wait." },
  { category: "Waiting", moment: "Waiting for a reply", lines: ["The answer is not here yet,", "I return to what is present,", "I can leave room for time."], reflection: "Notice the urge to check again, then gently return your attention to the activity in front of you." },
  { category: "Waiting", moment: "Sitting in traffic", lines: ["The road asks me to pause,", "I keep attention on the journey,", "I move when it is time."], reflection: "Stay attentive to driving and the road. Let the pause remind you to remain present and patient." },
  { category: "Transitions", moment: "Opening a door", lines: ["My hand meets the handle,", "one space gives way to another,", "I enter with attention."], reflection: "Notice the movement of opening the door and arriving in the next space." },
  { category: "Transitions", moment: "Returning home", lines: ["The day has carried me here,", "I set down what can wait,", "I arrive in this space."], reflection: "Notice the transition from outside responsibilities into the place where you can settle." },
  { category: "Transitions", moment: "Washing the dishes", lines: ["Warm water moves around each plate,", "one thing is cared for at a time,", "ordinary work becomes attention."], reflection: "Notice the water, the sound of each dish, and the steady movement of your hands." },
  { category: "Rest", moment: "Preparing for sleep", lines: ["The room grows quiet,", "I set down what can wait,", "night gives space to begin again."], reflection: "Notice what is still on your mind and identify what can wait until another day." },
  { category: "Rest", moment: "Taking a quiet moment", lines: ["Nothing needs to be added,", "I feel this breath arrive,", "I stay for this moment."], reflection: "Let your attention rest on the natural rhythm of breathing without trying to force it." },
  { category: "Rest", moment: "Turning off the lights", lines: ["The room softens into evening,", "the day releases its hold,", "I welcome the quiet."], reflection: "Notice the shift in the room as the lights go out and allow it to mark a transition toward rest." },
];

const CONFIG = {
  quote: {
    eyebrow: "FREE RANDOM QUOTE GENERATOR",
    title: "Find a quote for the moment.",
    description: "Generate a free inspirational quote from the ChangeGrows library. Explore ideas about confidence, calm, gratitude, hope, relationships, and more.",
    action: "Generate another quote",
    intro: "A free quote generator for a fresh perspective",
    detail: "Choose a topic or leave the filter on all topics. Each selection brings up a different quote from the public ChangeGrows library, with its author attribution.",
    faq: [
      ["Are these quotes free to use?", "You can read and copy quotes from this free generator. Check the original source and its rights before republishing a quote commercially."],
      ["Who writes the quotes?", "The library includes attributed quotations and original ChangeGrows writing. The displayed author is shown with each selection."],
    ],
  },
  gatha: {
    eyebrow: "FREE GATHA GENERATOR",
    title: "Create a mindful verse for this moment.",
    description: "Generate an original gatha for waking up, eating, walking, working, waiting, transitions, or rest. Each short verse pairs with a reflection.",
    action: "Generate another gatha",
    intro: "A free mindfulness gatha generator",
    detail: "Choose an activity or moment and generate a short original verse to bring attention to what you are doing. Each gatha includes a brief reflection to help you work with the words.",
    faq: [
      ["What is a gatha?", "A gatha is a short verse. In Buddhist practice, gathas can serve as memorable reminders that bring mindfulness to an activity or moment."],
      ["Are these traditional Buddhist verses?", "No. The generated verses are original contemporary ChangeGrows writings inspired by the practice. They are not Buddhist scripture or translations."],
    ],
  },
};

export default function FreeGenerator({ kind, quotes = [] }) {
  const config = CONFIG[kind];
  const categories = kind === "quote"
    ? ["All topics", ...new Set(quotes.map((quote) => quote.theme).filter(Boolean))]
    : kind === "affirmation"
      ? Object.keys(AFFIRMATIONS)
      : ["All moments", "Morning", "Eating", "Movement", "Work", "Waiting", "Transitions", "Rest"];
  const [category, setCategory] = useState(kind === "affirmation" ? "Self-kindness" : kind === "gatha" ? "All moments" : "All topics");
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const entries = useMemo(() => {
    if (kind === "quote") {
      const source = quotes.length ? quotes : FALLBACK_QUOTES;
      return category === "All topics" ? source : source.filter((quote) => quote.theme === category);
    }
    if (kind === "affirmation") return AFFIRMATIONS[category] || AFFIRMATIONS["Self-kindness"];
    return category === "All moments" ? GATHAS : GATHAS.filter((gatha) => gatha.category === category);
  }, [kind, quotes, category]);

  const current = entries.length ? entries[index % entries.length] : null;

  const generate = () => {
    if (entries.length < 2) {
      setIndex(0);
    } else {
      let next = Math.floor(Math.random() * entries.length);
      if (next === index % entries.length) next = (next + 1) % entries.length;
      setIndex(next);
    }
    setCopied(false);
    setCopyError("");
  };

  const chooseCategory = (value) => {
    setCategory(value);
    setIndex(0);
    setCopied(false);
    setCopyError("");
  };

  const copyText = async () => {
    if (!current) return;
    setCopyError("");
    const value = kind === "quote"
      ? `“${current.text}”\n- ${current.author || "ChangeGrows"}`
      : kind === "affirmation"
        ? current
        : `${current.moment}\n${current.lines.join("\n")}\n\nAn original ChangeGrows gatha.`;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
      setCopyError("Couldn’t copy. You can select the text to copy it.");
    }
  };

  const displayedText = kind === "quote"
    ? current?.text
    : kind === "affirmation"
      ? current
      : current?.lines?.join("\n");

  const title = kind === "quote" ? "Quote" : kind === "affirmation" ? "Affirmation" : "Gatha";
  return (
    <div className="cg-qgen" data-generator={kind}>
      <main className="cg-qgen-main">
        <nav className="cg-qgen-tabs" aria-label="Free generators">{[["quote","Quotes"],["affirmation","Affirmations"],["gatha","Gathas"]].map(([id,label])=><Link key={id} to={"/"+id+"-generator"} aria-current={kind===id?"page":undefined}>{label}</Link>)}</nav>
        <h1>{title} generator</h1>
        <div className="cg-qgen-card">
          <div className="cg-qgen-quote" aria-live="polite"><span className="cg-qgen-theme">{kind==="quote" ? current?.theme || "Inspiration" : kind==="gatha" ? current?.moment || category : category}</span>{kind==="quote"&&<span className="cg-qgen-mark" aria-hidden="true">“</span>}<blockquote>{displayedText || "Choose a topic to begin."}</blockquote>{kind==="quote"&&current&&<p>— {current.author || "ChangeGrows"}</p>}</div>
          <div className="cg-qgen-controls"><div className="cg-qgen-select"><label htmlFor="quote-generator-category">{kind==="quote"?"Topic":kind==="gatha"?"Moment":"Focus"}</label><select id="quote-generator-category" value={category} onChange={e=>chooseCategory(e.target.value)}>{categories.map(option=><option key={option} value={option}>{option}</option>)}</select></div><button type="button" className="cg-qgen-generate" onClick={generate}><RefreshCw size={17}/> New {title.toLowerCase()}</button><button type="button" className="cg-qgen-copy" onClick={copyText} disabled={!current}>{copied?<Check size={17}/>:<Copy size={17}/>} {copied?"Copied":"Copy"}</button></div>
          {copyError&&<p role="alert" className="cg-qgen-error">{copyError}</p>}
        </div>
        {current?.reflection&&<section className="cg-qgen-faq"><details><summary>Reflection</summary><p>{current.reflection}</p></details></section>}
      </main>
      <BohoToolAssistant toolName={title+" Generator"} toolContext={JSON.stringify({category,currentText:displayedText,author:current?.author||"",moment:current?.moment,reflection:current?.reflection,generatorType:kind})}/>
    </div>
  );
}