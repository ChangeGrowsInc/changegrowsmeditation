import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { getSharedQuote } from "@/lib/server-fns";
import { SITE_URL, SHARE_IMAGE_URL } from "@/lib/brand";

export const Route = createFileRoute("/_site/q/$quoteId")({
  loader: async ({ params }) => {
    const result = await getSharedQuote({ data: { id: params.quoteId } });
    if (!result) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    const quote = loaderData?.quote;
    const theme = quote?.theme ?? "Wellness";
    const snip = (value, max = 155) => {
      const text = String(value || "").replace(/\s+/g, " ").trim();
      return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
    };
    const title = loaderData?.locked
      ? `A members-only ${theme.toLowerCase()} quote · ChangeGrows`
      : `${theme} quote${quote?.author ? ` by ${quote.author}` : ""} · ChangeGrows`;
    const description = loaderData?.locked
      ? `A ${theme.toLowerCase()} quote from the ChangeGrows library, with a member deep dive.`
      : snip(quote?.text) || `A ${theme.toLowerCase()} quote from the ChangeGrows library.`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `${SITE_URL}/q/${quote?.id ?? ""}` },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: SHARE_IMAGE_URL },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: SHARE_IMAGE_URL },
      ],
      scripts: quote?.text
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Quotation",
                "@id": `https://changegrowsinc.com/q/${quote.id}`,
                text: quote.text,
                spokenByCharacter: { "@type": "Person", name: quote.author || "ChangeGrows" },
                about: { "@type": "Thing", name: quote.theme },
                isPartOf: {
                  "@type": "CollectionPage",
                  name: "The ChangeGrows quote library",
                  url: "https://changegrowsinc.com/quotes",
                },
                publisher: { "@type": "Organization", name: "ChangeGrows" },
              }),
            },
          ]
        : undefined,
    };
  },
  component: SharedQuotePage,
});

function SharedQuotePage() {
  const loaded = Route.useLoaderData();
  const data = loaded;

  const { quote, locked } = data;

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-6 py-16 md:px-10 md:py-24">
      <Link
        to="/quotes"
        className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        The library
      </Link>

      <div className="mt-10 rounded-2xl border border-border bg-card p-8 md:p-12">
        <p className="text-[10px] uppercase tracking-[0.26em] text-primary">{quote.theme}</p>

        {locked ? (
          <>
            <Lock className="mt-6 h-4 w-4 text-primary" />
            <h1 className="mt-4 font-display text-3xl font-light leading-snug tracking-tight md:text-4xl">
              That's a Member feature.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-[1.8] text-muted-foreground">
              The full reading and reflection are included with membership. The rest of the library is open to read.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4 text-sm">
              <Link to="/quotes" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Continue with free quotes</Link>
              <Link to="/membership" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Membership details</Link>
            </div>
          </>
        ) : (
          <>
            <blockquote className="mt-7 font-display text-3xl font-light leading-[1.2] tracking-tight md:text-5xl md:leading-[1.1]">
              <span className="text-primary/60">“</span>
              {quote.text}
              <span className="text-primary/60">”</span>
            </blockquote>
            <p className="mt-7 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
              {quote.author}
            </p>

            

            <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-border pt-6">
              <Link
                to="/quotes"
                search={{ theme: quote.theme }}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-primary-foreground transition-opacity hover:opacity-90"
              >
                More on {quote.theme.toLowerCase()}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/membership"
                className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
              >
                Membership details
              </Link>
            </div>
          </>
        )}
      </div>

      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
        Shared from ChangeGrowsInc.com. A library of language and small practices, not a substitute
        for clinical care.
      </p>
    </section>
  );
}