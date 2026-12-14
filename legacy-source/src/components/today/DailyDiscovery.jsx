import { Link } from "@tanstack/react-router";

export default function DailyDiscovery({ daily }) {
  if (!daily?.article) return null;
  const { article, quote } = daily;

  return (
    <section className="bg-[#F7F7F2]">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71816C]">TODAY'S DISCOVERY</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            A new one every morning
          </p>
        </div>

        <div className="mt-6 grid gap-8 border-y border-[#E3E5DC] py-7 md:grid-cols-2 md:gap-12 md:py-9">
          <div>
            <span className="text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
              {article.topic}
            </span>
            <h2 className="mt-3 font-display text-3xl font-light leading-[1.1] tracking-tight md:text-4xl">
              {article.title}
            </h2>
            <p className="mt-4 text-[0.95rem] leading-[1.8] text-muted-foreground">
              {article.summary}
            </p>
            <p className="mt-5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/80">
              {article.author} · {article.reading_minutes} min read
            </p>
            <Link
              to="/articles/$articleId"
              params={{ articleId: article.id }}
              className="mt-6 inline-block border-b border-primary/50 pb-1 text-[10px] uppercase tracking-[0.22em] text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Read it
            </Link>
          </div>

          {quote && (
            <div className="border-l border-border pl-6 md:pl-10">
              <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                And a line for the day
              </p>
              <blockquote className="mt-4 font-display text-2xl font-light leading-[1.2] tracking-tight text-foreground md:text-[1.9rem]">
                {quote.text}
              </blockquote>
              <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {quote.author}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}