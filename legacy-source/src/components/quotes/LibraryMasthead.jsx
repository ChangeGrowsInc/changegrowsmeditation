import { Search, X, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export default function LibraryMasthead({ search, onSearchChange }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 md:pt-12">
      <div className="cg-wellness-library-hero rounded-xl bg-gradient-to-br from-[#214b3d] to-[#47766b] px-6 py-8 text-white sm:px-9 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Quote library</h1>
          <Link to="/quote-generator" className="inline-flex items-center gap-2 rounded-md border border-white/40 px-3 py-2 text-sm font-medium hover:bg-white/10">Quote generator <ArrowUpRight size={15}/></Link>
        </div>
        <div className="relative mt-6 max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#42634b]" />
          <input type="search" aria-label="Search quotes, authors or feelings" value={search} onChange={e=>onSearchChange(e.target.value)} placeholder="Search quotes, authors or feelings" className="h-12 w-full rounded-lg border border-white/30 bg-white pl-12 pr-12 text-sm text-[#203b30] placeholder:text-[#66766c] focus:outline-none focus:ring-2 focus:ring-white/70"/>
          {search && <button type="button" onClick={()=>onSearchChange("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#42634b]"><X size={18}/></button>}
        </div>
      </div>
    </header>
  );
}