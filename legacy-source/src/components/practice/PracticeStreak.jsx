import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { todayInSiteZone } from "@/lib/streak";
import { practiceCompletionDates, practiceUndoAction } from "@/lib/practice-checkin-utils";
import usePracticeConsistency from "@/hooks/use-practice-consistency";

export default function PracticeStreak({ promptId, promptTitle }) {
  const { user, isLoadingAuth } = useAuth();
  const today = todayInSiteZone();
  const [dates, setDates] = useState([]);
  const [busy, setBusy] = useState(false);
  const { streak } = usePracticeConsistency();
  const localKey = `cg-practice-checkins-v1:${user?.id || "guest"}`;

  useEffect(() => {
    setDates([]);
    if (!user) {
      try {
        const saved = JSON.parse(window.localStorage.getItem(localKey) || "[]");
        setDates(practiceCompletionDates(Array.isArray(saved) ? saved : []));
        window.dispatchEvent(new Event("cg-practice-streak-updated"));
      } catch { setDates([]); }
      return;
    }
    base44.entities.PracticeCheckIn.filter({ created_by_id: user.id }, { sort: "-date", limit: 60 })
      .then((page) => setDates(practiceCompletionDates(page?.items ?? [])))
      .catch(() => setDates([]));
  }, [user]);

  if (isLoadingAuth) return null;

  const done = dates.includes(today);
  const toggle = async () => {
    setBusy(true);
    try {
      if (!user) {
        let saved = [];
        try { saved = JSON.parse(window.localStorage.getItem(localKey) || "[]"); } catch { saved = []; }
        const rows = Array.isArray(saved) ? saved : [];
        const next = done
          ? rows.filter((row) => row.date !== today)
          : [...rows.filter((row) => row.date !== today), { date: today, prompt_id: promptId ?? "", prompt_title: promptTitle ?? "" }];
        window.localStorage.setItem(localKey, JSON.stringify(next));
        setDates(practiceCompletionDates(next));
        window.dispatchEvent(new Event("cg-practice-streak-updated"));
      } else if (done) {
        const page = await base44.entities.PracticeCheckIn.filter({ date: today, created_by_id: user.id }, { limit: 5 });
        for (const row of page?.items ?? []) {
          const action = practiceUndoAction(row);
          if (action.type === "preserve-reflection") {
            await base44.entities.PracticeCheckIn.update(row.id, action.updates);
          } else {
            await base44.entities.PracticeCheckIn.delete(row.id);
          }
        }
        setDates((prev) => prev.filter((date) => date !== today));
        window.dispatchEvent(new Event("cg-practice-streak-updated"));
      } else {
        await base44.entities.PracticeCheckIn.create({
          date: today,
          prompt_id: promptId ?? "",
          prompt_title: promptTitle ?? "",
        });
        setDates((prev) => [...prev, today]);
        window.dispatchEvent(new Event("cg-practice-streak-updated"));
      }
    } catch (error) {
      console.error(error);
      toast.error("Could not save that just now.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#ECEBE5] pt-5">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] transition-colors disabled:opacity-60 ${
          done
            ? "bg-[#405B46] text-white"
            : "border border-[#D9DED5] bg-transparent text-[#405B46] hover:border-[#8FA08A] hover:bg-[#EEF2E9]"
        }`}
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
        {done ? "Done this morning" : "Mark it done"}
      </button>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#71816C]">
          {streak > 0 ? `${streak} day streak` : "Start your streak today"}
        </p>
        {done && <p className="mt-2 text-xs leading-relaxed text-[#526d50]">Done, see you tomorrow at 7:00 AM for a new prompt. Your streak is {Math.max(streak, 1)} {Math.max(streak, 1) === 1 ? "day" : "days"}.</p>}
      </div>
    </div>
  );
}