import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listArticles } from "@/lib/article-fns";
import { TOPIC_IDS } from "@/data/topics";
import ArticleCard from "@/components/articles/ArticleCard";
import TopicFilter from "@/components/articles/TopicFilter";
import PhotoBand from "@/components/site/PhotoBand";
import { IMAGERY } from "@/lib/imagery";
import useSavedItems from "@/hooks/use-saved-items";
import { toast } from "sonner";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";

export const Route = createFileRoute("/_site/articles")({
  head: () => ({
    meta: [
      { title: "Readings · ChangeGrows" },
      {
        name: "description",
        content:
          "Public domain essays and passages on confidence, rest, grief, work and kindness, with one thing to try after each.",
      },
    ],
  }),
  loader: () => listArticles(),
  component: ArticlesPage,
});

function ArticlesPage() {
  const articles = Route.useLoaderData() ?? [];
  const [topic, setTopic] = useState("All");
  const [search, setSearch] = useState("");
  const { isSaved, toggle } = useSavedItems();

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    return articles.filter((item) => {
      const topicMatch = topic === "All" || item.topic === topic;
      if (!topicMatch) return false;
      if (!query) return true;
      const haystack = [item.title, item.author, item.topic, item.summary, item.excerpt].filter(Boolean).join(" ").toLowerCase();
      if (haystack.includes(query)) return true;
      const words = query.split(/[^a-z0-9]+/).filter((word) => word.length > 2);
      return words.length > 0 && words.some((word) => haystack.split(/[^a-z0-9]+/).some((candidate) => candidate.startsWith(word) || word.startsWith(candidate)));
    });
  }, [articles, topic, search]);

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
      <PhotoBand
        image={IMAGERY.readingRoom}
        className="h-[170px] md:h-[220px]"
      />

      <section className="mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-14">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6f806f]">READING ROOM</p>
        <h1 className="mt-3 max-w-2xl font-display text-4xl font-medium leading-[1.06] tracking-tight text-[#22352C] md:text-5xl">
          Reading room
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#6d756d]">
          Public-domain essays and passages, organized by topic. Each reading includes a practice and reflection questions.
        </p>

        <div className="mt-8 space-y-6 border-t border-[#e4dfd5] pt-7">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search titles, authors, themes or topics"
              aria-label="Search readings"
              className="w-full border border-[#d8d2c7] bg-white py-3 pl-11 pr-11 text-sm text-[#22352C] outline-none transition-colors placeholder:text-[#96978d] focus:border-[#436B53]"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear reading search" className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <TopicFilter topics={TOPIC_IDS} active={topic} onChange={setTopic} />
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {shown.length} {shown.length === 1 ? "reading" : "readings"}
            </p>
          </div>
        </div>

        <div className="mt-4">
          {shown.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              saved={isSaved("article", article.id)}
              onSave={save}
            />
          ))}
          {!shown.length && (
            <p className="py-12 text-sm text-muted-foreground">
              No readings match that search. Try another title, author or topic.
            </p>
          )}
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            to="/today"
            className="border-b border-primary/50 pb-1 text-[10px] uppercase tracking-[0.22em] text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            Today's check-in
          </Link>
          <Link
            to="/saved"
            className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-primary"
          >
            Saved for later
          </Link>
        </div>
      </section>
      </div>
    </>
  );
}