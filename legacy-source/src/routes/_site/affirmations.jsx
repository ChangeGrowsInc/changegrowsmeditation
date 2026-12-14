import { createFileRoute, Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { IMAGERY } from "@/lib/imagery";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";

export const Route = createFileRoute("/_site/affirmations")({
  validateSearch: (search) => ({ focus: typeof search.focus === "string" ? search.focus : undefined }),
  head: () => ({
    meta: [
      { title: "Affirmations · ChangeGrows" },
      { name: "description", content: "Believable affirmations and short reflections for self-kindness, calm energy, confidence and evening rest." },
    ],
  }),
  component: AffirmationsPage,
});

const groups = [
  {
    title: "Morning Grounding",
    intro: "Words for beginning the day without demanding that you have everything figured out.",
    items: [
      ["I can take this day one step at a time.", "A full day does not need to be solved all at once. One clear next step is enough to begin, and the rest can take shape as you move."],
      ["I bring something valuable to the room.", "Your presence, perspective and effort have value before anyone measures the result. You do not need to perform perfectly to contribute."],
      ["I am open to a fresh start.", "A new beginning does not require a dramatic change. It may be a different response, a small decision or a chance to approach one moment with more care."],
    ],
  },
  {
    title: "Self-Kindness",
    intro: "Gentle statements for moments when your inner voice has become harder than it needs to be.",
    items: [
      ["I can treat myself with the same patience I offer others.", "Patience is not something you have to earn by getting everything right. It is a way of meeting yourself while you learn and work things out."],
      ["One difficult moment does not define me.", "A mistake, awkward conversation or disappointing result is one part of a much larger story. It does not contain the whole of who you are."],
      ["My needs are worth listening to.", "Noticing what you need gives you useful information. You can take that information seriously without having every answer immediately."],
    ],
  },
  {
    title: "Calm Energy",
    intro: "Steady words for busy days, uncertainty and moments that call for a slower pace.",
    items: [
      ["I can focus on what is in front of me.", "The whole picture may feel complicated. Bringing your attention to the next useful task can make the present moment easier to work with."],
      ["I have handled hard moments before.", "Past challenges are part of your experience, including the ways you adapted and kept going. You can draw on that experience without needing to predict every outcome."],
      ["I can pause before I respond.", "A pause creates room between a feeling and your next action. Even a brief moment can help you choose words that reflect what matters to you."],
    ],
  },
  {
    title: "Evening Rest",
    intro: "A softer landing at the end of a full day.",
    items: [
      ["I have done enough for today.", "There will always be another task waiting. Letting today come to a close gives your attention a chance to settle before tomorrow begins."],
      ["I can leave some questions for another day.", "Not every question needs an answer tonight. It is reasonable to set something down and return to it with a clearer perspective."],
      ["I am allowed to be a work in progress.", "Growth is rarely a straight line. You can recognize what you learned today while still giving yourself room to keep learning."],
    ],
  },
];

const confidenceGroup = {
  title: "Confidence & Self-Belief",
  intro: "Grounded reminders for trusting your abilities, taking up space and meeting challenges with courage.",
  items: [
    ["I can trust myself to figure out the next step.", "Confidence does not require knowing exactly how everything will unfold. You can draw on what you know, make a thoughtful choice and adjust as you learn."],
    ["My voice and perspective deserve to be heard.", "You do not need to have the perfect words or the loudest presence to contribute something meaningful. Your perspective has value."],
    ["I can do things before I feel completely ready.", "Courage often grows through action. A first attempt gives you experience that waiting for perfect certainty cannot provide."],
    ["I am capable of learning what I do not know yet.", "A skill you have not mastered is not proof that you lack ability. Practice, feedback and patience give you room to improve."],
    ["I do not need to compare my progress with someone else’s.", "Your circumstances, experience and pace are your own. Another person’s progress does not take anything away from what you are building."],
    ["I can take up space without apologizing for being myself.", "You can be considerate of others while still expressing your needs, sharing an idea and allowing yourself to be seen."],
  ],
};

function AffirmationsPage() {
  const { focus } = Route.useSearch();
  const isConfidenceFocus = focus === "confidence";
  const visibleGroups = isConfidenceFocus ? [confidenceGroup] : groups;
  return (
    <>
      <WellnessNavigation />
      <div className="bg-[#F9F6F1]">
      <section className="border-b border-[#e4dfd5]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-12 md:px-10 md:py-14">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6f806f]">{isConfidenceFocus ? "CONFIDENCE" : "AFFIRMATIONS"}</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.06] tracking-tight text-[#22352C] md:text-5xl">{isConfidenceFocus ? "Build trust in yourself." : "Words worth repeating."}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6d756d]">
              {isConfidenceFocus ? "A collection of grounded affirmations for self-belief, courage, speaking up and trusting your abilities. Choose the words that feel useful and give them room to settle." : "Choose statements that feel believable. Each one includes a short reflection to help you work with the idea without forcing a positive outlook."}
            </p>
            {isConfidenceFocus && <Link to="/affirmations" className="mt-5 inline-flex text-sm font-semibold text-[#42634B] underline underline-offset-4">View all affirmations</Link>}
            <div className="mt-8 flex flex-wrap gap-6 text-[10px] uppercase tracking-[0.2em]">
              <Link to="/quotes" className="text-muted-foreground hover:text-primary">Explore quotes</Link>
              <Link to="/gathas" className="text-muted-foreground hover:text-primary">Explore gathas</Link>
            </div>
            <Link to="/affirmation-generator" className="mt-5 inline-flex text-xs font-semibold text-[#42634B] underline underline-offset-4 hover:text-[#2e4936]">Generate a free affirmation</Link>
          </div>
          <figure className="overflow-hidden rounded-lg border border-[#e4dfd5] bg-white">
            <Image
              src={IMAGERY.affirmations.src}
              alt={IMAGERY.affirmations.alt}
              fittingType="fill"
              className="aspect-[4/3] w-full object-cover md:aspect-[4/5]"
            />
          </figure>
        </div>
      </section>
      <section className="border-b border-[#e4dfd5] bg-[#F1EEE7]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-9 md:grid-cols-2 md:px-10 md:py-12">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6f806f]">WHY AFFIRMATIONS MATTER</p>
            <h2 className="mt-2 font-display text-2xl font-medium text-[#22352C]">The words you repeat can shape the way you speak to yourself.</h2>
            <p className="mt-3 text-sm leading-7 text-[#59665c]">Affirmations give you a deliberate way to practice a more supportive inner voice. Repeating a statement that feels realistic can bring an intention back to mind, challenge an automatic harsh thought, and help you approach a situation with greater clarity.</p>
            <p className="mt-3 text-sm leading-7 text-[#59665c]">Their importance is not about pretending everything is fine. A useful affirmation makes room for what is difficult while reminding you of a strength, choice, value, or next step you can act on.</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6f806f]">WHAT THEY CAN SUPPORT</p>
            <ul className="mt-3 space-y-3 text-sm leading-7 text-[#59665c]">
              <li><strong className="text-[#34483b]">Self-awareness:</strong> helps you notice the beliefs and inner messages you return to.</li>
              <li><strong className="text-[#34483b]">A kinder inner dialogue:</strong> offers an alternative to overly critical or all-or-nothing self-talk.</li>
              <li><strong className="text-[#34483b]">Values and identity:</strong> keeps qualities you want to practice, such as patience or courage, present in your thinking.</li>
              <li><strong className="text-[#34483b]">Coping and follow-through:</strong> gives you a brief reminder to pause, choose a response, and take a manageable next step.</li>
            </ul>
            <p className="mt-4 text-xs leading-6 text-[#7b8178]">Choose words you can honestly work toward. If a statement feels untrue, soften it until it feels believable. The reflection beside each affirmation explains the idea behind it and why it may be useful.</p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-14">
        <div className="space-y-14">
          {visibleGroups.map((group) => (
            <section key={group.title} className="border-t border-[#ded8ce] pt-7">
              <div className="grid gap-3 pb-5 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
                <h2 className="font-display text-3xl font-medium tracking-tight text-[#22352C] md:text-4xl">{group.title}</h2>
                <p className="max-w-xl text-sm leading-6 text-[#6d756d]">{group.intro}</p>
              </div>
              <div>
                {group.items.map(([statement, reflection], index) => (
                  <article key={statement} className="grid gap-3 border-t border-[#e4dfd5] py-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
                    <div className="flex gap-4">
                      <span className="pt-1 text-xs tabular-nums text-[#9a9b90]">0{index + 1}</span>
                      <p className="font-display text-xl font-medium leading-snug tracking-tight text-[#22352C] md:text-2xl">“{statement}”</p>
                    </div>
                    <p className="text-sm leading-7 text-[#6d756d] md:pl-8">{reflection}</p>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
      </div>
    </>
  );
}