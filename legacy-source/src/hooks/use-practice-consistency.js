import {goalCompletionDates,progressDates} from "@/lib/practice-progress";
import { useCallback, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { streakLength, todayInSiteZone } from "@/lib/streak";
import { savePracticeSession } from "@/lib/practice-fns";

const STORAGE_KEY = "cg-practice-sessions";
const storageKeyFor = (userId) => `${STORAGE_KEY}:${userId || "guest"}`;
const checkinKeyFor = (userId) => `cg-practice-checkins-v1:${userId || "guest"}`;

function readLocal(storageKey) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(rows, storageKey) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(rows));
  } catch {
    // Keep the current session usable if browser storage is unavailable.
  }
}

export default function usePracticeConsistency() {
  const { user, isLoadingAuth } = useAuth();
  const storageKey = storageKeyFor(user?.id);
  const checkinKey = checkinKeyFor(user?.id);
  const [sessions, setSessions] = useState([]);
  const [goalCompletions, setGoalCompletions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState(todayInSiteZone);

  useEffect(() => {
    if (isLoadingAuth) return undefined;
    let active = true;
    setSessions([]);
    setGoalCompletions([]);
    setLoading(true);
    (async () => {
      if (user) {
        try {
          const [sessionsPage, checkinsPage, goalsPage] = await Promise.all([
            base44.entities.PracticeSession.filter({created_by_id:user.id},{ sort: "-date", limit: 1000 }),
            base44.entities.PracticeCheckIn.filter({created_by_id:user.id},{ sort: "-date", limit: 1000 }),
            base44.entities.BohoWellnessGoal.filter({created_by_id:user.id},{ sort: "-updated_date", limit: 1000 }),
          ]);
          if (active) {
            setSessions([...(sessionsPage?.items ?? []), ...(checkinsPage?.items ?? [])]);
            setGoalCompletions(goalCompletionDates(goalsPage?.items ?? []));
          }
        } catch (error) {
          console.error("Could not load practice consistency", error);
          if (active) setSessions([]);
        }
      } else {
        const checkins = (() => {
          try { const rows = JSON.parse(window.localStorage.getItem(checkinKey) || "[]"); return Array.isArray(rows) ? rows : []; } catch { return []; }
        })();
        setSessions([...readLocal(storageKey), ...checkins]);
      }
      if (active) setLoading(false);
    })();
    const refresh = async () => {
      if (user) {
        try {
          const [sessionsPage, checkinsPage, goalsPage] = await Promise.all([
            base44.entities.PracticeSession.filter({created_by_id:user.id},{ sort: "-date", limit: 1000 }),
            base44.entities.PracticeCheckIn.filter({created_by_id:user.id},{ sort: "-date", limit: 1000 }),
            base44.entities.BohoWellnessGoal.filter({created_by_id:user.id},{ sort: "-updated_date", limit: 1000 }),
          ]);
          if (active) {
            setSessions([...(sessionsPage?.items ?? []), ...(checkinsPage?.items ?? [])]);
            setGoalCompletions(goalCompletionDates(goalsPage?.items ?? []));
          }
        } catch (error) { console.error("Could not refresh practice streak", error); }
      } else {
        const checkins = (() => { try { const rows = JSON.parse(window.localStorage.getItem(checkinKey) || "[]"); return Array.isArray(rows) ? rows : []; } catch { return []; } })();
        if (active) setSessions([...readLocal(storageKey), ...checkins]);
      }
    };
    window.addEventListener("cg-practice-streak-updated", refresh);
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("cg-practice-streak-updated", refresh); window.removeEventListener("focus", refresh); };
  }, [user, isLoadingAuth, storageKey, checkinKey]);

  const recordPractice = useCallback(async (practiceType, durationMinutes = 0) => {
    const entry = {
      date: todayInSiteZone(),
      practice_type: practiceType,
      duration_minutes: Math.max(0, Math.round(durationMinutes)),
    };
    try {
      if (user) {
        const created = await savePracticeSession({ data: entry });
        setSessions((previous) => [created, ...previous]);
      } else {
        const next = [entry, ...readLocal(storageKey)];
        writeLocal(next, storageKey);
        setSessions(next);
      }
      return true;
    } catch (error) {
      console.error("Could not save completed practice", error);
      return false;
    }
  }, [user, storageKey]);

  useEffect(() => {
    const refreshToday = () => setToday(todayInSiteZone());
    const timer = window.setInterval(refreshToday, 60_000);
    window.addEventListener("focus", refreshToday);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refreshToday); };
  }, []);

  const dates = useMemo(() => progressDates(sessions, sessions, goalCompletions, today), [sessions, goalCompletions, today]);
  const completedDates = dates.filter((date) => date <= today);
  const firstPractice = completedDates[0];
  // Count completed calendar days; today remains open until the next day unless already completed.
  const daysSinceStart = firstPractice
    ? Math.max(0, Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${firstPractice}T00:00:00Z`)) / 86400000) + (completedDates.includes(today) ? 1 : 0))
    : 0;
  const activeDays = completedDates.length;
  const score = daysSinceStart ? Math.min(100, Math.round((activeDays / daysSinceStart) * 100)) : 0;
  const streak = streakLength(dates, today);

  return { loading, recordPractice, score, activeDays, daysSinceStart, streak, dates };
}