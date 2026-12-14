import { cn } from "@/lib/utils";

export default function ThemeIndex({ themes, active, onChange }) {
  return (
    <nav
      aria-label="Browse by theme"
      className="flex flex-nowrap gap-x-6 overflow-x-auto whitespace-nowrap pb-3 md:flex-wrap md:gap-x-9 md:overflow-visible md:pb-1"
    >
      {["All", ...themes].map((item) => {
        const isActive = item === active;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-pressed={isActive}
            className={cn(
              "shrink-0 border-b pb-1 font-display text-lg tracking-tight transition-colors md:text-xl",
              isActive
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {item}
          </button>
        );
      })}
    </nav>
  );
}