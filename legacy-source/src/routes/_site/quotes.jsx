import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { readMemberQuoteInsight } from "@/lib/membership-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { fetchMembership } from "@/lib/membership";
import { shareMeta } from "@/lib/brand";
import QuoteCard from "@/components/quotes/QuoteCard";
import ShareQuoteDialog from "@/components/quotes/ShareQuoteDialog";
import LibraryMasthead from "@/components/quotes/LibraryMasthead";

import WellnessNavigation from "@/components/wellness/WellnessNavigation";
import usePracticeConsistency from "@/hooks/use-practice-consistency";
import { isOwnerAdmin, readAdminFreePreview } from "@/lib/owner-testing";
import useSavedItems from "@/hooks/use-saved-items";

export const Route = createFileRoute("/_site/quotes")({
  head: () => ({
    meta: [
      { title: "Quote Library · ChangeGrows" },
      {
        name: "description",
        content:
          "Browse mental wellness quotes by feeling and theme, save what stays with you, and read the deep dive behind each line.",
      },
      ...shareMeta({
        title: "Quote Library · ChangeGrows",
        description:
          "Browse mental wellness quotes by feeling and theme, save what stays with you, and read the deep dive behind each line.",
        path: "/quotes",
      }),
    ],
  }),
  validateSearch: (search) => ({
    theme: typeof search.theme === "string" && search.theme ? search.theme : undefined,
  }),
  component: QuotesPage,
});

const PAGE_SIZE = 12;
const ARCHIVE_LIMIT = 5000;

function localDayNumber() {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}

// Rotate the author-diverse archive by one page per day, with a coprime
// stride so every quote eventually gets a turn at the front.
function rotateDaily(items, day) {
  if (items.length < 2) return items;
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  let stride = Math.min(PAGE_SIZE, items.length - 1);
  while (gcd(stride, items.length) !== 1) stride--;
  const offset = (day * stride) % items.length;
  return [...items.slice(offset), ...items.slice(0, offset)];
}

function diversifyAuthors(items) {
  const groups = new Map();
  for (const item of items) {
    const author = (item.author || "ChangeGrows").trim().toLowerCase();
    if (!groups.has(author)) groups.set(author, []);
    groups.get(author).push(item);
  }

  const queues = [...groups.values()];
  const ordered = [];
  while (queues.length) {
    for (let index = queues.length - 1; index >= 0; index -= 1) {
      const next = queues[index].shift();
      if (next) ordered.push(next);
      if (!queues[index].length) queues.splice(index, 1);
    }
  }
  return ordered;
}

const SEARCH_STOP_WORDS = new Set(["the", "and", "for", "that", "with", "you", "your", "feel", "feeling", "like", "about", "need", "want", "from", "this", "what", "when", "have", "had"]);

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

function scoreQuote(quote, term) {
  const query = term.toLowerCase().trim();
  const haystack = [quote.text, quote.author, quote.theme, quote.source_title, quote.translator].filter(Boolean).join(" ").toLowerCase();
  if (haystack.includes(query)) return 10;
  const words = query.split(/[^a-z0-9]+/).filter((word) => word.length > 2 && !SEARCH_STOP_WORDS.has(word));
  if (!words.length) return 0;
  const contentWords = haystack.split(/[^a-z0-9]+/).filter(Boolean);
  let score = 0;
  for (const word of words) {
    if (contentWords.some((candidate) => candidate.includes(word) || word.includes(candidate))) {
      score += 2;
    } else if (contentWords.some((candidate) => candidate.length > 3 && editDistance(word, candidate) <= (word.length > 6 ? 2 : 1))) {
      score += 1;
    }
  }
  return score / words.length;
}

