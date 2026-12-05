"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Small popover menu.
 * items: [{ label, icon, onClick, danger }] or { divider: true }. `header` renders above the items.
 */
export default function Menu({ trigger, items, header, align = "right", up = false, className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => (e.type === "keydown" ? e.key === "Escape" && setOpen(false) : !ref.current?.contains(e.target) && setOpen(false));
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>{trigger}</div>
      {open && (
        <div role="menu" className={cn(
          "absolute z-50 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-float animate-fade-up",
          up ? "bottom-full mb-2" : "mt-2",
          align === "right" ? "right-0" : "left-0"
        )}>
          {header && <div className="px-3 pb-2 pt-2">{header}</div>}
          {header && <div className="mx-2 mb-1 h-px bg-line" />}
          {items.filter(Boolean).map((it, i) => it.divider ? (
            <div key={`d${i}`} className="mx-2 my-1 h-px bg-line" />
          ) : (
            <button
              key={it.label} role="menuitem"
              onClick={() => { setOpen(false); it.onClick?.(); }}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold transition hover:bg-surface-2",
                it.danger && "text-danger"
              )}
            >
              {it.icon && <it.icon size={17} />}{it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
