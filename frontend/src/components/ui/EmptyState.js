import { cn } from "@/lib/cn";

export default function EmptyState({ icon: Icon, title, text, action, className }) {
  return (
    <div className={cn("mx-auto flex max-w-sm flex-col items-center px-6 py-14 text-center animate-fade-up", className)}>
      {Icon && <div className="mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-brand-soft text-brand"><Icon size={28} /></div>}
      <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
      {text && <p className="mt-1.5 text-[15px] text-muted">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
