import { Link } from "@tanstack/react-router";
import SaveButton from "@/components/articles/SaveButton";

export default function ArticleCard({ article, saved = false, onSave }) {
  return (
    <article className="border-b border-border py-7">
      <div className="flex items-start justify-between gap-5">
        <Link
          to="/articles/$articleId"
          params={{ articleId: article.id }}
          className="group min-w-0 flex-1"
        >
          <span className="text-[9px] uppercase tracking-[0.24em] text-primary">
            {article.topic}
          </span>
          <h3 className="mt-3 font-display text-2xl font-light leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary md:text-[1.75rem]">
            {article.title}
          </h3>
          <div className="mt-4 max-w-2xl space-y-4 text-sm leading-[1.85] text-foreground/85">
            {(article.editorial_reflection || article.summary).split(/\n\s*\n/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/80">
            {article.author}
            {article.publication_year ? ` · ${article.publication_year}` : ""}
            {` · ${article.reading_minutes} min read`}
            {article.tier === "member" ? " · Members" : ""}
          </p>
        </Link>
        {onSave && (
          <SaveButton
            saved={saved}
            onToggle={() =>
              onSave({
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
              })
            }
          />
        )}
      </div>
    </article>
  );
}