import { useEffect, useMemo, useState } from "react";
import { CloudRain, Flame, Waves, Droplets, Trees, Volume2, VolumeX, Loader2, SlidersHorizontal, Check, Clock3, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { todayInSiteZone } from "@/lib/streak";
import usePracticeConsistency from "@/hooks/use-practice-consistency";
import { fetchMembership } from "@/lib/membership";
import { Link } from "@tanstack/react-router";
import { playSoundscape, stopSoundscape, SOUNDSCAPE_OPTIONS } from "@/lib/soundscapes";
import { Image } from "@/components/ui/image";
import { IMAGERY } from "@/lib/imagery";

const STORAGE_KEY = "cg-personal-rituals-v1";
const moods = [
  { id: "steady", label: "Looking for steadiness", tags: ["calm", "anxiety", "stress", "steady", "patience"] },
  { id: "light", label: "Need some encouragement", tags: ["hope", "confidence", "motivation", "courage", "strength"] },
  { id: "focus", label: "Ready to focus", tags: ["focus", "work", "purpose", "effort", "discipline"] },
  { id: "release", label: "Ready to let go", tags: ["rest", "sleep", "release", "quiet", "letting go"] },
];

const activityOptions = {
  morning: [
    { id: "breath", label: "A few steady breaths", detail: "Arrive before the day gets moving" },
    { id: "intention", label: "Set an intention", detail: "Choose how you want to approach today" },
    { id: "reading", label: "A reading for today", detail: "A quote selected around your mood" },
    { id: "affirmation", label: "An affirmation", detail: "A line to take with you" },
    { id: "gatha", label: "A morning gatha", detail: "A short mindful reading" },
  ],
  evening: [
    { id: "reflect", label: "Look back on today", detail: "Notice what stood out" },
    { id: "release", label: "Set a thought down", detail: "Write what you do not need to carry tonight" },
    { id: "breath", label: "Slow your breathing", detail: "Ease toward a quieter pace" },
    { id: "reading", label: "An evening reading", detail: "A quote selected around your mood" },
    { id: "affirmation", label: "A closing affirmation", detail: "A final thought for the day" },
    { id: "gatha", label: "An evening gatha", detail: "A short mindful reading" },
  ],
};

const defaults = {
  morning: { mood: "steady", energy: "steady", duration: "5", activities: ["breath", "intention", "reading", "affirmation"], soundscape: "forest" },
  evening: { mood: "steady", energy: "steady", duration: "5", activities: ["reflect", "release", "breath", "affirmation"], soundscape: "rain" },
};

const prompts = {
  morning: ["What deserves your attention today?", "What would make today feel meaningful?", "What is one thing you are looking forward to?", "How do you want to show up for yourself today?"],
  evening: ["What went better than you expected today?", "What moment would you like to remember?", "What felt difficult, and what helped you through it?", "What can wait until tomorrow?"],
};

const routineReadings = {
  morning: {
    steady: "A steady pace gives attention room to settle. Begin with the next clear step.",
    light: "A new day offers another chance to meet what matters with courage.",
    focus: "Give your attention to one meaningful thing, then let the next step follow.",
    release: "Leave yesterday where it belongs. Meet this morning with a little more space.",
  },
  evening: {
    steady: "Let the pace soften. The day does not need to be carried any further tonight.",
    light: "Notice the small moments that brought warmth or encouragement to this day.",
    focus: "You gave this day what you could. The rest can wait until tomorrow.",
    release: "Set down what is finished. Make room for a quieter evening.",
  },
};

const affirmations = {
  morning: {
    steady: "I can meet this day at a steady pace.",
    light: "There is room for a fresh start, and I can meet it with courage.",
    focus: "My attention belongs to the next meaningful step.",
    release: "I can carry forward what matters and leave the rest for another time.",
  },
  evening: {
    steady: "I can slow the pace and let this day settle.",
    light: "Even an imperfect day holds moments worth recognizing.",
    focus: "I have done what I could with the day I had.",
    release: "I do not have to solve tomorrow tonight.",
  },
};

const gathas = {
  morning: ["The morning is here,", "I arrive without rushing,", "one clear breath to begin."],
  evening: ["The day is behind me,", "what can wait may wait,", "I turn toward rest."],
};

const intentions = ["Be patient with myself", "Stay focused on what matters", "Approach today with confidence", "Be present for the next step", "Meet challenges with curiosity", "Give myself room to learn"];
const ICONS = { rain: CloudRain, ocean: Waves, river: Droplets, fire: Flame, forest: Trees };

function readPreferences() {
  if (typeof window === "undefined") return defaults;
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    const validModes = ["morning", "evening"];
    return Object.fromEntries(validModes.map((mode) => {
      const stored = saved && typeof saved === "object" && saved[mode] && typeof saved[mode] === "object"
        ? saved[mode]
        : {};
      const allowedActivities = activityOptions[mode].map((item) => item.id);
      const activities = Array.isArray(stored.activities)
        ? stored.activities.filter((id) => allowedActivities.includes(id))
        : defaults[mode].activities;
      return [mode, {
        mood: moods.some((item) => item.id === stored.mood) ? stored.mood : defaults[mode].mood,
        energy: ["low", "steady", "high"].includes(stored.energy) ? stored.energy : defaults[mode].energy,
        duration: ["2", "5", "10"].includes(String(stored.duration)) ? String(stored.duration) : defaults[mode].duration,
        activities: activities.length ? activities : defaults[mode].activities,
        soundscape: typeof stored.soundscape === "string" ? stored.soundscape : defaults[mode].soundscape,
      }];
    }));
  } catch {
    return defaults;
  }
}

