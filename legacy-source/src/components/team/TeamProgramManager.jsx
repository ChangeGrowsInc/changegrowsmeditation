import { useMemo, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Check, ChevronDown, Clock3, Loader2, Plus, Play, Pause } from "lucide-react";
import { toast } from "sonner";
import {
  createTeamProgram,
  createTeamProgramActivity,
  updateTeamProgramActivityStatus,
  updateTeamProgramStatus,
} from "@/lib/team-fns";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const prettyDate = (value) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "No date";

const statusStyle = {
  draft: "border-border text-muted-foreground",
  active: "border-primary/40 bg-primary/10 text-primary",
  paused: "border-amber-500/40 bg-amber-500/10 text-amber-700",
  completed: "border-border bg-muted text-muted-foreground",
};

const activityTypes = [
  ["reflection", "Reflection"],
  ["breathing", "Breathing"],
  ["discussion", "Team discussion"],
  ["movement", "Movement break"],
  ["resource", "Share a resource"],
  ["team_connection", "Team connection"],
  ["other", "Other"],
];

export default function TeamProgramManager({ programs = [], activities = [] }) {
  const [showProgramForm, setShowProgramForm] = useState(false);
  const [activityFor, setActivityFor] = useState("");
  const [busy, setBusy] = useState(false);
  const [programForm, setProgramForm] = useState({
    title: "",
    description: "",
    focus: "",
    cadence: "weekly",
    start_date: today(),
    end_date: "",
  });
  const [activityForm, setActivityForm] = useState({
    title: "",
    description: "",
    activity_type: "reflection",
    scheduled_for: today(),
    duration_minutes: 10,
    resource_url: "",
  });
  const router = useRouter();
  const createProgram = useServerFn(createTeamProgram);
  const createActivity = useServerFn(createTeamProgramActivity);
  const setProgramStatus = useServerFn(updateTeamProgramStatus);
  const setActivityStatus = useServerFn(updateTeamProgramActivityStatus);

  const activitiesByProgram = useMemo(() => {
    const grouped = new Map();
    for (const activity of activities) {
      if (!grouped.has(activity.program_id)) grouped.set(activity.program_id, []);
      grouped.get(activity.program_id).push(activity);
    }
    return grouped;
  }, [activities]);

  const refresh = async () => router.invalidate();

  const submitProgram = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await createProgram({ data: programForm });
      setProgramForm({ title: "", description: "", focus: "", cadence: "weekly", start_date: today(), end_date: "" });
      setShowProgramForm(false);
      toast.success("Wellness program created.");
      await refresh();
    } catch (error) {
      toast.error(error.message || "Could not create the program.");
    } finally {
      setBusy(false);
    }
  };

  const submitActivity = async (event, programId) => {
    event.preventDefault();
    setBusy(true);
    try {
      await createActivity({ data: { ...activityForm, program_id: programId, duration_minutes: Number(activityForm.duration_minutes) } });
      setActivityForm({ title: "", description: "", activity_type: "reflection", scheduled_for: today(), duration_minutes: 10, resource_url: "" });
      setActivityFor("");
      toast.success("Activity added to the schedule.");
      await refresh();
    } catch (error) {
      toast.error(error.message || "Could not schedule this activity.");
    } finally {
      setBusy(false);
    }
  };

  const changeProgramStatus = async (program, status) => {
    setBusy(true);
    try {
      await setProgramStatus({ data: { program_id: program.id, status } });
      toast.success(`Program ${status}.`);
      await refresh();
    } catch (error) {
      toast.error(error.message || "Could not update the program.");
    } finally {
      setBusy(false);
    }
  };

  const changeActivityStatus = async (activity, status) => {
    setBusy(true);
    try {
      await setActivityStatus({ data: { activity_id: activity.id, status } });
      toast.success(status === "completed" ? "Activity marked complete." : "Activity updated.");
      await refresh();
    } catch (error) {
      toast.error(error.message || "Could not update the activity.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-light text-foreground sm:text-3xl">Team wellness programs</h2>
        </div>
        <button
          type="button"
          onClick={() => setShowProgramForm((value) => !value)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New program
        </button>
      </div>

      {showProgramForm && (
        <form onSubmit={submitProgram} className="mt-6 grid gap-4 rounded-2xl border border-border bg-background p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs text-muted-foreground" htmlFor="team-program-title">Program name</label>
            <input id="team-program-title" required minLength={3} maxLength={100} value={programForm.title} onChange={(e) => setProgramForm((v) => ({ ...v, title: e.target.value }))} placeholder="e.g. A calmer workweek" className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground" htmlFor="team-program-focus">Focus area</label>
            <input id="team-program-focus" maxLength={80} value={programForm.focus} onChange={(e) => setProgramForm((v) => ({ ...v, focus: e.target.value }))} placeholder="Stress, connection, resilience..." className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground" htmlFor="team-program-cadence">Program format</label>
            <select id="team-program-cadence" value={programForm.cadence} onChange={(e) => setProgramForm((v) => ({ ...v, cadence: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary">
              <option value="weekly">Weekly program</option>
              <option value="monthly">Monthly program</option>
              <option value="one_time">One-time program</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-muted-foreground" htmlFor="team-program-description">What is this program about?</label>
            <textarea id="team-program-description" rows={3} maxLength={1200} value={programForm.description} onChange={(e) => setProgramForm((v) => ({ ...v, description: e.target.value }))} placeholder="Describe the experience you want to create for your team." className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground" htmlFor="team-program-start">Start date</label>
            <input id="team-program-start" type="date" required value={programForm.start_date} onChange={(e) => setProgramForm((v) => ({ ...v, start_date: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground" htmlFor="team-program-end">End date (optional)</label>
            <input id="team-program-end" type="date" min={programForm.start_date} value={programForm.end_date} onChange={(e) => setProgramForm((v) => ({ ...v, end_date: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button disabled={busy} className="rounded-full bg-primary px-5 py-3 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground disabled:opacity-50">{busy ? "Saving..." : "Create program"}</button>
            <button type="button" onClick={() => setShowProgramForm(false)} className="rounded-full border border-border px-5 py-3 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Cancel</button>
          </div>
        </form>
      )}

      {programs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border px-5 py-10 text-center">
          <p className="text-sm text-foreground">No programs yet</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {programs.map((program) => {
            const items = activitiesByProgram.get(program.id) || [];
            const completed = items.filter((item) => item.status === "completed").length;
            const isAdding = activityFor === program.id;
            return (
              <article key={program.id} className="overflow-hidden rounded-2xl border border-border">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl font-light text-foreground">{program.title}</h3>
                        <span className={`rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.15em] ${statusStyle[program.status] || statusStyle.draft}`}>{program.status}</span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">{program.focus || "General wellness"} · {program.cadence === "one_time" ? "One-time" : program.cadence} · {prettyDate(program.start_date)}{program.end_date ? ` – ${prettyDate(program.end_date)}` : ""}</p>
                      {program.description && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{program.description}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {program.status === "draft" || program.status === "paused" ? (
                        <button type="button" disabled={busy} onClick={() => changeProgramStatus(program, "active")} className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 px-3 py-2 text-[9px] uppercase tracking-[0.14em] text-primary"><Play className="h-3 w-3" /> Activate</button>
                      ) : program.status === "active" ? (
                        <button type="button" disabled={busy} onClick={() => changeProgramStatus(program, "paused")} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-[9px] uppercase tracking-[0.14em] text-muted-foreground"><Pause className="h-3 w-3" /> Pause</button>
                      ) : null}
                      {program.status !== "completed" && <button type="button" disabled={busy} onClick={() => changeProgramStatus(program, "completed")} className="rounded-full border border-border px-3 py-2 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Complete program</button>}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <p className="text-xs text-muted-foreground">{completed} of {items.length} activities completed</p>
                    <button type="button" onClick={() => setActivityFor(isAdding ? "" : program.id)} className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-primary"><Plus className="h-3.5 w-3.5" /> Schedule activity <ChevronDown className={`h-3 w-3 transition-transform ${isAdding ? "rotate-180" : ""}`} /></button>
                  </div>

                  {isAdding && (
                    <form onSubmit={(event) => submitActivity(event, program.id)} className="mt-4 grid gap-3 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="text-xs text-muted-foreground" htmlFor={`activity-title-${program.id}`}>Activity title</label>
                        <input id={`activity-title-${program.id}`} required minLength={3} maxLength={100} value={activityForm.title} onChange={(e) => setActivityForm((v) => ({ ...v, title: e.target.value }))} placeholder="e.g. Five-minute reset" className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-primary" />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Activity type</label>
                        <select value={activityForm.activity_type} onChange={(e) => setActivityForm((v) => ({ ...v, activity_type: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-primary">{activityTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Scheduled date</label>
                        <input type="date" required value={activityForm.scheduled_for} onChange={(e) => setActivityForm((v) => ({ ...v, scheduled_for: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-primary" />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Duration (minutes)</label>
                        <input type="number" min="1" max="180" value={activityForm.duration_minutes} onChange={(e) => setActivityForm((v) => ({ ...v, duration_minutes: e.target.value }))} className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-primary" />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Resource link (optional)</label>
                        <input type="url" value={activityForm.resource_url} onChange={(e) => setActivityForm((v) => ({ ...v, resource_url: e.target.value }))} placeholder="https://" className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-primary" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs text-muted-foreground">Instructions or details</label>
                        <textarea rows={2} maxLength={1200} value={activityForm.description} onChange={(e) => setActivityForm((v) => ({ ...v, description: e.target.value }))} placeholder="What should participants do?" className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-primary" />
                      </div>
                      <div className="flex gap-2 sm:col-span-2">
                        <button disabled={busy} className="rounded-full bg-primary px-4 py-2.5 text-[9px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-50">{busy ? "Saving..." : "Add to schedule"}</button>
                        <button type="button" onClick={() => setActivityFor("")} className="rounded-full border border-border px-4 py-2.5 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Cancel</button>
                      </div>
                    </form>
                  )}

                  {items.length > 0 && (
                    <ul className="mt-4 divide-y divide-border border-t border-border">
                      {items.map((activity) => (
                        <li key={activity.id} className="flex flex-wrap items-center gap-3 py-3">
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${activity.status === "completed" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{activity.status === "completed" ? <Check className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}</span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm text-foreground">{activity.title}</p>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">{prettyDate(activity.scheduled_for)} · {activity.duration_minutes || 10} min · {activity.activity_type.replaceAll("_", " ")}</p>
                            {activity.description && <p className="mt-1 text-xs text-muted-foreground">{activity.description}</p>}
                            {activity.resource_url && <a href={activity.resource_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-primary hover:underline">Open resource</a>}
                          </div>
                          {activity.status === "planned" ? (
                            <button type="button" disabled={busy} onClick={() => changeActivityStatus(activity, "completed")} className="rounded-full border border-primary/40 px-3 py-2 text-[9px] uppercase tracking-[0.12em] text-primary">Mark done</button>
                          ) : (
                            <span className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{activity.status}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}