function QuotesPage() {
  const { streak: practiceStreak } = usePracticeConsistency();
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const ownerAdmin = isOwnerAdmin(user);
  const [adminFreePreview, setAdminFreePreview] = useState(() => ownerAdmin && readAdminFreePreview());
  const { items: allSavedItems, toggle: toggleSavedItem } = useSavedItems();
  const saved = allSavedItems.filter((item) => item.item_type === "quote");
  const { theme: themeParam } = Route.useSearch();
  const readInsight = useServerFn(readMemberQuoteInsight);

  const [day, setDay] = useState(localDayNumber);
  useEffect(() => {
    const sync = () => setDay(localDayNumber());
    const timer = window.setInterval(sync, 30000);
    window.addEventListener("focus", sync);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", sync); };
  }, []);
  const [themes, setThemes] = useState([]);
  const [total, setTotal] = useState(0);
  const [theme, setTheme] = useState(themeParam ?? "All");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [showSearchFallback, setShowSearchFallback] = useState(false);
  const [quotes, setQuotes] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [isMember, setIsMember] = useState(false);
  const [insights, setInsights] = useState({});
  const [openId, setOpenId] = useState(null);
  const [lockedId, setLockedId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [shareQuote, setShareQuote] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  // A feeling chosen elsewhere opens the library already filtered to it.
  useEffect(() => {
    setTheme(themeParam ?? "All");
  }, [themeParam]);

  useEffect(() => {
    base44.entities.Quote
      .list({ distinct: "theme" })
      .then((result) => {
        const first = ["Happiness", "Peace", "Calm", "Gratitude", "Hope", "Kindness"];
        const available = (result?.items ?? []).filter(Boolean);
        setThemes([
          ...first.filter((item) => available.includes(item)),
          ...available.filter((item) => !first.includes(item)).sort(),
        ]);
      })
      .catch(() => setThemes([]));
  }, []);

  const loadPage = useCallback(
    async (nextCursor) => {
      if (term) {
        const archive = await base44.entities.Quote.list({ sort: "sort", limit: ARCHIVE_LIMIT });
        // Search always covers the full archive; theme filters only apply while browsing without a search term.
        const all = archive?.items ?? [];
        const ranked = all
          .map((quote) => ({ quote, score: scoreQuote(quote, term) }))
          .filter((entry) => entry.score >= 0.5)
          .sort((a, b) => b.score - a.score);
        const matches = diversifyAuthors(ranked.map((entry) => entry.quote));
        if (matches.length) {
          return { items: matches.slice(0, 60), total: matches.length, next_cursor: null, has_more: false, fallback: false };
        }

        const preferredThemes = ["Calm", "Peace", "Hope", "Anxiety", "Stress Relief", "Rest", "Kindness"];
        const preferred = all.filter((quote) => quote.tier !== "member" && preferredThemes.includes(quote.theme));
        const suggestions = preferred.length >= 3
          ? preferred
          : [...preferred, ...all.filter((quote) => quote.tier !== "member" && !preferred.some((item) => item.id === quote.id))];
        return { items: diversifyAuthors(suggestions).slice(0, 3), total: 0, next_cursor: null, has_more: false, fallback: true };
      }

      const archive = await base44.entities.Quote.list({ sort: "sort", limit: ARCHIVE_LIMIT });
      const ordered = rotateDaily(diversifyAuthors((archive?.items ?? []).filter((quote) => theme === "All" || quote.theme === theme)), day);
      const offset = Number(nextCursor) || 0;
      const items = ordered.slice(offset, offset + PAGE_SIZE);
      const nextOffset = offset + items.length;
      return {
        items,
        total: ordered.length,
        next_cursor: nextOffset < ordered.length ? String(nextOffset) : null,
        has_more: nextOffset < ordered.length,
        fallback: false,
      };
    },
    [theme, term, day],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadPage(null)
      .then((page) => {
        if (!active) return;
        setQuotes(page?.items ?? []);
        setTotal(page?.total ?? 0);
        setCursor(page?.next_cursor ?? null);
        setHasMore(Boolean(page?.has_more));
        setShowSearchFallback(Boolean(page?.fallback));
      })
      .catch((error) => {
        console.error(error);
        if (active) toast.error("Could not load the library.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [loadPage]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const page = await loadPage(cursor);
      setQuotes((prev) => [...prev, ...(page?.items ?? [])]);
      setCursor(page?.next_cursor ?? null);
      setHasMore(Boolean(page?.has_more));
    } catch (error) {
      console.error(error);
      toast.error("Could not load more quotes.");
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!ownerAdmin) return undefined;
    const syncPreview = () => setAdminFreePreview(readAdminFreePreview());
    syncPreview();
    window.addEventListener("cg-admin-preview-changed", syncPreview);
    return () => window.removeEventListener("cg-admin-preview-changed", syncPreview);
  }, [ownerAdmin]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setIsMember(false);
      return;
    }
    if (ownerAdmin) {
      setIsMember(!adminFreePreview);
      return;
    }
    fetchMembership(user)
      .then((status) => setIsMember(Boolean(status?.isMember)))
      .catch(() => setIsMember(false));
  }, [isAuthenticated, user, ownerAdmin, adminFreePreview]);

  const toggleSave = async (quote) => {
    try {
      const wasSaved = await toggleSavedItem({
        item_type: "quote", item_id: quote.id, title: quote.text,
        topic: quote.theme, author: quote.author ?? "",
      });
      if (wasSaved) {
        toast.success("Saved. See you tomorrow at 7:00 AM for a new prompt. Your streak is " + practiceStreak + " " + (practiceStreak === 1 ? "day." : "days."));
      }
    } catch (error) {
      console.error(error);
      toast.error("Could not update your saved quotes.");
    }
  };

  const openInsight = async (quote) => {
    if (openId === quote.id) {
      setOpenId(null);
      return;
    }
    if (lockedId === quote.id) {
      setOpenId(quote.id);
      return;
    }
    if (insights[quote.id]) {
      setOpenId(quote.id);
      return;
    }

    setLoadingId(quote.id);
    try {
      const insight = await readInsight({ data: { quoteId: quote.id, adminFreePreview: ownerAdmin && adminFreePreview } });
      if (insight.locked) setLockedId(quote.id);
      else setInsights((prev) => ({ ...prev, [quote.id]: insight }));
      setOpenId(quote.id);
    } catch (error) {
      const status = error?.status ?? error?.response?.status;
      if (status === 403) {
        setLockedId(quote.id);
        setOpenId(quote.id);
      } else if (status === 401) {
        navigateToLogin();
      } else {
        console.error("Deep dive request failed:", error);
        toast.error(error?.message || "Could not open that deep dive. Please try again.");
      }
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <>
      <WellnessNavigation />
      {ownerAdmin && adminFreePreview && <div className="border-b border-[#D8C6A5]/25 bg-[#29382D] px-5 py-2.5 text-center text-xs text-[#E9E0CF]">Free-user preview is active · Member deep dives are locked · Your actual membership is unchanged</div>}
      <div className="cg-wellness-library bg-[#F9F6F1]">
      <LibraryMasthead
        search={search}
        onSearchChange={setSearch}
        count={total}
        loading={loading}
      />
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight text-[#203b30]">{term ? `Results for “${term}”` : "Browse by feeling"}</h2>
          <span className="text-sm text-[#52665a]">{loading ? "Loading…" : `${total} ${term ? "matches" : "quotes"}`}</span>
        </div>
        {!term && <nav aria-label="Browse by feeling" className="mt-4 flex flex-wrap gap-2">
          {["All",...themes].map(item=><button key={item} type="button" aria-pressed={theme===item} onClick={()=>setTheme(item)} className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${theme===item?"border-[#285c3d] bg-[#285c3d] text-white":"border-[#d8dfd5] bg-white text-[#405548] hover:border-[#285c3d]"}`}>{item}</button>)}
        </nav>}
        <div className="mt-4 flex justify-end"><Link to="/team" className="text-xs font-medium text-[#42634b] hover:underline">Collections for teams</Link></div>

        {showSearchFallback && (
          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            We didn&apos;t find an exact match, so here are a few words from the library that may connect with what you searched.
          </p>
        )}

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : quotes.length === 0 ? (
          <div className="mt-16 border-t border-border pt-10">
            <p className="font-display text-2xl font-normal leading-snug tracking-tight text-foreground md:text-3xl">
              No matching lines in this collection yet.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Try a different word or author, or clear your search to return to the full library.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
              {quotes.map((quote, index) => (
                <QuoteCard
                  key={quote.id}
                  quote={quote}
                  index={index}
                  lead={false}
                  saved={saved.some((item) => item.item_id === quote.id)}
                  streak={null}
                  onToggleSave={toggleSave}
                  onShare={setShareQuote}
                  onOpen={openInsight}
                  open={openId === quote.id}
                  insight={insights[quote.id]}
                  locked={lockedId === quote.id}
                  membersOnly={false}
                  sampleReading={quote.id === "6aefef9d02e948caa6fcf4b6"}
                  loading={loadingId === quote.id}
                />
              ))}
            </div>
            {hasMore && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-md border border-[#285c3d] px-5 py-2.5 text-sm font-medium text-[#285c3d] hover:bg-[#eef2e9] disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Load more quotes
                  </span>
                  
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <ShareQuoteDialog
        quote={shareQuote}
        premium={isMember}
        open={Boolean(shareQuote)}
        onOpenChange={(value) => {
          if (!value) setShareQuote(null);
        }}
      />
      </div>
    </>
  );
}