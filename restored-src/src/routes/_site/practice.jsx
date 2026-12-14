import { useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, Check, ChevronDown, Clock3, Lock, Pause, Play, RotateCcw, Settings2, Volume2, Wind, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { MEDITATION_DURATION_PRESETS, normalizeMeditationMinutes } from "@/lib/meditation-duration-policy.mjs";
import { fetchMembership } from "@/lib/membership";
import { SOUNDSCAPE_OPTIONS, playSingingBowl, playSoundscape, setSoundscapeVolume, stopSoundscape, unlockSoundscapeAudio } from "@/lib/soundscapes";
import usePracticeConsistency from "@/hooks/use-practice-consistency";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";
import { isOwnerAdmin } from "@/lib/owner-testing";
import {remainingByDeadline,breathPositionAt} from "@/lib/practice-timing";

export const Route = createFileRoute("/_site/practice")({
  ssr: false,
  pendingMs: 0,
  pendingComponent: PracticeLoading,
  validateSearch: search => ({ mode: ["meditate","breathe","soundscapes"].includes(search.mode) ? search.mode : undefined,bohoStart:search.bohoStart==="1"?"1":undefined,minutes:search.minutes==null?undefined:String(search.minutes).slice(0,4) }),
  head: () => ({
    meta: [
      { title: "Practice · ChangeGrows" },
      { name: "description", content: "A quiet space for meditation, breathing and sound." },
    ],
  }),
  component: PracticePage,
});

const timerChoices = MEDITATION_DURATION_PRESETS;
const practiceBackgrounds = [
  { id: "peach", name: "Peach Dunes", url: "https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/fd28c5dc8e37383faa769614817eaa29_peach-dunes.jpg" },
  { id: "sage", name: "Sage Forest", url: "https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/4518e896b72bb0a81c0f8b594dd8a8f4_sage-forest.jpg" },
  { id: "coast", name: "Blue Coast", url: "https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/d59bc221740275d273a69cdccd95467a_coastal-blue.jpg" },
  { id: "glacier", name: "Glacier", url: "https://media.base44.com/images/public/6aec669d28bff0517c66ecdb/ecc253b2533010d0b89c04bfc02bca73_glacier-blue.jpg" },
];
const patterns = [
  { id: "steady", name: "Steady", inhale: 4, hold: 0, exhale: 4, rest: 0, member: false, detail: "A calm, even rhythm." },
  { id: "box", name: "Box breathing", inhale: 4, hold: 4, exhale: 4, rest: 4, member: true, detail: "Four equal parts, one steady cycle." },
  { id: "long-exhale", name: "Longer exhale", inhale: 4, hold: 0, exhale: 6, rest: 0, member: true, detail: "A gentle rhythm with a longer exhale." },
  { id: "478", name: "4–7–8", inhale: 4, hold: 7, exhale: 8, rest: 0, member: true, detail: "A measured inhale, pause and longer exhale." },
];

function formatTime(value) {
  const minutes = Math.floor(value / 60).toString().padStart(2, "0");
  const seconds = (value % 60).toString().padStart(2, "0");
  return minutes + ":" + seconds;
}

function PracticeLoading() {
  return (
    <main className="min-h-screen bg-[#17251F] text-[#F9F6F1]" aria-label="Practice Studio" aria-busy="true">
      <WellnessNavigation />
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="h-3 w-28 animate-pulse rounded bg-white/15" />
        <div className="mt-5 h-10 w-72 max-w-full animate-pulse rounded bg-white/15" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-white/10" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="min-h-72 rounded-2xl border border-white/10 bg-white/[0.04] p-6"><div className="h-5 w-36 animate-pulse rounded bg-white/15" /><div className="mx-auto mt-12 h-36 w-36 animate-pulse rounded-full border border-white/10 bg-white/[0.06]" /><div className="mx-auto mt-8 h-11 w-40 animate-pulse rounded-full bg-white/15" /></div>
          <div className="min-h-72 rounded-2xl border border-white/10 bg-white/[0.04] p-6"><div className="h-5 w-40 animate-pulse rounded bg-white/15" /><div className="mt-8 h-4 w-full animate-pulse rounded bg-white/10" /><div className="mt-3 h-4 w-5/6 animate-pulse rounded bg-white/10" /><div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-white/10" /></div>
        </div>
      </div>
    </main>
  );
}

function PracticePage() {
  const { mode: requestedMode } = Route.useSearch();
  const { user, isLoadingAuth } = useAuth();
  const ownerAdmin = isOwnerAdmin(user);
  const [isMember, setIsMember] = useState(false);
  const [membershipLoaded, setMembershipLoaded] = useState(false);
  const [mode, setMode] = useState("meditate");
  const timerDeadlineRef=useRef(0);
  const breathStartedRef=useRef(0);
  const [soundCategory,setSoundCategory]=useState("All");
  const [soundSleepMinutes,setSoundSleepMinutes]=useState(0);
  const [soundEndsAt,setSoundEndsAt]=useState(0);
  const [soundRemaining,setSoundRemaining]=useState(0);
  const [volume,setVolume]=useState(()=>{try{const v=Number(window.localStorage.getItem("cg-practice-audio-volume"));return Number.isFinite(v)&&v>=0&&v<=1?v:0.42;}catch{return .42;}});
  const [selectedBackground, setSelectedBackground] = useState("original");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef=useRef(null);
  useEffect(()=>{
    if(!settingsOpen)return;
    const previous=document.activeElement;
    const dialog=settingsRef.current;
    if(!dialog)return;
    const focusable=()=>Array.from(dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')).filter(el=>el.getClientRects().length);
    (focusable()[0]||dialog).focus();
    const handleKey=e=>{
      if(e.key==="Escape"){e.preventDefault();setSettingsOpen(false);return;}
      if(e.key!=="Tab")return;
      const items=focusable(),first=items[0],last=items.at(-1);
      if(!first){e.preventDefault();dialog.focus();return;}
      if(e.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){e.preventDefault();first.focus();}
    };
    document.addEventListener("keydown",handleKey);
    return()=>{document.removeEventListener("keydown",handleKey);if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();};
  },[settingsOpen]);
  const [minutes, setMinutes] = useState(() => {
    try {
      const saved = Number(window.localStorage.getItem("cg-practice-last-duration"));
      return normalizeMeditationMinutes(saved) ?? 2;
    } catch { return 2; }
  });
  const [remaining, setRemaining] = useState(() => {
    try {
      const saved = Number(window.localStorage.getItem("cg-practice-last-duration"));
      return (timerChoices.includes(saved) ? saved : 2) * 60;
    } catch { return 120; }
  });
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerWasStarted, setTimerWasStarted] = useState(false);
  const [closingBellPlayed, setClosingBellPlayed] = useState(false);
  const [timerSound, setTimerSound] = useState("none");
  const [soundLoading, setSoundLoading] = useState(false);
  const [showAudioTip, setShowAudioTip] = useState(false);
  const [audioTipDismissed, setAudioTipDismissed] = useState(false);
  const [audioTipPreferenceLoaded, setAudioTipPreferenceLoaded] = useState(false);
  const [practicePreference, setPracticePreference] = useState(null);
  const [selectedPattern, setSelectedPattern] = useState("steady");
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState("Inhale");
  const [phaseRemaining, setPhaseRemaining] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);
  const [startBowl, setStartBowl] = useState("bronze");
  const [endBowl, setEndBowl] = useState("bronze");
  const [prepSeconds, setPrepSeconds] = useState(0);
  const [preparing, setPreparing] = useState(false);
  const [prepRemaining, setPrepRemaining] = useState(0);
  const [consistencyExpanded, setConsistencyExpanded] = useState(false);
  const [consistencyDisplay, setConsistencyDisplay] = useState(() => {
    try { return window.localStorage.getItem("cg-practice-consistency-display") || "show"; } catch { return "show"; }
  });
  const { loading: consistencyLoading, recordPractice, score, activeDays, daysSinceStart, streak } = usePracticeConsistency();
  const pattern = useMemo(() => patterns.find((item) => item.id === selectedPattern) ?? patterns[0], [selectedPattern]);
  const sequence = useMemo(() => [
    ["Inhale", pattern.inhale],
    ...(pattern.hold ? [["Hold", pattern.hold]] : []),
    ["Exhale", pattern.exhale],
    ...(pattern.rest ? [["Rest", pattern.rest]] : []),
  ], [pattern]);
  const timerProgress = minutes > 0 ? remaining / (minutes * 60) : 0;
  const phaseDuration = sequence.find(([name]) => name === phase)?.[1] ?? pattern.inhale;
  const breathScale = phase === "Inhale" ? 1 : phase === "Hold" ? 1 : phase === "Exhale" ? 0.72 : 0.72;

  useEffect(()=>{
    if(!requestedMode||timerRunning||breathing||preparing)return;
    setMode(requestedMode);
  },[requestedMode,timerRunning,breathing,preparing]);
  useEffect(()=>{
    setSoundscapeVolume(volume);
    try{window.localStorage.setItem("cg-practice-audio-volume",String(volume));}catch{/* audio preference stays in this visit */}
  },[volume]);
  useEffect(()=>{
    if(!soundEndsAt)return undefined;
    const tick=()=>{
      const seconds=Math.max(0,Math.ceil((soundEndsAt-Date.now())/1000));
      setSoundRemaining(seconds);
      if(seconds===0){stopSoundscape(4);setTimerSound("none");setSoundEndsAt(0);}
    };
    tick();
    const timer=window.setInterval(tick,1000);
    window.addEventListener("focus",tick);
    return()=>{window.clearInterval(timer);window.removeEventListener("focus",tick);};
  },[soundEndsAt]);
  useEffect(() => {
    try { window.localStorage.setItem("cg-practice-consistency-display", consistencyDisplay); } catch { /* Keep the current session usable if storage is unavailable. */ }
  }, [consistencyDisplay]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("bohoStart") !== "1" || !membershipLoaded) return;
    const requested = Number(params.get("minutes") || 2);
    const requestedDuration = normalizeMeditationMinutes(requested) ?? 2;
    const duration = requestedDuration;
    setMode("meditate");
    setMinutes(duration);
    setRemaining(duration * 60);
    setTimerWasStarted(true);
    timerDeadlineRef.current=Date.now()+duration*60000;
    setTimerRunning(true);
    params.delete("bohoStart");
    params.delete("minutes");
    const query = params.toString();
    window.history.replaceState({}, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
  }, [membershipLoaded, isMember]);

  useEffect(() => {
    if (!membershipLoaded || !isMember) { setSelectedBackground("original"); return; }
    try {
      const saved = window.localStorage.getItem("cg-practice-background");
      if (saved === "original" || practiceBackgrounds.some((item) => item.id === saved)) setSelectedBackground(saved);
    } catch { setSelectedBackground("original"); }
  }, [membershipLoaded, isMember]);

  const chooseBackground = (id) => {
    if (!isMember) return;
    setSelectedBackground(id);
    try { window.localStorage.setItem("cg-practice-background", id); } catch { /* Keep the selection for this visit. */ }
  };

  const activeBackground = isMember ? practiceBackgrounds.find((item) => item.id === selectedBackground) : null;

  useEffect(() => {
    if (isLoadingAuth) return undefined;
    let active = true;
    setAudioTipPreferenceLoaded(false);
    (async () => {
      if (user?.id) {
        try {
          const page = await base44.entities.PracticePreference.list({ limit: 1 });
          const preference = page?.items?.[0] ?? null;
          if (active) {
            setPracticePreference(preference);
            setAudioTipDismissed(!!preference?.sound_check_seen);
          }
        } catch (error) {
          console.error("Could not load practice preferences", error);
          if (active) {
            setPracticePreference(null);
            try { setAudioTipDismissed(window.localStorage.getItem(`cg-practice-audio-tip-dismissed:${user.id}`) === "true"); } catch { setAudioTipDismissed(false); }
          }
        }
      } else {
        setPracticePreference(null);
        try { if (active) setAudioTipDismissed(window.localStorage.getItem("cg-practice-audio-tip-dismissed:guest") === "true"); } catch { if (active) setAudioTipDismissed(false); }
      }
      if (active) setAudioTipPreferenceLoaded(true);
    })();
    return () => { active = false; };
  }, [user?.id, isLoadingAuth]);

  useEffect(() => {
    let active = true;
    setIsMember(false);
    setMembershipLoaded(false);
    if (!user) { setMembershipLoaded(true); return; }
    if (ownerAdmin) { setIsMember(true); setMembershipLoaded(true); return; }
    let sequence = 0;
    const refresh = () => {
      const request = ++sequence;
      fetchMembership(user).then(result => { if (active && request === sequence) setIsMember(!!result?.isMember); })
        .catch(() => { if (active && request === sequence) setIsMember(false); })
        .finally(() => { if (active && request === sequence) setMembershipLoaded(true); });
    };
    refresh();
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 60000);
    return () => { active = false; window.removeEventListener("focus", refresh); window.clearInterval(interval); };
  }, [user, ownerAdmin]);



  useEffect(() => {
    if (!timerRunning) return undefined;
    const tick=()=>{
      const next=remainingByDeadline(timerDeadlineRef.current);
      setRemaining(next);
      if(next===0){setTimerRunning(false);timerDeadlineRef.current=0;}
    };
    tick();
    const id=window.setInterval(tick,350);
    window.addEventListener("focus",tick);
    window.addEventListener("visibilitychange",tick);
    return()=>{window.clearInterval(id);window.removeEventListener("focus",tick);window.removeEventListener("visibilitychange",tick);};
  },[timerRunning]);

  useEffect(() => {
    if (!timerWasStarted || remaining>4 || remaining<=0 || closingBellPlayed) return;
    setClosingBellPlayed(true);
    // Let the closing bowl lead the final moments while the ambience gently fades away.
    stopSoundscape(4);
    if (endBowl !== "none") playSingingBowl(endBowl);
  }, [timerWasStarted, remaining, closingBellPlayed, endBowl]);

  useEffect(() => {
    if (!timerWasStarted || remaining !== 0) return;
    setTimerWasStarted(false);
    stopSoundscape(2.5);
    recordPractice("meditation", minutes);
  }, [timerWasStarted, remaining, minutes, recordPractice]);

  useEffect(() => {
    if (!preparing) return undefined;
    const id = window.setInterval(() => setPrepRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(id);
  }, [preparing]);

  useEffect(() => {
    if (!preparing || mode !== "meditate" || prepRemaining !== 0) return;
    setPreparing(false);
    beginMeditation(true);
  }, [preparing, prepRemaining, mode]);

  useEffect(() => {
    if (!breathing) return undefined;
    const tick=()=>{
      const elapsed=Math.max(0,Math.floor((Date.now()-breathStartedRef.current)/1000));
      const current=breathPositionAt(sequence,elapsed);
      setPhase(current.phase);setPhaseRemaining(current.remaining);setBreathCycles(current.cycles);
    };
    tick();
    const id=window.setInterval(tick,350);
    window.addEventListener("focus",tick);
    window.addEventListener("visibilitychange",tick);
    return()=>{window.clearInterval(id);window.removeEventListener("focus",tick);window.removeEventListener("visibilitychange",tick);};
  },[breathing,sequence]);

  useEffect(() => {
    if (!preparing || mode !== "breathe") return;
    if (prepRemaining === 0) {
      setPreparing(false);
      beginBreathing();
    }
  }, [preparing, prepRemaining, mode]);

  const setDuration = (value) => {
    if (normalizeMeditationMinutes(value) === null) return;
    setMinutes(value);
    timerDeadlineRef.current=0;
    setRemaining(value * 60);
    try { window.localStorage.setItem("cg-practice-last-duration", String(value)); } catch { /* Keep the selected duration for this visit. */ }
    setTimerRunning(false);
    setTimerWasStarted(false);
    setClosingBellPlayed(false);
    stopSoundscape(2.5);
  };

  const resetTimer = () => {
    setPreparing(false);
    timerDeadlineRef.current=0;
    setTimerRunning(false);
    setTimerWasStarted(false);
    setClosingBellPlayed(false);
    setRemaining(minutes * 60);
    stopSoundscape(2.5);
  };

  const revealAudioTip = async (hasAudio) => {
    if (!hasAudio || !audioTipPreferenceLoaded || audioTipDismissed) return;
    setShowAudioTip(true);
    setAudioTipDismissed(true);
    if (user?.id) {
      try {
        if (practicePreference?.id) {
          await base44.entities.PracticePreference.update(practicePreference.id, { sound_check_seen: true });
        } else {
          const created = await base44.entities.PracticePreference.create({ sound_check_seen: true });
          setPracticePreference(created);
        }
      } catch (error) {
        console.error("Could not save sound check preference", error);
        try { window.localStorage.setItem(`cg-practice-audio-tip-dismissed:${user.id}`, "true"); } catch { /* The reminder stays dismissed for this visit. */ }
      }
    } else {
      try { window.localStorage.setItem("cg-practice-audio-tip-dismissed:guest", "true"); } catch { /* The reminder stays dismissed for this visit. */ }
    }
  };

  const dismissAudioTip = () => setShowAudioTip(false);

  const beginMeditation = async (playOpeningBowl = false) => {
    revealAudioTip(timerSound !== "none" || (playOpeningBowl && startBowl !== "none") || endBowl !== "none");
    if (playOpeningBowl && startBowl !== "none") playSingingBowl(startBowl);
    if (timerSound !== "none") {
      setSoundLoading(true);
      const started = await playSoundscape(timerSound, volume);
      setSoundLoading(false);
      if (!started) setTimerSound("none");
    }
    setTimerWasStarted(true);
    timerDeadlineRef.current=Date.now()+remaining*1000;
    setTimerRunning(true);
  };

  const handleMeditationStart = () => {
    if (soundLoading) return;
    unlockSoundscapeAudio();
    if (preparing) { setPreparing(false); setPrepRemaining(prepSeconds); return; }
    if (timerRunning) { setRemaining(remainingByDeadline(timerDeadlineRef.current));timerDeadlineRef.current=0;setTimerRunning(false); stopSoundscape(2.5); return; }
    if (remaining === 0) {
      setRemaining(minutes * 60);
      setClosingBellPlayed(false);
    }
    if (timerWasStarted) { beginMeditation(false); return; }
    if (prepSeconds > 0) { setPrepRemaining(prepSeconds); setPreparing(true); }
    else beginMeditation(true);
  };

  const beginBreathing = async () => {
    revealAudioTip(timerSound !== "none");
    setPhase("Inhale");
    setPhaseRemaining(pattern.inhale);
    setBreathCycles(0);
    breathStartedRef.current=Date.now();
    setBreathing(true);
    if (timerSound !== "none") {
      setSoundLoading(true);
      const started = await playSoundscape(timerSound, volume);
      setSoundLoading(false);
      if (!started) setTimerSound("none");
    }
  };

  const handleBreathing = () => {
    if (breathing) {
      if (breathCycles > 0) recordPractice("breathwork", 0);
      setBreathing(false);
      stopSoundscape(2.5);
      return;
    }
    if (preparing) { setPreparing(false); return; }
    unlockSoundscapeAudio();
    if (prepSeconds > 0) { setPrepRemaining(prepSeconds); setPreparing(true); }
    else beginBreathing();
  };

  const chooseTimerSound = (id) => {
    if (!isMember && id !== "none" && id !== "rain") return;
    setTimerSound(id);
    if (id === "none"){stopSoundscape(2.5);setSoundEndsAt(0);}
  };

  const chooseStandaloneSoundscape = async (id) => {
    if (!isMember && id !== "rain") return;
    unlockSoundscapeAudio();
    if (id === "none") {
      stopSoundscape(1.5);
      setTimerSound("none");
      setSoundEndsAt(0);
      return;
    }
    setSoundLoading(true);
    const started = await playSoundscape(id, volume);
    setSoundLoading(false);
    if (started) {
      setTimerSound(id);
      setSoundEndsAt(soundSleepMinutes?Date.now()+soundSleepMinutes*60000:0);
      revealAudioTip(true);
    }
  };

  const displayedSoundscapes=SOUNDSCAPE_OPTIONS.filter(option=>soundCategory==="All"||option.category===soundCategory);
  const changeSoundSleepMinutes=value=>{
    setSoundSleepMinutes(value);
    if(timerSound!=="none"&&mode==="soundscapes")setSoundEndsAt(value?Date.now()+value*60000:0);
  };
  const bowlOptions = [
    ["none", "No bowl"], ["bronze", "Warm bronze"], ["deep", "Deep tone"], ["crystal", "Crystal tone"], ["clear", "Clear tone"],
  ];

  return (
    <>
      <WellnessNavigation />
      {showAudioTip && (
        <div className="fixed bottom-5 right-4 z-[140] w-[calc(100%-2rem)] max-w-sm sm:bottom-7 sm:right-7" role="status" aria-live="polite">
          <div className="relative flex gap-3 rounded-2xl border border-[#D8CBB7] bg-[#F9F6F1] p-4 pr-12 text-[#22352C] shadow-[0_18px_55px_rgba(12,28,20,0.28)]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EBDD] text-[#436B53]"><Volume2 className="h-5 w-5" /></div>
            <div className="min-w-0"><p className="text-sm font-semibold tracking-tight">A quick sound check</p><p className="mt-1 text-sm leading-5 text-[#5D695F]">For your soundscape and bells, make sure Silent Mode is off on your iPhone and your volume is turned up. Your practice will continue even if audio is muted.</p></div>
            <button type="button" onClick={dismissAudioTip} aria-label="Dismiss sound reminder" className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full text-[#647064] transition hover:bg-[#EDE9E0] hover:text-[#22352C]"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}
      <div className="bg-[#22352C] text-[#F9F6F1]">
        <section className="relative isolate flex min-h-[calc(100dvh-80px)] flex-col overflow-hidden bg-[#22352C] text-[#F9F6F1]">
          {activeBackground && <div className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat" aria-hidden="true" style={{ backgroundImage: `url("${activeBackground.url}")` }} />}
          {activeBackground && <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#17251F]/50 via-[#17251F]/40 to-[#17251F]/55" aria-hidden="true" />}
          {selectedBackground === "original" && <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden="true">
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#74856B]/20 blur-3xl" />
            <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-[#C5A77B]/10 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(249,246,241,0.07),transparent_58%)]" />
          </div>}
          <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-12 pt-8 sm:px-8 md:pt-10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-[#D7CBB6]">A little space to yourself</p>
                <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-[#F9F6F1] sm:text-4xl">Practice</h1>
              </div>
              <button type="button" onClick={() => setSettingsOpen(true)} className="inline-flex h-11 items-center gap-2 border border-white/20 bg-white/5 px-4 text-sm text-[#F9F6F1] transition hover:bg-white/10" aria-label="Open practice settings">
                <Settings2 className="h-4 w-4" /><span className="hidden sm:inline">Settings</span>
              </button>
            </div>

            <div className="mx-auto mt-8 flex w-full max-w-lg items-center rounded-full border border-white/15 bg-[#1D382B]/75 p-1">
              <button type="button" onClick={() => { if (!timerRunning && !breathing && !preparing) setMode("meditate"); }} aria-pressed={mode === "meditate"} className={`flex-1 rounded-[999px] px-3 py-2.5 text-sm font-medium transition ${mode === "meditate" ? "bg-[#4A6B50] text-white shadow-inner" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>Meditation</button>
              <button type="button" onClick={() => { if (!timerRunning && !breathing && !preparing) setMode("breathe"); }} aria-pressed={mode === "breathe"} className={`flex-1 rounded-[999px] px-3 py-2.5 text-sm font-medium transition ${mode === "breathe" ? "bg-[#4A6B50] text-white shadow-inner" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>Breathwork</button>
              <button type="button" onClick={() => { if (!timerRunning && !breathing && !preparing) setMode("soundscapes"); }} aria-pressed={mode === "soundscapes"} className={`flex-1 rounded-[999px] px-3 py-2.5 text-sm font-medium transition ${mode === "soundscapes" ? "bg-[#4A6B50] text-white shadow-inner" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>Soundscapes</button>
            </div>

            <div className="mx-auto mt-5 w-full max-w-2xl">
              <div className="mb-2 flex items-center justify-between gap-3"><p className="text-xs font-medium tracking-wide text-white/80">Background</p><span className="text-[10px] text-white/60">{isMember ? "Choose your scene" : "Member backgrounds"}</span></div>
              <div className="flex gap-2.5 overflow-x-auto pb-2 [scrollbar-width:thin]">
                <button type="button" onClick={() => chooseBackground("original")} aria-pressed={selectedBackground === "original"} className={`w-[76px] shrink-0 overflow-hidden rounded-xl border text-left transition ${selectedBackground === "original" ? "border-[#F1EBDD] ring-1 ring-[#F1EBDD]" : "border-white/25"}`}>
                  <span className="block h-12 bg-[radial-gradient(circle_at_50%_40%,#496453,#22352C_75%)]" /><span className="block bg-[#17251F]/80 px-2 py-1.5 text-[10px] text-white">Original</span>
                </button>
                {practiceBackgrounds.map((item) => {
                  const locked = !isMember;
                  const tile = <><span className="relative block h-12 bg-cover bg-center" style={{ backgroundImage: `url("${item.url}")` }}>{locked && <span className="absolute inset-0 flex items-center justify-center bg-[#17251F]/35"><Lock className="h-4 w-4 text-white drop-shadow" /></span>}</span><span className="block bg-[#17251F]/80 px-2 py-1.5 text-[10px] text-white">{item.name}{locked ? " · Member" : ""}</span></>;
                  return locked ? <Link key={item.id} to="/membership" aria-label={`${item.name}, Member background. View membership`} className="w-[94px] shrink-0 overflow-hidden rounded-xl border border-white/25 text-left opacity-90 transition hover:opacity-100">{tile}</Link> : <button key={item.id} type="button" onClick={() => chooseBackground(item.id)} aria-pressed={selectedBackground === item.id} className={`w-[94px] shrink-0 overflow-hidden rounded-xl border text-left transition ${selectedBackground === item.id ? "border-[#F1EBDD] ring-1 ring-[#F1EBDD]" : "border-white/25 hover:border-white/60"}`}>{tile}</button>;
                })}
              </div>
            </div>

            {mode === "soundscapes" ? (
              <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center py-10">
                <div className="text-center">
                  <p className="text-xs tracking-[0.16em] text-[#D7CBB6]">LISTEN AND UNWIND</p>
                  <h2 className="mt-2 font-display text-3xl font-medium text-[#F9F6F1] sm:text-4xl">Choose a soundscape</h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/70">Let a little nature accompany your quiet moment. Your sound will continue as you explore Practice.</p>
                </div>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-2" aria-label="Soundscape categories">
                  {["All","Nature","Sleep","Focus"].map(category=><button key={category} type="button" aria-pressed={soundCategory===category} onClick={()=>setSoundCategory(category)} className={`rounded-md border px-4 py-2 text-xs transition ${soundCategory===category?"border-[#D8C6A5] bg-white/15 text-white":"border-white/20 text-white/70 hover:bg-white/10"}`}>{category}</button>)}
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => chooseStandaloneSoundscape("none")} className={`flex min-h-20 items-center justify-between rounded-xl border px-5 py-4 text-left transition ${timerSound === "none" ? "border-[#D8C6A5]/70 bg-white/10" : "border-white/15 bg-white/[0.04] hover:bg-white/[0.08]"}`}>
                    <span><span className="block text-sm font-medium text-[#F9F6F1]">Silence</span><span className="mt-1 block text-xs text-white/55">Turn the sound off</span></span>
                    {timerSound === "none" ? <Check className="h-5 w-5 text-[#D8C6A5]" /> : <Volume2 className="h-5 w-5 text-white/55" />}
                  </button>
                  {displayedSoundscapes.map((option) => (
                    <button key={option.id} type="button" disabled={soundLoading || !isMember && option.id !== "rain"} onClick={() => chooseStandaloneSoundscape(option.id)} aria-pressed={timerSound === option.id} className={`flex min-h-20 items-center justify-between rounded-xl border px-5 py-4 text-left transition disabled:opacity-45 ${timerSound === option.id ? "border-[#D8C6A5]/70 bg-white/10" : "border-white/15 bg-white/[0.04] hover:bg-white/[0.08]"}`}>
                      <span><span className="block text-sm font-medium text-[#F9F6F1]">{option.label}{!isMember && option.id !== "rain" ? " · Member" : ""}</span><span className="mt-1 block text-xs text-white/55">{soundLoading && timerSound === option.id ? "Loading…" : option.detail}</span></span>
                      {timerSound === option.id ? <Check className="h-5 w-5 text-[#D8C6A5]" /> : <Play className="h-5 w-5 text-white/55" />}
                    </button>
                  ))}
                </div>
                <div className="mt-8 grid gap-5 border-t border-white/15 pt-6 sm:grid-cols-2">
                  <label className="block text-sm text-white/85">Volume
                    <input type="range" min="0" max="100" step="1" value={Math.round(volume*100)} onChange={event=>setVolume(Number(event.target.value)/100)} aria-label="Soundscape volume" className="mt-4 w-full accent-[#D8C6A5]"/>
                    <span className="mt-1 block text-xs text-white/55">{Math.round(volume*100)}%</span>
                  </label>
                  <label className="block text-sm text-white/85">Sleep timer
                    <select value={soundSleepMinutes} onChange={event=>changeSoundSleepMinutes(Number(event.target.value))} className="mt-3 block h-11 w-full rounded-md border border-white/25 bg-[#2A4536] px-3 text-sm text-white">
                      <option value={0}>Off · Play until stopped</option><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={60}>60 minutes</option>
                    </select>
                    {soundEndsAt>0&&<span className="mt-1 block text-xs text-white/60">Stops in {formatTime(soundRemaining)}</span>}
                  </label>
                </div>
                {!isMember && <p className="mt-5 text-center text-xs text-white/55">Rain is free. <Link to="/membership" className="text-[#D8C6A5] underline underline-offset-4">Membership details</Link>.</p>}
              </div>
            ) : mode === "meditate" ? (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D8C6A5]/30 bg-white/[0.06] px-3 py-1.5 text-[11px] text-[#E7DDC9]">
                  <span aria-hidden="true">✦</span>
                  {consistencyLoading ? "Loading streak" : streak > 0 ? `${streak} day practice streak` : "Your streak starts with one practice"}
                </div>
                <div className="relative mt-5 flex h-48 w-48 items-center justify-center sm:mt-8 sm:h-64 sm:w-64">
                  <svg viewBox="0 0 280 280" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                    <circle cx="140" cy="140" r="126" fill="none" stroke="rgba(249,246,241,0.13)" strokeWidth="2" />
                    <circle cx="140" cy="140" r="126" fill="none" stroke="#D8C6A5" strokeWidth="3" strokeLinecap="round" strokeDasharray={791.68} strokeDashoffset={791.68 * (1 - (1 - timerProgress))} className="transition-[stroke-dashoffset] motion-reduce:transition-none duration-700" />
                  </svg>
                  <div className="absolute inset-5 rounded-full border border-white/10 bg-[radial-gradient(circle,rgba(249,246,241,0.11),rgba(249,246,241,0.015)_68%)] shadow-[0_0_80px_rgba(216,198,165,0.08)]" />
                  <div className="relative flex h-full w-full items-center justify-center text-center">
                    <p className="font-display text-4xl font-light tabular-nums tracking-tight text-[#F9F6F1] sm:text-6xl">{preparing ? prepRemaining : formatTime(remaining)}</p>
                  </div>
                </div>
                <div className="mt-9 flex items-center justify-center gap-4">
                  <button type="button" onClick={handleMeditationStart} disabled={soundLoading} className="inline-flex h-14 min-w-44 items-center justify-center gap-3 rounded-full bg-[#F1EBDD] px-8 text-base font-medium text-[#22352C] transition hover:bg-white disabled:opacity-60">
                    {preparing ? <><Pause className="h-4 w-4" /> Cancel</> : timerRunning ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> {timerWasStarted ? "Resume" : remaining === 0 ? "Begin again" : "Begin"}</>}
                  </button>
                  <button type="button" onClick={resetTimer} aria-label="Reset timer" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white/75 transition hover:bg-white/10"><RotateCcw className="h-4 w-4" /></button>
                </div>
                <div className="mt-8 flex items-center gap-2 text-sm text-white/55">
                  <Volume2 className="h-4 w-4" />
                  <span>{timerSound === "none" ? "Silence" : SOUNDSCAPE_OPTIONS.find((item) => item.id === timerSound)?.label}</span>
                  <span className="text-white/30">·</span><button type="button" onClick={() => setSettingsOpen(true)} className="underline decoration-white/30 underline-offset-4 hover:text-white">Adjust</button>
                </div>
                {remaining === 0 && !timerRunning && !preparing && (
                  <p role="status" className="mt-6 text-sm text-[#D8C6A5]">Session complete</p>
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <p className="text-xs tracking-[0.16em] text-[#D7CBB6]">{preparing ? "SETTLING IN" : breathing ? "FOLLOW YOUR BREATH" : "FIND A COMFORTABLE RHYTHM"}</p>
                <div className="relative mt-5 flex h-52 w-52 items-center justify-center sm:mt-8 sm:h-72 sm:w-72">
                  <div className="absolute inset-0 rounded-full border border-white/10" />
                  <div className="absolute inset-7 rounded-full border border-white/10" />
                  <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-[#D8C6A5]/45 bg-[radial-gradient(circle_at_35%_30%,rgba(216,198,165,0.42),rgba(116,133,107,0.28)_52%,rgba(249,246,241,0.06)_100%)] shadow-[0_0_70px_rgba(216,198,165,0.13)] transition-transform motion-reduce:transition-none motion-reduce:!transform-none ease-in-out sm:h-52 sm:w-52" style={{ transform: `scale(${breathing ? breathScale : 0.82})`, transitionDuration: `${phaseDuration}s` }}>
                    <div className="text-center">
                      <p className="font-display text-2xl font-medium text-[#F9F6F1] sm:text-3xl">{preparing ? prepRemaining : breathing ? phase : "Breathe"}</p><span className="sr-only" role="status">{preparing?"Get ready":breathing?phase:""}</span>
                      <p className="mt-1 font-display text-3xl font-light tabular-nums text-[#F9F6F1] sm:mt-2 sm:text-4xl">{breathing ? phaseRemaining : ""}</p>
                    </div>
                  </div>
                </div>
                <p className="mt-5 text-sm text-white/80 sm:text-base">{breathing ? `${breathCycles} ${breathCycles === 1 ? "cycle" : "cycles"} completed` : pattern.detail}</p>
                <button type="button" onClick={handleBreathing} disabled={soundLoading} className="mt-8 inline-flex h-14 min-w-44 items-center justify-center gap-3 rounded-full bg-[#F1EBDD] px-8 text-base font-medium text-[#22352C] transition hover:bg-white disabled:opacity-60">
                  {preparing ? "Cancel" : breathing ? "End practice" : <><Play className="h-4 w-4" /> Begin</>}
                </button>
                <div className="mt-7 flex items-center gap-2 text-sm text-white/55">
                  <Wind className="h-4 w-4" /><span>{pattern.name}</span><span className="text-white/30">·</span><button type="button" onClick={() => setSettingsOpen(true)} className="underline decoration-white/30 underline-offset-4 hover:text-white">Adjust</button>
                </div>
              </div>
            )}
          </div>
        </section>

        {settingsOpen && (
          <div className="fixed inset-0 z-[120] flex items-end justify-center bg-[#15241D]/65 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSettingsOpen(false); }}>
            <section ref={settingsRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="practice-settings-title" className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-[#F9F6F1] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-[#22352C] shadow-2xl sm:rounded-2xl sm:p-7">
              <div className="flex items-center justify-between border-b border-[#ded8ce] pb-4">
                <div><p className="text-xs text-[#526453]">MAKE IT YOURS</p><h2 id="practice-settings-title" className="mt-1 font-display text-2xl">Practice settings</h2></div>
                <button type="button" onClick={() => setSettingsOpen(false)} aria-label="Close settings" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#eee9df]"><X className="h-5 w-5" /></button>
              </div>

              {mode === "meditate" ? (
                <div className="mt-6">
                  <p className="text-sm font-medium">Session length</p>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {timerChoices.map((value) => <button key={value} type="button" disabled={timerRunning || preparing} aria-pressed={minutes===value} aria-label={value+" minute meditation"} onClick={() => setDuration(value)} className={`h-11 border text-sm transition ${minutes === value ? "border-[#436B53] bg-[#E5EBDD] font-semibold text-[#22352C]" : "border-[#ded8ce] bg-white text-[#59665B] hover:border-[#8C9A83]"} disabled:opacity-40`}>{value}m</button>)}
                  </div>
                  <label htmlFor="practice-custom-duration" className="mt-4 block text-sm font-medium">Custom minutes</label>
                  <input id="practice-custom-duration" type="number" min="1" max="1440" step="1" inputMode="numeric" value={minutes} disabled={timerRunning || preparing} onChange={event=>setDuration(Number(event.target.value))} className="mt-2 h-11 w-full border border-[#ded8ce] bg-white px-3 text-sm text-[#22352C] disabled:opacity-40" />
                  <p className="mt-2 text-xs text-[#5D695F]">All timer lengths are free. Choose a preset or enter your own duration.</p>
                </div>
              ) : (
                <div className="mt-6">
                  <p className="text-sm font-medium">Breathing pattern</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {patterns.map((item) => <button key={item.id} type="button" disabled={!isMember && item.member || breathing || preparing} aria-pressed={selectedPattern===item.id} onClick={() => { setSelectedPattern(item.id); setPhase("Inhale"); setPhaseRemaining(item.inhale); }} className={`border p-3 text-left transition ${selectedPattern === item.id ? "border-[#436B53] bg-[#E5EBDD]" : "border-[#ded8ce] bg-white hover:border-[#8C9A83]"} disabled:opacity-40`}><span className="block text-sm font-medium">{item.name}{item.member && !isMember ? " · Member" : ""}</span><span className="mt-1 block text-xs text-[#5D695F]">{item.detail}</span></button>)}
                  </div>
                </div>
              )}

              <div className="mt-6 border-t border-[#ded8ce] pt-5">
                <p className="text-sm font-medium">Soundscape</p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <button type="button" onClick={() => chooseTimerSound("none")} className={`h-10 border text-sm ${timerSound === "none" ? "border-[#436B53] bg-[#E5EBDD]" : "border-[#ded8ce] bg-white"}`}>Silence</button>
                  {SOUNDSCAPE_OPTIONS.map((option) => <button key={option.id} type="button" disabled={!isMember && option.id !== "rain" || timerRunning || breathing || preparing} onClick={() => chooseTimerSound(option.id)} className={`h-10 border px-2 text-sm ${timerSound === option.id ? "border-[#436B53] bg-[#E5EBDD]" : "border-[#ded8ce] bg-white"} disabled:opacity-40`}>{option.label}{!isMember && option.id !== "rain" ? " ·" : ""}</button>)}
                </div>
              </div>

              <div className="mt-6 border-t border-[#ded8ce] pt-5">
                <label htmlFor="practice-volume-setting" className="text-sm font-medium">Sound volume</label>
                <input id="practice-volume-setting" type="range" min="0" max="100" value={Math.round(volume*100)} onChange={event=>setVolume(Number(event.target.value)/100)} className="mt-3 w-full accent-[#436B53]"/>
              </div>
              <div className="mt-6 grid gap-4 border-t border-[#ded8ce] pt-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium" htmlFor="prep-setting">Preparation</label>
                  <select id="prep-setting" value={prepSeconds} disabled={timerRunning || breathing || preparing} onChange={(event) => setPrepSeconds(Number(event.target.value))} className="mt-2 h-11 w-full border border-[#ded8ce] bg-white px-3 text-sm"><option value={0}>Start right away</option><option value={5}>5 second pause</option><option value={10}>10 second pause</option></select>
                </div>
                {mode === "meditate" && <>
                  <div><label className="text-sm font-medium" htmlFor="opening-bowl">Opening bowl</label><select id="opening-bowl" value={startBowl} disabled={timerRunning || preparing} onChange={(event) => setStartBowl(event.target.value)} className="mt-2 h-11 w-full border border-[#ded8ce] bg-white px-3 text-sm">{bowlOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
                  <div><label className="text-sm font-medium" htmlFor="closing-bowl">Closing bowl</label><select id="closing-bowl" value={endBowl} disabled={timerRunning || preparing} onChange={(event) => setEndBowl(event.target.value)} className="mt-2 h-11 w-full border border-[#ded8ce] bg-white px-3 text-sm">{bowlOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
                </>}
              </div>
              {!isMember && <p className="mt-5 text-xs leading-relaxed text-[#5D695F]">Free access includes the meditation timer at every duration, steady breathing and rain. <Link to="/membership" className="text-[#436B53] underline underline-offset-4">Membership details</Link>.</p>}
              <button type="button" onClick={() => setSettingsOpen(false)} className="mt-6 h-12 w-full bg-[#22352C] text-sm font-medium text-[#F9F6F1] transition hover:bg-[#436B53]">Done</button>
            </section>
          </div>
        )}

        <section className="mx-auto max-w-5xl px-5 py-8 text-[#F9F6F1] sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-4">
            <div><p className="text-xs text-[#D7CBB6]">YOUR PRACTICE</p><h2 className="mt-1 font-display text-2xl">A record of showing up</h2></div>
            <button type="button" onClick={() => setConsistencyExpanded((value) => !value)} aria-expanded={consistencyExpanded} className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"><span>{consistencyLoading ? "…" : consistencyDisplay === "hide" ? "Progress hidden" : consistencyDisplay === "blur" ? "Progress blurred" : `${score}% consistency`}</span><ChevronDown className={`h-4 w-4 transition-transform ${consistencyExpanded ? "rotate-180" : ""}`} /></button>
          </div>
          {consistencyExpanded && (
            <div className="py-6">
              {consistencyDisplay !== "hide" && <div className={`grid gap-5 sm:grid-cols-3 ${consistencyDisplay === "blur" ? "select-none" : ""}`}>
                <div><p className={`font-display text-3xl ${consistencyDisplay === "blur" ? "blur-sm" : ""}`}>{consistencyLoading ? "…" : score}%</p><p className="mt-1 text-xs text-white/75">Consistency since your first session</p><p className={`mt-1 text-xs text-white/65 ${consistencyDisplay === "blur" ? "blur-sm" : ""}`}>{consistencyLoading ? " " : `${daysSinceStart} days tracked`}</p></div>
                <div><p className={`font-display text-3xl ${consistencyDisplay === "blur" ? "blur-sm" : ""}`}>{consistencyLoading ? "…" : activeDays}</p><p className="mt-1 text-xs text-white/75">Days you practiced</p></div>
                <div><p className={`font-display text-3xl ${consistencyDisplay === "blur" ? "blur-sm" : ""}`}>{consistencyLoading ? "…" : streak}</p><p className="mt-1 text-xs text-white/75">Day streak</p></div>
              </div>}
              {consistencyDisplay === "hide" && <p className="text-sm text-white/75">Your practice history is hidden from view.</p>}
              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/20 pt-4 text-sm text-white/75">
                <span>Progress display</span>
                {["show", "blur", "hide"].map((value) => <button key={value} type="button" onClick={() => setConsistencyDisplay(value)} aria-pressed={consistencyDisplay === value} className={`border-b pb-1 capitalize ${consistencyDisplay === value ? "border-[#D8C6A5] text-white font-semibold" : "border-transparent text-white/70 hover:text-white"}`}>{value}</button>)}
              </div>
            </div>
          )}
        </section>

        {!membershipLoaded && <p className="pb-6 text-center text-xs text-white/75">Checking membership access…</p>}
        <section className="border-t border-[#ded8ce] bg-[#F1EDE4] text-[#22352C]">
          <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div><p className="text-xs text-[#22352C]">WHEN YOU'RE READY</p><h2 className="mt-1 font-display text-xl text-[#22352C]">Take a thought with you.</h2></div>
            <Link to="/gathas" className="inline-flex items-center gap-2 text-sm text-[#22352C] hover:text-[#22352C]">Read a mindful verse <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
      </div>
    </>
  );
}