import { Link } from "@tanstack/react-router";
import usePracticeConsistency from "@/hooks/use-practice-consistency";
import { todayInSiteZone } from "@/lib/streak";

export default function PracticeReturnSummary({ variant = "top" }) {
  const { loading, streak, activeDays, daysSinceStart, dates, score } = usePracticeConsistency();
  const today = todayInSiteZone();
  const complete = dates.includes(today);
  const dateLabel = new Date(today + "T12:00:00").toLocaleDateString("en-US", { timeZone: "America/Chicago", weekday: "long", month: "short", day: "numeric" });
  const progress = loading ? "Loading your progress" : streak + " " + (streak === 1 ? "day" : "days") + " streak · " + activeDays + " of " + (daysSinceStart || 0) + " days · " + score + "% consistency";
  if (variant === "footer") {
    return (
      <div className="border-t border-[#d8cfbd] bg-[#eee9df] text-[#29382d]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4 text-xs md:px-10">
          <span className="font-medium">{dateLabel}</span>
          <span>Today's prompt: {complete ? "Complete" : "Still open"}</span>
          <span>{progress}</span>
          <span className="text-[#6f685b]">New prompt tomorrow at 7:00 AM</span>
          <Link to="/today" className="font-semibold underline underline-offset-4">Return to today</Link>
        </div>
      </div>
    );
  }
  return (
    <div className={variant === "hero" ? "bg-[#F7F7F2] text-[#29382d]" : "bg-[#F7F7F2] text-[#29382d]"}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E8E9E1] px-5 py-3 text-xs sm:px-8">
        <span className="font-semibold">{dateLabel}</span>
        <span className="font-semibold">{progress}</span>
        <span className="text-muted-foreground">Today's prompt {complete ? "complete" : "is waiting"}</span>
        <span className="text-muted-foreground">New tomorrow at 7:00 AM</span>
        <Link to="/today" className="font-semibold text-primary underline underline-offset-4">Your week</Link>
        <Link to="/wellness-studio" className="font-semibold text-primary underline underline-offset-4">Wellness progress</Link>
      </div>
    </div>
  );
}