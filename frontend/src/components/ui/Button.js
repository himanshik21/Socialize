import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import Spinner from "./Spinner";

const VARIANTS = {
  primary: "bg-brand text-white shadow-[0_8px_20px_-6px_rgb(var(--brand)/0.6)] hover:brightness-110",
  dark: "bg-fg text-bg hover:opacity-90",
  soft: "bg-brand-soft text-brand hover:brightness-95",
  ghost: "bg-surface text-fg border border-line hover:bg-surface-2",
  outline: "border border-line text-fg hover:bg-surface-2",
  danger: "bg-danger text-white hover:opacity-90",
  link: "text-brand hover:underline px-0",
};
const SIZES = { sm: "h-9 px-4 text-[13px]", md: "h-11 px-6 text-sm", lg: "h-[52px] px-8 text-base" };

const Button = forwardRef(function Button(
  { variant = "primary", size = "md", loading = false, block = false, className, children, disabled, icon: Icon, ...props }, ref
) {
  return (
    <button
      ref={ref} disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-bold transition active:scale-[.97]",
        "select-none disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant], variant !== "link" && SIZES[size], block && "w-full", className
      )}
      {...props}
    >
      {loading ? <Spinner size={16} /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
});
export default Button;
