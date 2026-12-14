import { Link } from "@tanstack/react-router";
import { Clock3, ArrowRight } from "lucide-react";
import PracticeStreak from "@/components/practice/PracticeStreak";

const meta = (prompt) =>
  [prompt.focus, "2 min"].filter(Boolean).join(" · ");

export default function DailyPrompts({ today, tomorrow, date, nextLabel, nextTime }) {
  if (!today) return null;

  return (
    <section className="border-b border-[#E5E2D9] bg-[#F4F2EB] text-[#302D25]">
      <div className="mx-auto max-w-7xl px-6 py-9 sm:px-8 md:px-10 md:py-11">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71816C]">TODAY · YOUR DAILY PRACTICE</p>
            <h2 className="mt-2 font-display text-3xl font-normal leading-tight tracking-tight md:text-4xl">
              A moment for today
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#77766D]">
              After you read a quote, do today's 2-minute prompt.
            </p>
          </div>
          <Link to="/practice" className="inline-flex items-center gap-2 self-start border-b border-[#405B46]/50 pb-2 text-xs font-semibold text-[#405B46] transition hover:border-[#304936] hover:text-[#304936] lg:self-auto">
            Begin practice <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <article className="mt-6 border-t border-[#DEDACF] pt-6 md:pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] uppercase tracking-[0.2em]">
            <span className="font-semibold text-[#526d50]">{date ? new Date(date + "T12:00:00").toLocaleDateString("en-US", { timeZone: "America/Chicago", weekday: "long", month: "short", day: "numeric" }) : "Today"}</span>
            <span className="inline-flex items-center gap-1.5 text-[#827866]"><Clock3 className="h-3.5 w-3.5" /> {meta(today)}</span>
          </div>
          <h3 className="mt-5 max-w-3xl font-display text-2xl font-medium leading-snug md:text-3xl">
            {today.title}
          </h3>
          <p className="mt-3 max-w-3xl text-sm leading-[1.8] text-[#6f685b]">
            {today.prompt}
          </p>
          <div className="mt-6 border-l border-[#A8B49E] bg-[#ECEFE7] px-5 py-4 sm:px-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#71816C]">A THOUGHT TO CARRY WITH YOU</p>
            <p className="mt-2 font-display text-xl font-medium text-[#344b39]">“I am someone who makes time for myself.”</p>
            <p className="mt-1 text-xs leading-relaxed text-[#746d60]">Each small pause is a way to practice that identity.</p>
          </div>
          <PracticeStreak promptId={today.id} promptTitle={today.title} />
          <div className="mt-5 border-t border-[#ECEBE5] pt-4">
            {tomorrow?.title && <p className="text-sm font-medium text-[#344b39]">{nextLabel || "Tomorrow's preview"}: {tomorrow.title}</p>}
            <p className="mt-1 text-xs text-[#827866]">{nextTime || "New tomorrow at 7:00 AM"}</p>
          </div>
        </article>
      </div>
    </section>
  );
}