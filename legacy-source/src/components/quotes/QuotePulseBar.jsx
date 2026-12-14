import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { recordPulse } from "@/lib/team-fns";

// One anonymous tap, counted per team. The record carries no name, so a team
// sees what lands without seeing who.
export default function QuotePulseBar({ quoteId, theme }) {
  const { user, isAuthenticated, isLoadingAuth } = useAuth();
  const [status, setStatus] = useState("idle");
  const pulse = useServerFn(recordPulse);

  if (isLoadingAuth || !isAuthenticated || !user || status === "not-team") return null;

  const tap = async () => {
    setStatus("sending");
    try {
      const result = await pulse({ data: { quote_id: quoteId, theme } });
      setStatus(result?.recorded ? "thanks" : "not-team");
    } catch (error) {
      setStatus("idle");
    }
  };

  if (status === "thanks") {
    return (
      <p className="mt-6 flex items-center gap-2 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        Counted in your team’s tally. Your name is not included in the team report.
      </p>
    );
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-5">
      <button
        type="button"
        onClick={tap}
        disabled={status === "sending"}
        className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[10px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
      >
        {status === "sending" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Sparkles className="h-3.5 w-3.5" />
        )}
        This helped
      </button>
      <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Optional · shares a team tally
      </span>
    </div>
  );
}