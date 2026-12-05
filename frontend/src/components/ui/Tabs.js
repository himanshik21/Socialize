"use client";
import { cn } from "@/lib/cn";

/** Segmented pill tabs. items: [{ key, label, icon?, count? }] */
export default function Tabs({ items, value, onChange, className }) {
  return (
    <div role="tablist" className={cn("flex gap-1 rounded-full bg-surface-2/80 p-1", className)}>
      {items.map((t) => (
        <button
          key={t.key} role="tab" aria-selected={value === t.key} aria-label={t.label} onClick={() => onChange(t.key)}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition",
            value === t.key ? "bg-surface text-fg shadow-sm" : "text-muted hover:text-fg"
          )}
        >
          {t.icon && <t.icon size={17} />}
          {t.label}
          {t.count > 0 && <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] text-white">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
