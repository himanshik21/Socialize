import { forwardRef } from "react";
import { cn } from "@/lib/cn";

/** Round by default; `square` gives the rounded-square tiles used in headers. */
const IconButton = forwardRef(function IconButton(
  { label, active, square, className, children, size = "md", ...props }, ref
) {
  return (
    <button
      ref={ref} aria-label={label} title={label}
      className={cn(
        "grid place-items-center transition active:scale-90 disabled:opacity-50",
        square ? "rounded-2xl glass" : "rounded-full",
        size === "sm" ? "h-8 w-8" : "h-11 w-11",
        active ? "bg-brand-soft text-brand" : "text-fg/70 hover:text-fg",
        !square && !active && "hover:bg-surface-2",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
export default IconButton;
