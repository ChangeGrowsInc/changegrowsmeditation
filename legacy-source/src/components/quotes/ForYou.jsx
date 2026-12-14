import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { listRecommendedQuotes } from "@/lib/recommend-fns";

export default function ForYou() {
  const load = useServerFn(listRecommendedQuotes);
  const [state, setState] = useState({ themes: [], items: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (active) setState(result ?? { themes: [], items: [] });
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [load]);

  const { themes, items } = state;

  return (
    <section className="rounded-2xl border border-border bg-card/50 p-8">
      <h2 className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
        Picked for you
      </h2>

      {loading ? (
        <Loader2 className="mt-5 h-5 w-5 animate-spin text-primary" />
      ) : themes.length === 0 ? (
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          Save a few quotes and this space starts to learn what steadies you.{" "}
          <Link to="/quotes" className="text-primary hover:underline">
            Browse the library
          </Link>
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-muted-foreground">
            From what you keep saving: {themes.join(" · ")}
          </p>

          {items.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              You have read your way through these themes.{" "}
              <Link to="/quotes" className="text-primary hover:underline">
                Widen the search
              </Link>
            </p>
          ) : (
            <ul className="mt-6 space-y-8">
              {items.map((item) => (
                <li key={item.id} className="border-t border-border pt-6 first:border-t-0 first:pt-0">
                  <p className="font-display text-2xl font-light leading-snug tracking-tight">
                    “{item.text}”
                  </p>
                  <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {item.author} · {item.theme}
                  </p>

                  {item.reading ? (
                    <div className="mt-4 space-y-3 border-l border-primary/30 pl-4">
                      <p className="text-sm leading-relaxed text-foreground/85">
                        {item.reading}
                      </p>
                      {item.action && (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          <span className="text-[10px] uppercase tracking-[0.18em] text-primary">
                            Try today
                          </span>
                          <br />
                          {item.action}
                        </p>
                      )}
                    </div>
                  ) : item.hasDeepDive ? (
                    <p className="mt-4 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Deep dive ·{" "}
                      <Link to="/membership" className="text-primary hover:underline">
                        For members
                      </Link>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}