import { Heart, Loader2, Lock, Share2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export default function QuoteCard({
  quote,
  index = 0,
  lead = false,
  saved,
  streak = null,
  onToggleSave,
  onOpen,
  open,
  insight,
  locked,
  membersOnly,
  sampleReading = false,
  loading,
  onShare,
}) {
  const readingText = String(insight?.reading || "");
  const readingParagraphs = readingText.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  const readingWordCount = readingText.trim().split(/\s+/).filter(Boolean).length;
  const readingTime = readingWordCount >= 350 ? "2–3 minute read" : `${Math.max(1, Math.ceil(readingWordCount / 180))}-minute read`;

  return (
    <article
      className={cn(
        "cg-wellness-quote-card flex min-w-0 flex-col rounded-lg border border-[#dce2d9] bg-white p-5 sm:p-6",
        lead && "relative bg-[#F0F2EA] px-6 pb-7 pt-7 lg:col-span-2 lg:border-t-0 lg:px-9 lg:pb-8 lg:pt-8 lg:pr-12",
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-xs font-semibold text-[#42634b]">
          {quote.theme}
        </span>
        {sampleReading && (
          <span className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            Free sample reading
          </span>
        )}

      </div>

      {membersOnly ? (
        <div className="mt-6 flex h-full flex-col justify-between border border-border/70 bg-card/40 p-6">
          <div>
            <Lock className="h-4 w-4 text-primary/80" />
            <p className="mt-4 font-display text-xl font-light leading-snug tracking-tight text-foreground/85">
              A members-only quote on {quote.theme.toLowerCase()}.
            </p>
            <p className="mt-3 text-[0.9rem] leading-[1.7] text-muted-foreground">
              That's a Member feature. The rest of the quote library remains open to explore.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
            <span className="text-[10px] text-muted-foreground">Member feature</span>
            <Link
              to="/membership"
              className="border-b border-primary/50 pb-0.5 text-[10px] uppercase tracking-[0.22em] text-primary transition-colors hover:border-primary"
            >
              Membership details
            </Link>
          </div>
        </div>
      ) : (
        <>
          <blockquote
            className={cn(
              "mt-4 break-words font-medium tracking-tight text-[#243b30]",
              lead
                ? "text-[2.15rem] leading-[1.15] md:text-[3.35rem] md:leading-[1.08]"
                : "text-xl leading-relaxed",
            )}
          >
            <span className="text-primary/60">“</span>
            {quote.text}
            <span className="text-primary/60">”</span>
          </blockquote>

          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#52665a]">
            <span className="h-px w-6 shrink-0 bg-primary/40" aria-hidden="true" />
            <span className="min-w-0">{quote.author || "ChangeGrows"}</span>
          </p>
          {quote.source_url && quote.rights && (
            <a href={quote.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 text-xs leading-relaxed text-muted-foreground hover:text-primary">
              Public domain (U.S.) · View source
            </a>
          )}

          {open && insight && (
            <div className="mt-7 border-l border-primary/40 pl-5">
              <div className="mb-4 flex items-center gap-3 text-[10px] font-medium tracking-[0.12em] text-muted-foreground">
                <span>{readingTime}</span>
                <span className="h-px w-8 bg-border" aria-hidden="true" />
                <span>The idea, explored</span>
              </div>
              <div className="space-y-4 text-[0.95rem] leading-[1.85] text-foreground/80">
                {readingParagraphs.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}
              </div>
              {insight.action && (
                <div className="mt-5">
                  <p className="text-sm font-semibold text-primary">Try this</p>
                  <p className="mt-2 text-[0.95rem] leading-[1.8] text-foreground/80">
                    {insight.action}
                  </p>
                </div>
              )}
            </div>
          )}

          {open && locked && (
            <div className="mt-7 border-l border-primary/40 pl-5">
              <Lock className="h-4 w-4 text-primary" />
              <p className="mt-3 text-[0.95rem] leading-[1.8] text-foreground/80">
                That's a Member feature. You can keep reading the quote library without opening the deep dive.
              </p>
              <Link
                to="/membership"
                className="mt-4 inline-block border-b border-primary/50 pb-0.5 text-sm font-semibold text-primary transition-colors hover:border-primary"
              >
                Membership details
              </Link>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e4e9e1] pt-4">
            <button
              type="button"
              onClick={() => onOpen(quote)}
              aria-expanded={Boolean(open)}
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading ? "Preparing your reading…" : open ? "Hide the deep dive" : "Deep dive"}
              {!open && !loading && !sampleReading && <span className="rounded-full border border-[#C9D2C2] bg-[#EEF2E9] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#50634D]">Member</span>}
            </button>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => onShare(quote)}
                aria-label="Create a shareable quote card"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(quote)}
                aria-label={saved ? "Remove from saved quotes" : "Save this quote"}
                aria-pressed={saved}
                className={cn(
                  "inline-flex items-center gap-1.5 text-sm font-medium transition-colors",
                  saved ? "text-primary" : "text-muted-foreground hover:text-primary",
                )}
              >
                <Heart className={saved ? "h-3.5 w-3.5 fill-primary text-primary" : "h-3.5 w-3.5"} />
                {saved ? "Saved" : "Save"}
              </button>
              {typeof streak === "number" && <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2E9] px-2.5 py-1 text-[10px] font-medium text-[#50634D]" aria-label={streak > 0 ? `${streak} day practice streak` : "Start your practice streak"}><span aria-hidden="true">✦</span> {streak > 0 ? `${streak} day streak` : "Start your streak"}</span>}
            </div>
          </div>
        </>
      )}
    </article>
  );
}