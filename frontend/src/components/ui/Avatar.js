import { cn } from "@/lib/cn";

const SIZES = { xs: "h-7 w-7", sm: "h-10 w-10", md: "h-12 w-12", lg: "h-[62px] w-[62px]", xl: "h-28 w-28" };

/** User avatar with initial fallback. `ring` shows the story gradient ring ("new") or a muted one ("seen"). */
export default function Avatar({ src, name = "", size = "md", ring, className }) {
  const inner = (
    <div className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-soft font-bold text-brand", SIZES[size], className)}>
      <span className="text-[0.8em] uppercase">{name.trim()[0] || "?"}</span>
      {src && (
        <img src={src} alt={name} loading="lazy" referrerPolicy="no-referrer"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
          className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
  if (!ring) return inner;
  return (
    <div className={cn("shrink-0 rounded-full p-[3px]", ring === "seen" ? "bg-line" : "story-ring")}>
      <div className="rounded-full bg-surface p-[3px]">{inner}</div>
    </div>
  );
}
