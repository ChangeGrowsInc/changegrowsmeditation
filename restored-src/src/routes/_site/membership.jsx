import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { createStripeMembershipCheckout } from "@/lib/membership-fns";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMAGERY } from "@/lib/imagery";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { fetchMembership } from "@/lib/membership";
import { plans } from "@/data/plans";
import { shareMeta } from "@/lib/brand";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_site/membership")({
  head: () => ({
    meta: [
      { title: "Membership · ChangeGrows" },
      {
        name: "description",
        content:
          "Explore ChangeGrows membership: meditation and breathwork tools, guided wellness practices, the full reading library, and saved practice history. $9 a month or $84 a year.",
      },
      ...shareMeta({
        title: "Membership · ChangeGrows",
        description:
          "Explore ChangeGrows membership: meditation and breathwork tools, guided wellness practices, the full reading library, and saved practice history. $9 a month or $84 a year.",
        path: "/membership",
      }),
    ],
  }),
  validateSearch: (search) => ({
    checkout: search.checkout === "canceled" ? "canceled" : undefined,
    plan: ["member-monthly", "member-annual"].includes(search.plan) ? search.plan : undefined,
    ref: typeof search.ref === "string" && /^[A-Za-z0-9]{6,16}$/.test(search.ref) ? search.ref.toUpperCase() : undefined,
  }),
  component: MembershipPage,
});

const faqs = [
  {
    q: "How does the free trial work?",
    a: "The monthly membership includes a 7-day free trial for eligible new members. When you join through a member referral link, your first month is free instead. We take a card at checkout, and you can cancel before the trial ends. Each person gets one trial, and the yearly plan is paid in full up front with no trial.",
  },
  {
    q: "What do members actually get?",
    a: "Free access includes the meditation timer at every duration, steady breathing, and the rain soundscape. Members get customizable meditation backgrounds, box breathing, longer exhales, 4–7–8 breathing, all five soundscapes, expanded morning and evening routines, the complete quote-reading library, and new writing each week.",
  },
  {
    q: "Can I cancel whenever I want?",
    a: "Yes. Open your account, choose Cancel membership, and confirm. That is the whole process. No email, no retention call, no cancellation maze. You keep access until the end of the period you have already paid for.",
  },
  {
    q: "Is this therapy?",
    a: "No, and we won't pretend otherwise. ChangeGrows is written with practising therapists, but it is a library of language and small practices, not a substitute for clinical care. If you're in crisis, please contact a local emergency service.",
  },
  {
    q: "Who processes payments?",
    a: "Checkout, receipts and card details are handled securely by Stripe. We never see or store your card number. Membership opens as soon as we verify your successful payment.",
  },
];

