"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import Avatar from "@/components/ui/Avatar";
import Skeleton from "@/components/ui/Skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useStories } from "@/services/stories";
import { useComposer } from "@/components/layout/ComposerContext";
import StoryViewer from "./StoryViewer";

/** Tall story cards: create tile first, then yours and friends' (gradient ring = unseen). */
export default function StoriesBar() {
  const { user } = useAuth();
  const { data: groups, isLoading, isError } = useStories();
  const { openStory } = useComposer();
  const [viewing, setViewing] = useState(null);
  const [seen, setSeen] = useState(() => new Set());

  if (isError) return null; // stories are non-critical

  const ordered = (groups || []).map((g, i) => ({ g, i }));
  const Card = ({ g, i }) => {
    const last = g.stories[g.stories.length - 1];
    const mine = g.user._id === user._id;
    return (
      <button onClick={() => setViewing(i)} aria-label={`View ${mine ? "your" : g.user.fullName + "'s"} story`}
        className="group relative h-[176px] w-[116px] shrink-0 overflow-hidden rounded-3xl text-left shadow-soft transition active:scale-[.97] md:h-[190px] md:w-[124px]">
        {last.image ? <img src={last.image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="hero-mesh absolute inset-0" />}
        {!last.image && last.content && <p className="absolute inset-x-3 top-1/2 line-clamp-4 -translate-y-1/2 text-center text-sm font-bold text-white">{last.content}</p>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
        <div className="absolute left-2.5 top-2.5"><Avatar src={g.user.profilePicture} name={g.user.fullName} size="sm" ring={seen.has(g.user._id) ? "seen" : "new"} className="!h-8 !w-8" /></div>
        <p className="absolute inset-x-3 bottom-2.5 truncate text-sm font-bold text-white">{mine ? "Your story" : g.user.fullName.split(" ")[0]}</p>
      </button>
    );
  };

  return (
    <>
      <div className="no-scrollbar -mx-4 mb-5 flex gap-3 overflow-x-auto px-4 py-1 md:mx-0 md:px-0" aria-label="Stories">
        <button onClick={openStory} aria-label="Create story"
          className="glass relative flex h-[176px] w-[116px] shrink-0 flex-col items-center overflow-hidden rounded-3xl pt-4 transition active:scale-[.97] md:h-[190px] md:w-[124px]">
          <Avatar src={user.profilePicture} name={user.fullName} size="md" />
          <span className="absolute left-1/2 top-[62px] grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full border-[3px] border-surface bg-brand text-white md:top-[66px]"><Plus size={14} strokeWidth={3} /></span>
          <span className="mt-auto pb-3 text-sm font-bold leading-4">Create<br />story</span>
        </button>

        {isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-[176px] w-[116px] shrink-0 rounded-3xl md:h-[190px] md:w-[124px]" />)}
        {ordered.map(({ g, i }) => <Card key={g.user._id} g={g} i={i} />)}
        {!isLoading && !ordered.length && (
          <div className={cn("flex h-[176px] min-w-[200px] flex-1 items-center rounded-3xl border border-dashed border-line px-5 text-sm text-muted md:h-[190px]")}>
            Stories from you and your friends appear here for 24 hours.
          </div>
        )}
      </div>

      {viewing !== null && groups?.[viewing] && (
        <StoryViewer groups={groups} startGroup={viewing} onSeen={(id) => setSeen((s) => new Set(s).add(id))} onClose={() => setViewing(null)} />
      )}
    </>
  );
}
