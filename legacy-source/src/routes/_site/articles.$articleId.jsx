import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getArticle } from "@/lib/article-fns";
import ArticleCard from "@/components/articles/ArticleCard";
import SaveButton from "@/components/articles/SaveButton";
import useSavedItems from "@/hooks/use-saved-items";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { IMAGERY } from "@/lib/imagery";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";

export const Route = createFileRoute("/_site/articles/$articleId")({
  loader: async ({ params }) => {
    const result = await getArticle({ data: { id: params.articleId } });
    if (!result) throw notFound();
    return result;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.article?.title ?? "Reading"} · ChangeGrows` },
      {
        name: "description",
        content:
          loaderData?.article?.summary ??
          "A public domain reading from the ChangeGrows library.",
      },
    ],
  }),
  component: ArticlePage,
});

// Long public domain paragraphs on a phone are hard work, so the passage is
// shown in short groups of sentences.
function toParagraphs(text) {
  const sentences = String(text || "")
    .split(/(?<=\.)\s+/)
    .filter(Boolean);
  const groups = [];
  for (let i = 0; i < sentences.length; i += 3) {
    groups.push(sentences.slice(i, i + 3).join(" "));
  }
  return groups;
}

function ArticlePage() {
  const { article, locked, related } = Route.useLoaderData();
  const { isSaved, toggle } = useSavedItems();
  const prompts = article.prompts ? article.prompts.split("\n").filter(Boolean) : [];
  const editorialParagraphs = String(article.editorial_reflection || "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);

  const save = async () => {
    try {
      const nowSaved = await toggle({
        item_type: "article",
        item_id: article.id,
        title: article.title,
        topic: article.topic,
        author: article.author,
        summary: article.summary,
        excerpt: article.excerpt,
        body: article.body,
        editorial_reflection: article.editorial_reflection,
        reading_minutes: article.reading_minutes,
        publication_year: article.publication_year,
        source_title: article.source_title,
        source_url: article.source_url,
        translator: article.translator,
        rights: article.rights,
        practice: article.practice,
        prompts: article.prompts,
      });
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
      <figure className="relative mx-auto mt-8 max-w-7xl overflow-hidden rounded-2xl border border-border md:mt-12">
        <Image src={IMAGERY.atmosphere[2].src} alt={IMAGERY.atmosphere[2].alt} fittingType="fill" className="h-52 w-full object-cover md:h-80" />
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-6 pb-5 pt-12 text-[9px] uppercase tracking-[0.24em] text-white/80 md:px-10">The ChangeGrows reading room</figcaption>
      </figure>
      <article className="mx-auto max-w-3xl px-6 py-12 md:px-10 md:py-16">
      <Link
        to="/articles"
        className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-primary"
      >
        All readings
      </Link>

      <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-primary">{article.topic}</p>
      <h1 className="mt-5 font-display text-4xl font-light leading-[1.05] tracking-tight md:text-[3.4rem]">
        {article.title}
      </h1>
      <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {article.author}
        {article.publication_year ? ` · ${article.publication_year}` : ""}
        {` · ${article.reading_minutes} min read`}
      </p>

      <p className="mt-8 text-[1.02rem] leading-[1.85] text-foreground/90">{article.summary}</p>

      {article.excerpt && (
        <blockquote className="mt-10 border-l border-primary/50 pl-6 font-display text-2xl font-light leading-snug tracking-tight text-foreground md:text-[1.8rem]">
          {article.excerpt}
        </blockquote>
      )}

      <div className="mt-10 space-y-5 text-[1.02rem] leading-[1.85] text-foreground/85">
        {toParagraphs(article.body).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {editorialParagraphs.length > 0 && (
        <section className="mt-12 border-t border-border pt-9">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">A closer reading</p>
          <div className="mt-5 space-y-5 text-[1.02rem] leading-[1.9] text-foreground/90">
            {editorialParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </section>
      )}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {article.source_title}
          {article.translator ? ` · trans. ${article.translator}` : ""}
          {article.source_url ? (
            <>
              {" · "}
              <a
                href={article.source_url}
                target="_blank"
                rel="noreferrer noopener"
                className="underline decoration-border underline-offset-4 hover:text-primary"
              >
                Public domain edition
              </a>
            </>
          ) : null}
        </p>
        <SaveButton saved={isSaved("article", article.id)} onToggle={save} />
      </div>

      {article.practice && (
        <section className="mt-12 border border-border bg-card/50 p-6 md:p-8">
          <p className="text-[10px] uppercase tracking-[0.26em] text-primary">One thing to try</p>
          <p className="mt-4 text-[0.98rem] leading-[1.8] text-foreground/90">
            {article.practice}
          </p>
        </section>
      )}

      {prompts.length > 0 && (
        <section className="mt-8">
          <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground">
            To sit with
          </p>
          <ul className="mt-4 space-y-3">
            {prompts.map((prompt) => (
              <li key={prompt} className="text-[0.98rem] leading-relaxed text-foreground/85">
                {prompt}
              </li>
            ))}
          </ul>
        </section>
      )}

      {locked && (
        <section className="mt-8 border border-primary/40 bg-primary/5 p-6 md:p-8">
          <p className="font-display text-2xl font-light tracking-tight">
            The practice and the questions are for members
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The reading above is yours to keep. Members also get the small thing to try and
            the reflection questions that go with it.
          </p>
          <Link
            to="/membership"
            className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-[10px] font-medium uppercase tracking-[0.18em] text-primary-foreground"
          >
            See membership
          </Link>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground">
            More on {article.topic.toLowerCase()}
          </p>
          <div className="mt-2">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}
      </article>
      </div>
    </>
  );
}