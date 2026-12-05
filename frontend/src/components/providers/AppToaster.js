"use client";
import { Toaster } from "sonner";
import { Check, Info, TriangleAlert, X } from "lucide-react";
import Spinner from "@/components/ui/Spinner";

const Badge = ({ className, children }) => (
  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white ${className}`}>{children}</span>
);

/** Frosted pill toasts with a colored icon tile, matching the rest of the UI. */
export default function AppToaster() {
  return (
    <Toaster
      position="top-center"
      gap={10}
      offset={20}
      visibleToasts={3}
      icons={{
        success: <Badge className="bg-emerald-500 shadow-[0_6px_14px_-4px_rgba(16,185,129,.7)]"><Check size={18} strokeWidth={3} /></Badge>,
        error: <Badge className="bg-pink shadow-[0_6px_14px_-4px_rgba(255,59,92,.7)]"><X size={18} strokeWidth={3} /></Badge>,
        warning: <Badge className="bg-amber-500"><TriangleAlert size={17} /></Badge>,
        info: <Badge className="bg-brand shadow-[0_6px_14px_-4px_rgb(var(--brand)/.7)]"><Info size={18} /></Badge>,
        loading: <Badge className="bg-brand"><Spinner size={17} /></Badge>,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "glass !flex w-full max-w-[calc(100vw-32px)] items-center gap-3 rounded-[22px] py-2.5 pl-2.5 pr-6 shadow-float sm:w-auto sm:min-w-[320px] sm:max-w-[420px]",
          icon: "!m-0 !h-9 !w-9 shrink-0",
          content: "min-w-0",
          title: "text-[15px] font-bold leading-5 text-fg",
          description: "text-sm leading-5 text-muted",
          actionButton: "rounded-full bg-fg px-4 py-1.5 text-sm font-bold text-bg",
        },
      }}
    />
  );
}
