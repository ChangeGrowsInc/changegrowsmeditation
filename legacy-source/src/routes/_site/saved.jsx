import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useSavedItems from "@/hooks/use-saved-items";
import { quoteThemesForTopic } from "@/data/topics";
import ArticleCard from "@/components/articles/ArticleCard";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";

export const Route = createFileRoute("/_site/saved")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Saved for later · ChangeGrows" },
      {
        name: "description",
        content: "The readings and lines you kept, and what to read next because of them.",
      },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const { items, loading, isSaved, toggle } = useSavedItems();
  const [recs, setRecs] = useState({ articles: [], quotes: [] });
  const [articleContent, setArticleContent] = useState({});

  useEffect(() => {
    const savedArticles = items.filter((item) => item.item_type === "article");
    const missing = savedArticles.filter((item) => !item.body && !item.editorial_reflection);
    if (missing.length) {
      let active = true;
      Promise.all(missing.map(async (item) => {
        try {
          const article = await base44.entities.Article.get(item.item_id);
          return [item.item_id, article];
        } catch {
          return [item.item_id, null];
        }
      })).then((entries) => {
        if (active) setArticleContent((current) => ({ ...current, ...Object.fromEntries(entries.filter(([, article]) => article)) }));
      });
      return () => { active = false; };
    }
  }, [items]);

  useEffect(() => {
    const topics = [...new Set(items.map((item) => item.topic).filter(Boolean))];
    if (!topics.length) {
      setRecs({ articles: [], quotes: [] });
      return;
    }
    let active = true;
    (async () => {
      try {
        const themes = [...new Set(topics.flatMap((topic) => quoteThemesForTopic(topic)))];
        const [articlePage, quotePage] = await Promise.all([
          base44.entities.Article.filter({ topic: { $in: topics } }, { sort: "sort", limit: 12 }),
          base44.entities.Quote.filter(
            { theme: { $in: themes }, tier: "free" },
            { sort: "sort", limit: 12 },
          ),
        ]);
        if (!active) return;
        const savedArticleIds = items
          .filter((item) => item.item_type === "article")
          .map((item) => item.item_id);
        const savedQuoteIds = new Set(
          items.filter((item) => item.item_type === "quote").map((item) => item.item_id),
        );
        setRecs({
          articles: (articlePage?.items ?? []).filter(
            (article) => !savedArticleIds.includes(article.id),
          ),
          quotes: (quotePage?.items ?? []).filter((quote) => !savedQuoteIds.has(quote.id)),
        });
      } catch (error) {
        console.error(error);
      }
    })();
    return () => {
      active = false;
    };
  }, [items]);

  const savedArticles = items.filter((item) => item.item_type === "article");
  const savedQuotes = items.filter((item) => item.item_type === "quote");
  const nextArticles = recs.articles.slice(0, 3);
  const nextQuote = recs.quotes[0] ?? null;

  const save = async (entry) => {
    try {
      const nowSaved = await toggle(entry);
      toast.success(nowSaved ? "Saved for later" : "Removed from saved");
    } catch (error) {
      console.error(error);
      toast.error("That did not save. Please try again.");
    }
  };

  return (
    <>
    <WellnessNavigation />
    <div className="bg-[#F9F6F1]">
    <section className="mx-auto max-w-6xl px-6 py-12 md:px-10 md:py-16">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6f806f]">YOUR COLLECTION</p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-[1.06] tracking-tight text-[#22352C] md:text-5xl">
        Saved for later
      </h1>

      {loading ? (
        <p className="mt-10 text-sm text-muted-foreground">Gathering your list…</p>
      ) : items.length === 0 ? (
        <div className="mt-10 border border-border p-6 md:p-8">
          <p className="text-[0.98rem] leading-[1.8] text-muted-foreground">
            Nothing saved yet. Any reading or line can be kept with one tap, and it will be
            here the next time you open the site.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
            <Link
              to="/articles"
              className="border-b border-primary/50 pb-1 text-[10px] uppercase tracking-[0.22em] text-foreground transition-colors hover:text-primary"
            >
              Reading room
            </Link>
            <Link
              to="/today"
              className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-primary"
            >
              Today's check-in
            </Link>
          </div>
        </div>
      ) : (
        <>
          {savedArticles.length > 0 && (
            <div className="mt-12">
              <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground">
                Readings
              </p>
              <div className="mt-2">
                {savedArticles.map((item) => {
                  const reading = { ...articleContent[item.item_id], ...item };
                  const passageParagraphs = String(reading.body || "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
                  const reflectionParagraphs = String(reading.editorial_reflection || "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
                  return (
                  <div key={item.id ?? item.item_id} className="border-b border-border py-6">
                    <div className="flex items-start justify-between gap-5">
                      <Link
                        to="/articles/$articleId"
                        params={{ articleId: item.item_id }}
                        className="group min-w-0 flex-1"
                      >
                        <span className="text-[9px] uppercase tracking-[0.22em] text-primary">
                          {item.topic}
                        </span>
                        <span className="mt-2 block font-display text-2xl font-light leading-tight tracking-tight group-hover:text-primary">
                          {item.title}
                        </span>
                        <span className="mt-2 block text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{reading.author || ""}{reading.reading_minutes ? ` · ${reading.reading_minutes} min read` : ""}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => save(item)}
                        className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
                      >
                        Remove
                      </button>
                    </div>
                    {reading.summary && <p className="mt-4 text-sm leading-[1.8] text-foreground/80">{reading.summary}</p>}
                    {passageParagraphs.length > 0 && <div className="mt-5 space-y-4 text-sm leading-[1.85] text-foreground/85">{passageParagraphs.map((paragraph, index) => <p key={`passage-${index}`}>{paragraph}</p>)}</div>}
                    {reflectionParagraphs.length > 0 && <section className="mt-6 border-t border-border pt-5"><p className="text-[9px] uppercase tracking-[0.22em] text-primary">A closer reading</p><div className="mt-3 space-y-4 text-sm leading-[1.85] text-foreground/85">{reflectionParagraphs.map((paragraph, index) => <p key={`reflection-${index}`}>{paragraph}</p>)}</div></section>}
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {savedQuotes.length > 0 && (
            <div className="mt-12">
              <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground">
                Lines
              </p>
              <ul className="mt-4 space-y-4">
                {savedQuotes.map((item) => (
                  <li
                    key={item.id ?? item.item_id}
                    className="flex items-start justify-between gap-5 border-b border-border pb-4"
                  >
                    <span className="font-display text-xl font-light leading-snug tracking-tight">
                      {item.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => save(item)}
                      className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(nextArticles.length > 0 || nextQuote) && (
            <div className="mt-16 border-t border-border pt-10">
              <p className="text-[10px] uppercase tracking-[0.3em] text-primary">
                Because you saved these
              </p>
              {nextQuote && (
                <blockquote className="mt-6 max-w-2xl font-display text-2xl font-light leading-[1.25] tracking-tight md:text-3xl">
                  {nextQuote.text}
                  <span className="mt-3 block text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                    {nextQuote.author || "ChangeGrows"}
                  </span>
                </blockquote>
              )}
              <div className="mt-4">
                {nextArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={{
                      id: article.id,
                      title: article.title,
                      author: article.author,
                      topic: article.topic,
                      tier: article.tier ?? "free",
                      summary: article.summary ?? "",
                      editorial_reflection: article.editorial_reflection ?? "",
                      body: article.body ?? "",
                      reading_minutes: article.reading_minutes ?? 3,
                      publication_year: article.publication_year ?? null,
                    }}
                    saved={isSaved("article", article.id)}
                    onSave={save}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
    </div>
    </>
  );
}