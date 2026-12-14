import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { getSessionCards } from "@/lib/server-fns";
import ThemeIndex from "@/components/quotes/ThemeIndex";
import SessionCardSheet from "@/components/professionals/SessionCardSheet";
import PrintCardsButton from "@/components/professionals/PrintCardsButton";
import { Image } from "@/components/ui/image";
import { IMAGERY } from "@/lib/imagery";
import { isOwnerAdmin, readAdminFreePreview } from "@/lib/owner-testing";

export const Route = createFileRoute("/_site/session-cards")({
  head: () => ({
    meta: [
      { title: "Printable session cards · ChangeGrows" },
      {
        name: "description",
        content:
          "Print a themed set of ChangeGrows quote cards for your therapy room, waiting area or group session.",
      },
    ],
  }),
  validateSearch: (search) => ({
    theme: typeof search.theme === "string" && search.theme ? search.theme : undefined,
    print: search.print === "1" ? "1" : undefined,
  }),
  component: SessionCardsPage,
});

function SessionCardsPage() {
  const { user, isAuthenticated, isLoadingAuth } = useAuth();
  const ownerAdmin = isOwnerAdmin(user);
  const [adminFreePreview, setAdminFreePreview] = useState(() => ownerAdmin && readAdminFreePreview());
  const { theme: themeParam, print } = Route.useSearch();

  const [themes, setThemes] = useState([]);
  const [theme, setTheme] = useState(themeParam ?? "All");
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    setTheme(themeParam ?? "All");
  }, [themeParam]);

  useEffect(() => {
    base44.entities.Quote
      .list({ distinct: "theme" })
      .then((result) => setThemes((result?.items ?? []).filter(Boolean)))
      .catch(() => setThemes([]));
  }, []);

  useEffect(() => {
    if (!ownerAdmin) return undefined;
    const syncPreview = () => setAdminFreePreview(readAdminFreePreview());
    syncPreview();
    window.addEventListener("cg-admin-preview-changed", syncPreview);
    return () => window.removeEventListener("cg-admin-preview-changed", syncPreview);
  }, [ownerAdmin]);

  useEffect(() => {
    let active=true,sequence=0;
    setQuotes([]);setIsMember(false);setChecking(true);
    async function refresh(){
      const seq=++sequence;
      if(!isAuthenticated||!user||(ownerAdmin&&adminFreePreview)){setIsMember(false);setQuotes([]);setChecking(false);return;}
      setLoading(true);
      try{
        const result=await getSessionCards({data:{theme}});
        if(active&&seq===sequence){setIsMember(result.allowed===true);setQuotes(result.allowed?result.quotes:[]);}
      }catch{if(active&&seq===sequence){setIsMember(false);setQuotes([]);}}
      finally{if(active&&seq===sequence){setChecking(false);setLoading(false);}}
    }
    refresh();
    window.addEventListener("focus",refresh);
    const timer=setInterval(refresh,60000);
    return()=>{active=false;clearInterval(timer);window.removeEventListener("focus",refresh);};
  }, [isAuthenticated,user?.id,ownerAdmin,adminFreePreview,theme]);

  // A card sheet opened from the print button asks for the print dialog itself.
  const printedOnce = useRef(false);
  useEffect(() => {
    if (!isMember || checking || print !== "1" || loading || quotes.length === 0 || printedOnce.current) return;
    printedOnce.current = true;
    const timer = setTimeout(() => window.print(), 600);
    return () => clearTimeout(timer);
  }, [print, loading, quotes.length,isMember,checking]);

  if (isLoadingAuth || checking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  if (!isMember) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <h1 className="mt-6 font-display text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
          Printable session cards
        </h1>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          Members print up to 40 quotes at a time as cards: pick a feeling, print the sheet, cut along the
          lines. Use them as session openers, in a waiting area, or in a group where people choose
          the line that fits.
        </p>
        <div className="mt-8 rounded-2xl border border-border bg-card p-8">
          <p className="font-display text-2xl font-light leading-snug tracking-tight">
            “The obstacle is the way.”
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            A sample card · ChangeGrows
          </p>
        </div>

        <figure className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
          <Image
            src={IMAGERY.sessionCards.src}
            alt={IMAGERY.sessionCards.alt}
            fittingType="fill"
            className="aspect-[16/9] w-full object-cover"
          />
        </figure>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/membership"
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
          >
            Membership details
          </Link>
          {!isAuthenticated && (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3.5 text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Sign in
            </Link>
          )}
        </div>
      </section>
    );
  }

  return (
    <div>
      <section className="no-print border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.3em] text-primary">
                Printable session cards
              </p>
              <h1 className="mt-5 font-display text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
                Print a set for the room.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Choose a feeling, then print. Two cards per row, sized for US Letter or A4, and
                clean in black and white.
              </p>
            </div>
            {!loading && quotes.length > 0 && <PrintCardsButton
              printHref={`/session-cards?theme=${encodeURIComponent(theme)}&print=1`}
            />}
          </div>

          <div className="no-print mt-8 border-t border-border pt-6">
            <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground">
              Browse by feeling
            </p>
            <div className="mt-4">
              <ThemeIndex themes={themes} active={theme} onChange={setTheme} />
            </div>
          </div>

          <div className="mt-8 grid gap-4 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground sm:grid-cols-3">
            <p>
              <span className="text-foreground">Paper.</span> US Letter or A4 at 100% scale, not
              fit to page.
            </p>
            <p>
              <span className="text-foreground">Ink.</span> Prints clean in black and white. Color
              is optional.
            </p>
            <p>
              <span className="text-foreground">Cutting.</span> Cut along the borders and keep the
              set in the room.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 print:max-w-none print:px-0 print:py-0">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : quotes.length === 0 ? (
          <p className="border-t border-border pt-10 font-display text-2xl font-light text-muted-foreground">
            Nothing to print for that feeling yet.
          </p>
        ) : (
          <SessionCardSheet quotes={quotes} theme={theme} />
        )}
      </section>
    </div>
  );
}