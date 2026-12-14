import { createFileRoute, Link } from "@tanstack/react-router";
import { SCENIC_COLLECTION } from "@/data/scenicScenes";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";

export const Route = createFileRoute("/_site/eight-pillars")({
  head: () => ({
    meta: [
      { title: "The 8 Pillars of Wellness · ChangeGrows" },
      { name: "description", content: "Explore the eight parts of wellness ChangeGrows is here to support: emotional, physical, social, intellectual, spiritual, occupational, financial, and environmental." },
    ],
  }),
  component: EightPillarsPage,
});

const pillars = [
  { title: "Emotional", image: "foggy-conifers", description: "How you feel matters. This is about understanding your emotions, finding support, and having room to work through difficult days.", examples: "Mental health · Stress · Self-understanding · Resilience" },
  { title: "Physical", image: "alpine-meadow-sunrise", description: "Taking care of your body through movement, nourishing food, good sleep, and the care that keeps you healthy.", examples: "Movement · Nutrition · Sleep · Preventive care" },
  { title: "Social", image: "palm-cove-golden-hour", description: "The people in your life matter. Connection, friendship, family, and community all have a place in your well-being.", examples: "Friendships · Family · Belonging · Community" },
  { title: "Intellectual", image: "wildflower-valley", description: "Keep learning, asking questions, making things, and exploring ideas that interest you.", examples: "Learning · Reading · Creativity · New skills" },
  { title: "Spiritual", image: "peaks-mirror-dusk", description: "Make space for what gives your life meaning. That may be faith, your values, time in nature, or quiet reflection.", examples: "Purpose · Faith · Values · Reflection" },
  { title: "Occupational", image: "golden-grassland", description: "Your work is part of your life. Finding purpose in it, growing your career, or building a business can matter to your well-being.", examples: "Career · Entrepreneurship · Meaningful work · Balance" },
  { title: "Financial", image: "canyon-at-dusk", description: "Money affects your choices and your peace of mind. Learn to manage it, save, plan ahead, and build a more secure future.", examples: "Budgeting · Saving · Financial knowledge · Income" },
  { title: "Environmental", image: "sea-cliffs-sunset", description: "The places around you affect how you feel. A safe, comfortable space and time outdoors both count.", examples: "Home · Nature · Safe spaces · Sustainability" },
];

const sceneById = Object.fromEntries(SCENIC_COLLECTION.map((scene) => [scene.id, scene]));

function EightPillarsPage() {
  return (
    <>
    <WellnessNavigation />
    <main className="bg-[#F9F6F1]">
      <section className="relative isolate overflow-hidden">
        <img src={sceneById["lavender-golden-hour"]?.url} alt="Lavender fields in warm evening light" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />
        <div className="mx-auto flex min-h-[390px] max-w-6xl items-end px-6 py-16 md:min-h-[480px] md:px-10 md:py-20">
          <div className="max-w-2xl text-white">
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-white/80">What wellness means to us</p>
            <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl">Explore the eight pillars of wellness.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/90 md:text-lg">Explore emotional, physical, social, intellectual, spiritual, occupational, financial and environmental wellness.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20">
        <div className="mb-8 grid gap-3 border-b border-[#ded8ce] pb-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
          <h2 className="font-display text-3xl font-medium tracking-tight text-[#22352C] md:text-4xl">Eight parts of well-being.</h2>
          <p className="max-w-xl text-sm leading-7 text-[#6d756d]">Health is connected to more than one area. Explore the parts that shape how you feel, work, connect and live.</p>
        </div>
        <div className="divide-y divide-[#ded8ce]">
          {pillars.map((pillar, index) => {
            const scene = sceneById[pillar.image];
            return (
              <article key={pillar.title} className="grid gap-5 py-6 md:grid-cols-[72px_220px_1fr] md:items-center md:gap-8">
                <span className="text-sm tabular-nums text-[#9a9b90]">0{index + 1}</span>
                <div className="aspect-[5/3] overflow-hidden bg-[#e8e3d9]">
                  <img src={scene?.url} alt={scene?.name || `${pillar.title} wellness landscape`} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="grid gap-3 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-8">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-[#22352C]">{pillar.title}</h3>
                    <p className="mt-2 text-xs leading-5 text-[#77796f]">{pillar.examples}</p>
                  </div>
                  <p className="text-sm leading-7 text-[#6d756d]">{pillar.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-14 md:flex-row md:items-end md:justify-between md:px-10 md:py-16">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-medium tracking-tight">Use ChangeGrows wellness and business tools.</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Open the meditation timer and quote library, or use the creator workspace to plan content and develop your brand.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/wellness-studio" className="border-b border-[#436B53] pb-1 text-sm font-semibold text-[#22352C]">Explore wellness</Link>
            <Link to="/creator-studio" className="border-b border-[#d8d2c7] pb-1 text-sm font-medium text-[#536456]">Explore business tools</Link>
          </div>
        </div>
      </section>
    </main>
    </>
  );
}