function MembershipPage() {
  const { user, isAuthenticated, isLoadingAuth } = useAuth();
  const [busy, setBusy] = useState(null);
  const [membership, setMembership] = useState(null);
  const navigate = useNavigate();
  const { checkout: checkoutStatus, plan: selectedPlan, ref: referralCode } = Route.useSearch();
  const beginCheckout = useServerFn(createStripeMembershipCheckout);
  const { mutateAsync: startStripeCheckout } = useMutation({ mutationFn: beginCheckout });

  useEffect(() => {
    if (!user) {
      setMembership(null);
      return;
    }
    fetchMembership(user)
      .then(setMembership)
      .catch(() => setMembership(null));
  }, [user]);

  const startCheckout = useCallback(async (productId) => {
    if (!isAuthenticated) {
      const referralQuery = referralCode ? `&ref=${encodeURIComponent(referralCode)}` : "";
      await navigate({ to: "/login", search: { returnTo: `/membership?plan=${productId}${referralQuery}` } });
      return;
    }
    setBusy(productId);
    try {
      const response = await startStripeCheckout({ data: { productId, ...(referralCode ? { referralCode } : {}) } });
      if (response.alreadyMember) {
        await navigate({ to: "/account" });
        setBusy(null);
        return;
      }
      const redirectUrl = response?.redirectUrl;
      if (!redirectUrl) throw new Error("Checkout did not return a redirect");
      window.location.href = redirectUrl;
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Could not start checkout. Please try again.");
      setBusy(null);
    }
  }, [isAuthenticated, navigate, referralCode, startStripeCheckout]);

  const member = plans.find((plan) => plan.id === "member");

  return (
    <div className="bg-white text-[#183126]">
      <section className="relative overflow-hidden bg-[#143b29] text-white">
        <div className="absolute inset-0 opacity-45" style={{background:"radial-gradient(ellipse at 80% 0%, #91c46a, transparent 65%)"}}/>
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-6 py-12 md:grid-cols-2 md:px-10 md:py-16">
          <div>
            <p className="mb-4 text-sm font-medium text-[#cce5b8]">ChangeGrows Wellness</p>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">Wellness.<br/>Unlocked.</h1>
            <p className="mt-5 text-lg text-white/85">Your complete wellness experience.</p>
            <a href="#membership-plans" className="mt-7 inline-flex items-center gap-3 rounded-md bg-white px-6 py-3.5 font-semibold text-[#173d29]">Explore plans <ArrowRight size={18}/></a>
          </div>
          <div role="img" aria-label="A luminous vertical meditation form expanding and contracting gently like a breath" className="relative mx-auto aspect-[5/6] w-full max-w-[360px] overflow-hidden">
            <style>{`@keyframes wellness-breathe {0%,100%{transform:scale(.94, .98);opacity:.76}50%{transform:scale(1.04,1.015);opacity:1}} .wellness-breathe{transform-origin:50% 50%;animation:wellness-breathe 10s ease-in-out infinite} @keyframes wellness-in {0%,49.99%{opacity:1}50%,100%{opacity:0}} @keyframes wellness-out {0%,49.99%{opacity:0}50%,100%{opacity:1}} @keyframes wellness-orb {0%,100%{transform:scale(.72)}50%{transform:scale(1.35)}} .wellness-orb{transform-origin:180px 216px;animation:wellness-orb 10s ease-in-out infinite}.wellness-in{animation:wellness-in 10s linear infinite}.wellness-out{animation:wellness-out 10s linear infinite}@media(prefers-reduced-motion:reduce){.wellness-breathe,.wellness-orb,.wellness-in,.wellness-out{animation:none}.wellness-in,.wellness-out{display:none}}`}</style>
            <svg viewBox="0 0 360 432" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <defs><linearGradient id="wellness-form" x1="0%" y1="100%" x2="100%" y2="0%"><stop stopColor="#467c55"/><stop offset=".48" stopColor="#a6d89b"/><stop offset="1" stopColor="#f1f9d8"/></linearGradient><radialGradient id="wellness-light"><stop stopColor="#c2e8a6" stopOpacity=".22"/><stop offset="1" stopColor="#c2e8a6" stopOpacity="0"/></radialGradient></defs>
              <ellipse cx="180" cy="216" rx="172" ry="205" fill="url(#wellness-light)"/>
              <g className="wellness-breathe">
                {Array.from({length:36},(_,i)=>{const t=i/35;return <path key={i} d={`M 180 22 C ${180+145*t} ${48+30*t}, ${180+155*t} ${145+15*t}, ${180+62*t} 216 C ${180+155*t} ${287-15*t}, ${180+145*t} ${384-30*t}, 180 410 C ${180-145*t} ${384-30*t}, ${180-155*t} ${287-15*t}, ${180-62*t} 216 C ${180-155*t} ${145+15*t}, ${180-145*t} ${48+30*t}, 180 22 Z`} fill="none" stroke="url(#wellness-form)" strokeWidth=".85" opacity={.28+t*.65}/>})}
              </g>
              <g className="wellness-orb"><circle cx="180" cy="216" r="17" fill="#ccebb0" fillOpacity=".22" stroke="#e7f7cf" strokeWidth="1"/><circle cx="180" cy="216" r="7" fill="#e7f7cf"/></g>
              <text x="180" y="254" textAnchor="middle" fill="#f1f9e7" fontSize="12" letterSpacing="1.2" className="wellness-in">Breathe in</text>
              <text x="180" y="254" textAnchor="middle" fill="#f1f9e7" fontSize="12" letterSpacing="1.2" className="wellness-out">Breathe out</text>
            </svg>
          </div>
        </div>
      </section>
      <section id="membership-plans" className="mx-auto max-w-5xl scroll-mt-8 px-6 py-12 md:py-16">
        <h2 className="mb-8 text-center text-3xl font-semibold tracking-tight md:text-4xl">Choose what feels right.</h2>
        {checkoutStatus==="canceled"&&<p role="status" className="mb-4 text-center text-sm">Checkout canceled. No membership was started.</p>}
        <div className="grid gap-5 md:grid-cols-2">
          {plans.map(plan=><article key={plan.id} className={"flex flex-col rounded-lg border p-6 md:p-8 "+(plan.id==="member"?"border-[#43764b] bg-[#f0f6ed]":"border-[#dce3dc] bg-white")}>
            <h3 className="text-xl font-semibold">{plan.name}</h3>
            <p className="mt-4 text-5xl font-semibold tracking-tight">{plan.price}<span className="ml-2 text-sm font-normal text-[#526357]">{plan.cadence}</span></p>
            <p className="mt-2 text-sm text-[#526357]">{plan.id==="member"?"$84 billed yearly also available":"No card required"}</p><p className="mt-4 text-sm leading-relaxed text-[#526357]">{plan.id==="member"?"Everything in Free, plus more ways to personalize your practice and explore the reading library.":"A complete basic meditation practice, without a subscription."}</p>
            <div className="mt-6">
            {plan.id==="member"?(membership?.isMember?<Link to="/account" className="block rounded-md bg-[#24573a] px-4 py-3 text-center font-medium text-white">Manage membership</Link>:<div className="space-y-2">
              {selectedPlan&&<p role="status" className="text-sm">Review your membership choice below before continuing to checkout.</p>}
              <p className="text-sm leading-relaxed">$9 every month. Eligible new members receive a 7-day trial, or 30 days with an eligible referral. Otherwise payment is due today.</p>
              <button disabled={busy!==null||isLoadingAuth} onClick={()=>startCheckout(member.products.monthly)} className="flex w-full items-center justify-center gap-2 rounded-md bg-[#24573a] px-4 py-3 font-semibold text-white disabled:opacity-60">{busy===member.products.monthly&&<Loader2 className="h-4 w-4 animate-spin"/>}Continue with monthly</button>
              <p className="pt-3 text-sm leading-relaxed">$84 charged today and every year until canceled. No annual trial.</p>
              <button disabled={busy!==null||isLoadingAuth} onClick={()=>startCheckout(member.products.annual)} className="flex w-full items-center justify-center gap-2 rounded-md border border-[#43764b] px-4 py-3 font-medium disabled:opacity-60">{busy===member.products.annual&&<Loader2 className="h-4 w-4 animate-spin"/>}Continue with yearly · $84</button>
              <p className="text-xs leading-relaxed text-[#526357]">Card required. Both plans renew automatically. Cancel from your account before renewal or trial expiry to avoid the next charge. Review your exact total and trial eligibility at Stripe checkout. <Link to="/terms" className="underline">Terms</Link> · <Link to="/privacy" className="underline">Privacy</Link></p>
            </div>):<Link to={plan.href} className="block rounded-md border border-[#a9b9ab] px-4 py-3 text-center font-medium">Get started</Link>}
            </div>
            <ul className="mt-6 space-y-3 border-t border-[#d3ded1] pt-6">
              {(plan.id==="free"?["Free quote library","Meditation timer — all durations free","Steady breathing","Rain soundscape","Daily check-ins and selected practices","Saved quotes","Boho wellness assistance"]:["Complete reading library","Custom meditation backgrounds","All breathing patterns and soundscapes","Expanded daily routines","Unlimited saved readings and history","Expanded wellness collections","Personalized Boho coaching and journaling","Boho creation and task assistance"]).map(f=><li key={f} className="flex items-start gap-3 text-sm"><Check size={17} className="mt-0.5 shrink-0 text-[#34734a]"/>{f}</li>)}
            </ul>
          </article>)}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm"><Link to="/gift" className="underline underline-offset-4">Gift a year · $72</Link>{isAuthenticated&&<Link to="/account" className="underline underline-offset-4">Manage membership</Link>}<span className="text-[#526357]">Secure checkout by Stripe · USD</span></div>
      </section>
      <section className="bg-[#f3f6f0]">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16">
          <h2 className="mb-7 text-3xl font-semibold tracking-tight">More with Member.</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[["Practice backgrounds",IMAGERY.readingRoom],["Breathwork",IMAGERY.gathas],["Soundscapes",IMAGERY.today],["Reading library",IMAGERY.journey],["Room Display",IMAGERY.atmosphere[1]]].map(([title,image])=><figure key={title} className="relative overflow-hidden rounded-md"><Image src={image.src} alt={image.alt} fittingType="fill" className="aspect-[4/5] w-full object-cover"/><figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pb-4 pt-12 text-base font-semibold text-white">{title}</figcaption></figure>)}
          </div>
        </div>
      </section>
      <section className="border-t border-border">
        <div className="mx-auto max-w-3xl px-6 py-16 md:px-10 md:py-20">
          <h2 className="text-3xl font-semibold tracking-tight">Common questions</h2>
          <Accordion type="single" collapsible className="mt-8">
            {faqs.map((item) => (
              <AccordionItem key={item.q} value={item.q} className="border-border">
                <AccordionTrigger className="text-left font-body text-sm text-foreground">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-[#526357]">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </div>
  );
}