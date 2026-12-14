import { Link } from "@tanstack/react-router";

export default function WellnessOfWeek({ week }) {
  if (!week) return null;
  const { topic, articles = [], quote } = week;

  return (
    <section className="bg-[#F7F7F2]">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71816C]">WELLNESS OF THE WEEK</p>
        <div className="mt-6 grid gap-8 border-y border-[#E3E5DC] py-7 md:grid-cols-[1fr_0.9fr] md:gap-12 md:py-9">
          <div>
            <h2 className="font-display text-4xl font-light leading-[1.05] tracking-tight md:text-5xl">
              {topic.id}
            </h2>
            <p className="mt-5 max-w-md text-[0.95rem] leading-[1.8] text-muted-foreground">
              {topic.blurb}
            </p>
            {quote && (
              <blockquote className="mt-8 border-l border-primary/50 pl-5 font-display text-xl font-light leading-snug tracking-tight text-foreground">
                {quote.text}
                <span className="mt-3 block text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                  {quote.author}
                </span>
              </blockquote>
            )}
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground">
              Reading for this week
            </p>
            <div className="mt-4 flex flex-col gap-4">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  to="/articles/$articleId"
                  params={{ articleId: article.id }}
                  className="group border border-border p-5 transition-colors hover:border-primary/50"
                >
                  <span className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                    {article.author}
                  </span>
                  <span className="mt-2 block font-display text-xl leading-snug tracking-tight text-foreground group-hover:text-primary">
                    {article.title}
                  </span>
                  <span className="mt-2 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground/80">
                    {article.reading_minutes} min read
                  </span>
                </Link>
              ))}
            </div>
            <Link
              to="/articles"
              className="mt-6 inline-block border-b border-primary/50 pb-1 text-[10px] uppercase tracking-[0.22em] text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Browse every reading
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}