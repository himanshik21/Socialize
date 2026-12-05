import { forwardRef, useId } from "react";
import { cn } from "@/lib/cn";

const base =
  "w-full rounded-2xl bg-surface border border-line px-4 text-fg placeholder:text-muted/70 " +
  "transition focus:border-brand focus:bg-surface focus:outline-none focus:ring-4 focus:ring-brand/10";

export const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, right, className, id, ...props }, ref
) {
  const auto = useId();
  const inputId = id || auto;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={inputId} className="text-sm font-semibold">{label}</label>}
      <div className="relative">
        {Icon && <Icon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          className={cn(base, "h-12", Icon && "pl-11", right && "pr-12", error && "border-danger focus:border-danger focus:ring-danger/10", className)}
          {...props}
        />
        {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {error ? <p className="text-xs text-danger" role="alert">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ label, error, className, id, ...props }, ref) {
  const auto = useId();
  const taId = id || auto;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={taId} className="text-sm font-semibold">{label}</label>}
      <textarea
        ref={ref}
        id={taId}
        aria-invalid={!!error}
        className={cn(base, "py-3 resize-none", error && "border-danger", className)}
        {...props}
      />
      {error && <p className="text-xs text-danger" role="alert">{error}</p>}
    </div>
  );
});

export default Input;