function dailyPrompt(mode) {
  const day = Math.floor(Date.now() / 86400000);
  return prompts[mode][day % prompts[mode].length];
}

export default function DailyRitual() {
  const { user } = useAuth();
  const { streak, dates, recordPractice } = usePracticeConsistency();
  const [isMember, setIsMember] = useState(false);
  const [mode, setMode] = useState("morning");
  const [preferences, setPreferences] = useState(readPreferences);
  const [routineRecord, setRoutineRecord] = useState(null);
  const [routineSyncReady, setRoutineSyncReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sound, setSound] = useState(null);
  const [soundLoading, setSoundLoading] = useState(false);
  const [intention, setIntention] = useState(intentions[0]);
  const [reflection, setReflection] = useState("");
  const [completed, setCompleted] = useState([]);

  const preference = preferences[mode];
  const selectedMood = useMemo(() => moods.find((item) => item.id === preference.mood) ?? moods[0], [preference.mood]);
  const activeActivities = activityOptions[mode].filter((item) => preference.activities.includes(item.id));
  const prompt = dailyPrompt(mode);

  useEffect(() => {
    let active = true;
    if (!user) { setIsMember(false); return undefined; }
    fetchMembership(user).then((result) => { if (active) setIsMember(!!result?.isMember); }).catch(() => { if (active) setIsMember(false); });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    let active = true;
    setRoutineSyncReady(false);
    if (!user) {
      setRoutineRecord(null);
      setRoutineSyncReady(true);
      return () => { active = false; };
    }
    base44.entities.BohoWellnessRoutine.list({ sort: "-created_date", limit: 5 })
      .then((page) => {
        if (!active) return;
        const record = page?.items?.[0] ?? null;
        setRoutineRecord(record);
        if (record?.practice_preferences) {
          try {
            const savedPreferences = JSON.parse(record.practice_preferences);
            if (savedPreferences?.morning && savedPreferences?.evening) setPreferences(savedPreferences);
          } catch (error) { console.error("Could not read synced routine preferences", error); }
        }
        setRoutineSyncReady(true);
      })
      .catch((error) => {
        console.error("Could not load account routine preferences", error);
        if (active) setRoutineSyncReady(true);
      });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch { /* local storage may be unavailable */ }
  }, [preferences]);

  useEffect(() => {
    if (!user || !routineSyncReady) return undefined;
    const timer = window.setTimeout(async () => {
      const payload = {
        morning_enabled: routineRecord?.morning_enabled ?? true,
        morning_time: routineRecord?.morning_time ?? "07:00",
        evening_enabled: routineRecord?.evening_enabled ?? false,
        evening_time: routineRecord?.evening_time ?? "20:30",
        notifications_enabled: routineRecord?.notifications_enabled ?? false,
        time_zone: "America/Chicago",
        practice_preferences: JSON.stringify(preferences),
      };
      try {
        if (routineRecord?.id) {
          await base44.entities.BohoWellnessRoutine.update(routineRecord.id, payload);
        } else {
          const created = await base44.entities.BohoWellnessRoutine.create(payload);
          setRoutineRecord(created);
        }
      } catch (error) {
        console.error("Could not sync routine preferences", error);
        toast.error("Your routine is saved on this device. Account sync will retry when you make another change.");
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [user, routineSyncReady, preferences, routineRecord]);

  const updatePreference = (patch) => {
    setPreferences((current) => ({ ...current, [mode]: { ...current[mode], ...patch } }));
    setResult(null);
    setCompleted([]);
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setResult(null);
    setCompleted([]);
    setReflection("");
    setEditing(false);
  };

  const toggleActivity = (id) => {
    const current = preference.activities;
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    if (!next.length) return toast.error("Keep at least one activity in your routine.");
    updatePreference({ activities: activityOptions[mode].filter((item) => next.includes(item.id)).map((item) => item.id) });
  };

  const finishRoutine = async () => {
    const saved = await recordPractice(mode === "morning" ? "meditation" : "breathwork", Number(preference.duration));
    if (!saved) {
      toast.error("Your routine could not be added to your practice history.");
      return;
    }
    const nextStreak = Math.max(streak + (dates.includes(todayInSiteZone()) ? 0 : 1), 1);
    toast.success("Done, see you tomorrow at 7:00 AM for a new prompt. Your streak is " + nextStreak + " " + (nextStreak === 1 ? "day." : "days."));
    setResult(null);
    setCompleted([]);
    setReflection("");
  };

  const buildRitual = () => {
    // Build the routine entirely from local content. Starting a personal
    // practice should never depend on the quote API or a network response.
    setLoading(true);
    try {
      setResult({ quote: { text: routineReadings[mode][selectedMood.id], author: "ChangeGrows", theme: selectedMood.label } });
      setCompleted([]);
      setEditing(false);
    } catch (error) {
      console.error("Routine could not be prepared:", error);
      toast.error("Your routine could not be prepared. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const chooseSound = async (id) => {
    if (!isMember && id !== "rain") return;
    if (sound === id) {
      stopSoundscape();
      setSound(null);
      return;
    }
    setSoundLoading(true);
    const started = await playSoundscape(id, 0.35);
    setSoundLoading(false);
    if (started) {
      setSound(id);
      setPreferences((current) => ({ ...current, [mode]: { ...current[mode], soundscape: id } }));
    } else {
      setSound(null);
      toast.error("That sound could not start. Try another soundscape.");
    }
  };

  const durationSteps = preference.duration === "2"
    ? activeActivities.slice(0, 2)
    : preference.duration === "5"
      ? activeActivities.slice(0, 4)
      : activeActivities;
  const steps = durationSteps.length ? durationSteps : activeActivities;
  const breathCopy = preference.energy === "low"
    ? "Take three unhurried breaths. Let the next step be simple."
    : preference.energy === "high"
      ? "Take five full breaths and bring your attention to what you want to do."
      : "Take four comfortable breaths, noticing each inhale and exhale.";
  const heading = mode === "morning" ? "Your morning, your way." : "Your evening, your way.";

  return (
    <section className="bg-[#F7F7F2]">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
        <div className="max-w-3xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71816C]">YOUR PERSONAL PRACTICE</p>
          <h2 className="mt-2 font-display text-3xl font-medium leading-tight tracking-tight text-[#302D25] md:text-4xl">{heading}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-[1.8] text-[#77766D]">Build a familiar routine that feels like yours. ChangeGrows adjusts the experience to your mood, energy and available time.</p>
        </div>

        <div className="mt-7 flex max-w-xl rounded-full border border-[#DDE2D8] bg-[#EEF2E9] p-1">
          <button type="button" onClick={() => switchMode("morning")} aria-pressed={mode === "morning"} className={mode === "morning" ? "flex-1 rounded-full bg-primary px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-primary-foreground" : "flex-1 rounded-full px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground"}>Morning routine</button>
          <button type="button" onClick={() => switchMode("evening")} aria-pressed={mode === "evening"} className={mode === "evening" ? "flex-1 rounded-full bg-primary px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-primary-foreground" : "flex-1 rounded-full px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground"}>Evening routine</button>
        </div>

        <div className="mt-6 border-y border-[#E3E5DC] py-6 sm:py-7 md:py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-2xl font-light">{mode === "morning" ? "Good morning." : "Welcome back."}</p>
              <p className="mt-1 text-sm text-muted-foreground">{mode === "morning" ? "Let's choose how you want to enter the day." : "Let's make some room between today and tonight."}</p>
            </div>
            <button type="button" onClick={() => setEditing((value) => !value)} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground hover:border-primary hover:text-primary"><SlidersHorizontal className="h-3.5 w-3.5" /> {editing ? "Close settings" : "Customize my routine"}</button>
          </div>

          {editing && (
            <div className="mt-6 border-t border-border pt-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-primary">Build your sequence</p>
              <p className="mt-2 text-sm text-muted-foreground">Choose the activities you want included. Your morning and evening routines are saved separately on this device.</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {activityOptions[mode].map((item) => (
                  <button key={item.id} type="button" onClick={() => toggleActivity(item.id)} aria-pressed={preference.activities.includes(item.id)} className={preference.activities.includes(item.id) ? "flex items-start gap-3 rounded-xl border border-primary bg-primary/5 p-4 text-left" : "flex items-start gap-3 rounded-xl border border-border p-4 text-left text-muted-foreground"}>
                    <span className={preference.activities.includes(item.id) ? "mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground" : "mt-0.5 h-5 w-5 rounded-full border border-border"}>{preference.activities.includes(item.id) && <Check className="h-3 w-3" />}</span>
                    <span><span className="block text-sm text-foreground">{item.label}</span><span className="mt-1 block text-xs text-muted-foreground">{item.detail}</span></span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_0.85fr]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">How are you feeling?</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {moods.map((item) => (
                  <button key={item.id} type="button" onClick={() => updatePreference({ mood: item.id })} aria-pressed={preference.mood === item.id} className={preference.mood === item.id ? "rounded-xl border border-primary bg-primary/10 p-4 text-left text-sm text-foreground" : "rounded-xl border border-border p-4 text-left text-sm text-muted-foreground hover:border-primary/50"}>{item.label}</button>
                ))}
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Your energy</p>
                  <div className="mt-3 flex gap-2">
                    {["low", "steady", "high"].map((value) => <button key={value} type="button" onClick={() => updatePreference({ energy: value })} aria-pressed={preference.energy === value} className={preference.energy === value ? "flex-1 rounded-full bg-primary px-3 py-2.5 text-xs capitalize text-primary-foreground" : "flex-1 rounded-full border border-border px-3 py-2.5 text-xs capitalize text-muted-foreground"}>{value}</button>)}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Time you have</p>
                  <div className="mt-3 flex gap-2">
                    {[["2", "Quick"], ["5", "5 min"], ["10", "10 min"]].map(([value, label]) => <button key={value} type="button" onClick={() => updatePreference({ duration: value })} aria-pressed={preference.duration === value} className={preference.duration === value ? "flex-1 rounded-full bg-primary px-3 py-2.5 text-xs text-primary-foreground" : "flex-1 rounded-full border border-border px-3 py-2.5 text-xs text-muted-foreground"}>{label}</button>)}
                  </div>
                </div>
              </div>
              <button type="button" onClick={buildRitual} disabled={loading} className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[10px] uppercase tracking-[0.2em] text-primary-foreground disabled:opacity-50">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Preparing your routine</> : mode === "morning" ? "Start my morning" : "Start my evening"}
              </button>
              <p className="mt-3 text-xs text-muted-foreground">Your routine settings are remembered on this device. Your written reflections stay in this session and are not uploaded.</p>
            </div>

            <figure className="relative min-h-[300px] overflow-hidden rounded-2xl border border-border bg-card">
              <Image src={mode === "morning" ? IMAGERY.atmosphere[0].src : IMAGERY.atmosphere[1].src} alt={mode === "morning" ? IMAGERY.atmosphere[0].alt : IMAGERY.atmosphere[1].alt} fittingType="fill" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-7 text-white">
                <p className="font-display text-2xl font-light">{mode === "morning" ? "A moment to arrive. A direction for the day." : "A chance to reflect, release and settle."}</p>
                <p className="mt-3 text-xs text-white/80">{steps.length} activities · about {preference.duration} minutes · tailored to your energy</p>
              </figcaption>
            </figure>
          </div>
        </div>

        {result && (
          <div className="mt-8 grid gap-7 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-4">
              <div className="rounded-xl border border-[#d8cfbd] bg-[#eee9df] px-5 py-4 text-[#29382d]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7d765f]">Your routine for tomorrow, 07:00 AM</p>
                <p className="mt-2 text-sm">{steps.map((step) => step.label).join(" · ")}</p>
                <p className="mt-1 text-xs text-[#6f685b]">{preference.duration} minutes · {selectedMood.label}</p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-[10px] uppercase tracking-[0.2em] text-primary">Your routine for today</p><h3 className="mt-2 font-display text-2xl font-light">{mode === "morning" ? "A fresh start" : "A softer landing"}</h3></div>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> {preference.duration} min</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(completed.length / Math.max(steps.length, 1)) * 100}%` }} /></div>
              <p className="text-xs text-muted-foreground">{completed.length} of {steps.length} activities completed</p>

              {steps.map((step, index) => {
                const done = completed.includes(step.id);
                return (
                  <article key={step.id} className={done ? "rounded-2xl border border-primary/40 bg-primary/5 p-5 md:p-6" : "border-t border-[#E3E5DC] px-1 py-5 md:py-6"}>
                    <div className="flex items-start justify-between gap-3">
                      <div><p className="text-[10px] uppercase tracking-[0.18em] text-primary">Step {index + 1}</p><h4 className="mt-2 font-display text-xl font-light">{step.label}</h4></div>
                      <button type="button" onClick={() => setCompleted((items) => done ? items.filter((id) => id !== step.id) : [...items, step.id])} aria-label={done ? "Mark activity incomplete" : "Mark activity complete"} className={done ? "flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground" : "h-8 w-8 rounded-full border border-border"}>{done && <Check className="h-4 w-4" />}</button>
                    </div>

                    {step.id === "breath" && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{breathCopy}</p>}
                    {step.id === "intention" && <div className="mt-4"><p className="text-xs text-muted-foreground">Choose a direction for today</p><select value={intention} onChange={(event) => setIntention(event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm">{intentions.map((item) => <option key={item}>{item}</option>)}</select></div>}
                    {step.id === "reflect" && <div className="mt-4"><p className="text-sm text-muted-foreground">{prompt}</p><textarea value={reflection} onChange={(event) => setReflection(event.target.value)} rows={3} placeholder="Write a few words for yourself..." className="mt-3 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" /></div>}
                    {step.id === "release" && <div className="mt-4"><p className="text-sm text-muted-foreground">What would you like to set down for tonight?</p><textarea value={reflection} onChange={(event) => setReflection(event.target.value)} rows={3} placeholder="This stays here in your session..." className="mt-3 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" /></div>}
                    {step.id === "reading" && <div className="mt-4">{result.quote ? <><blockquote className="font-display text-xl font-light leading-relaxed">“{result.quote.text}”</blockquote><p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{result.quote.author || "Unknown"}{result.quote.theme ? " · " + result.quote.theme : ""}</p></> : <p className="text-sm text-muted-foreground">Take this moment as a fresh beginning.</p>}</div>}
                    {step.id === "affirmation" && <p className="mt-4 font-display text-xl font-light leading-relaxed">“{affirmations[mode][preference.mood]}”</p>}
                    {step.id === "gatha" && <div className="mt-4 space-y-1 font-display text-lg font-light leading-relaxed">{gathas[mode].map((line) => <p key={line}>{line}</p>)}</div>}
                  </article>
                );
              })}

              {mode === "morning" && steps.some((step) => step.id === "intention") && <p className="rounded-xl bg-primary/5 p-4 text-sm text-foreground"><Sparkles className="mr-2 inline h-4 w-4 text-primary" /> Today's intention: {intention}</p>}
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => { setResult(null); setCompleted([]); }} className="rounded-full border border-border px-5 py-3 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Back to my routine</button>
                <button type="button" onClick={finishRoutine} className="rounded-full bg-primary px-5 py-3 text-[10px] uppercase tracking-[0.16em] text-primary-foreground">Finish routine</button>
              </div>
            </div>

            <aside className="h-fit overflow-hidden rounded-3xl border border-[#DDE2D8] bg-[#EEF2E9]">
              <div className="relative h-36"><Image src={IMAGERY.atmosphere[2].src} alt={IMAGERY.atmosphere[2].alt} fittingType="fill" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" /><p className="absolute bottom-4 left-5 text-[10px] uppercase tracking-[0.22em] text-white">Make it yours</p></div>
              <div className="p-6">
                <p className="text-sm leading-relaxed text-muted-foreground">Choose a soundscape to accompany your {mode === "morning" ? "morning" : "evening"} routine.</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {SOUNDSCAPE_OPTIONS.map((option) => {
                    const Icon = ICONS[option.id];
                    const locked = !isMember && option.id !== "rain";
                    return <button key={option.id} type="button" onClick={() => chooseSound(option.id)} aria-pressed={sound === option.id} disabled={locked} className={sound === option.id ? "flex items-center gap-2 rounded-lg border border-primary bg-primary/10 p-3 text-xs text-primary" : locked ? "flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground/60" : "flex items-center gap-2 rounded-lg border border-border p-3 text-xs text-muted-foreground hover:border-primary/50"}><Icon className="h-4 w-4" />{option.label}{locked ? " · Member" : option.id === "rain" ? " · Free" : ""}</button>;
                  })}
                </div>
                {soundLoading && <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Starting soundscape</p>}
                {!isMember && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Rain is included with free access. Ocean, river, fire and forest soundscapes are Member features. <Link to="/membership" className="text-primary underline underline-offset-4">See membership</Link>.</p>}
                <p className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground">{sound ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}{sound ? "Soundscape playing" : "Sound is off"}</p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}