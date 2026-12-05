"use client";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVote } from "@/services/posts";

export default function PollView({ post }) {
  const { poll } = post;
  const vote = useVote();
  const showResults = poll.myVote != null || !poll.active;

  return (
    <div className="mt-4 space-y-2">
      {poll.options.map((o) => {
        const pct = poll.totalVotes ? Math.round((o.votesCount / poll.totalVotes) * 100) : 0;
        const mine = poll.myVote === o._id;
        return (
          <button key={o._id} disabled={!poll.active || vote.isPending}
            onClick={() => poll.myVote !== o._id && vote.mutate({ id: post._id, optionId: o._id })}
            className={cn("relative w-full overflow-hidden rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] font-semibold transition",
              mine ? "border-brand" : "border-transparent bg-surface-2 hover:border-brand/40", !poll.active && "cursor-default")}>
            {showResults && <span className={cn("absolute inset-y-0 left-0 transition-all duration-500", mine ? "bg-brand/20" : "bg-fg/5")} style={{ width: `${pct}%` }} />}
            <span className="relative flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">{mine && <Check size={16} className="text-brand" />}{o.text}</span>
              {showResults && <span className="text-muted">{pct}%</span>}
            </span>
          </button>
        );
      })}
      <p className="px-1 text-xs text-muted">{poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"} · {poll.active ? "Poll open" : "Poll closed"}</p>
    </div>
  );
}
