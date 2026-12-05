import { RefreshCw, TriangleAlert } from "lucide-react";
import Button from "./Button";

export default function ErrorState({ error, onRetry, title = "That didn't load" }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-danger/10 text-danger"><TriangleAlert size={28} /></div>
      <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-[15px] text-muted">{error?.message || "Something went wrong."}</p>
      {onRetry && <Button variant="ghost" size="sm" icon={RefreshCw} className="mt-5" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
