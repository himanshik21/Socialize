"use client";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import IconButton from "./IconButton";

/** Frosted dialog on desktop, bottom sheet on mobile. Esc / backdrop click closes. */
export default function Modal({ open, onClose, title, children, className, hideClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
          <motion.div className="absolute inset-0 bg-[#0b1030]/40 backdrop-blur-md"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ y: 60, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 340 }}
            className={cn("relative max-h-[92vh] w-full overflow-y-auto rounded-t-[32px] bg-surface shadow-float sm:max-w-lg sm:rounded-[32px]", className)}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line sm:hidden" />
            {(title || !hideClose) && (
              <div className="sticky top-0 z-10 flex items-center justify-between bg-surface px-6 pb-2 pt-4">
                <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
                {!hideClose && <IconButton label="Close" onClick={onClose} className="-mr-2"><X size={20} /></IconButton>}
              </div>
            )}
            <div className={cn(title ? "px-6 pb-6" : "")}>{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
