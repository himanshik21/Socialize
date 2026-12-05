"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import Avatar from "@/components/ui/Avatar";
import IconButton from "@/components/ui/IconButton";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useAuth } from "@/hooks/useAuth";
import { ago } from "@/lib/format";
import { useDeleteStory } from "@/services/stories";

const DURATION = 5000;

/** Full-screen story player: tap right/left, auto-advances, Esc closes. */
export default function StoryViewer({ groups, startGroup, onClose, onSeen }) {
  const { user } = useAuth();
  const confirm = useConfirm();
  const [g, setG] = useState(startGroup);
  const [s, setS] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const del = useDeleteStory();
  const holdAt = useRef(0);
  // A long press only pauses; it must not also count as a tap.
  const tap = (fn) => () => { if (Date.now() - holdAt.current < 250) fn(); };
  const hold = { onPointerDown: () => { holdAt.current = Date.now(); setPaused(true); }, onPointerUp: () => setPaused(false), onPointerLeave: () => setPaused(false) };

  const group = groups[g];
  const story = group?.stories[s];
  const mine = group?.user._id === user._id;

  const next = useCallback(() => {
    if (!group) return onClose();
    if (s < group.stories.length - 1) { setS(s + 1); setProgress(0); }
    else if (g < groups.length - 1) { onSeen?.(group.user._id); setG(g + 1); setS(0); setProgress(0); }
    else { onSeen?.(group.user._id); onClose(); }
  }, [g, s, group, groups.length, onClose, onSeen]);

  const prev = () => {
    if (s > 0) { setS(s - 1); setProgress(0); }
    else if (g > 0) { setG(g - 1); setS(0); setProgress(0); }
  };

  // progress timer
  useEffect(() => {
    if (paused || !story) return;
    const start = Date.now() - progress * DURATION;
    const id = setInterval(() => {
      const p = (Date.now() - start) / DURATION;
      if (p >= 1) { clearInterval(id); next(); } else setProgress(p);
    }, 50);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, story?._id]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" ? onClose() : e.key === "ArrowRight" ? next() : e.key === "ArrowLeft" && prev();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  });

  const remove = async () => {
    setPaused(true);
    if (await confirm({ title: "Delete this story?", text: "It will disappear for everyone.", confirmLabel: "Delete", danger: true }))
      del.mutate(story._id, { onSuccess: onClose });
    else setPaused(false);
  };

  if (!story) return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/95" role="dialog" aria-modal="true" aria-label="Story viewer">
      <div className="relative h-full w-full max-w-md overflow-hidden bg-black sm:h-[92vh] sm:rounded-[32px]">
        <div className="absolute inset-x-0 top-0 z-20 space-y-3 bg-gradient-to-b from-black/60 to-transparent p-3">
          <div className="flex gap-1">
            {group.stories.map((st, i) => (
              <div key={st._id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                <div className="h-full bg-white" style={{ width: `${i < s ? 100 : i === s ? progress * 100 : 0}%` }} />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 text-white">
            <Avatar src={group.user.profilePicture} name={group.user.fullName} size="sm" />
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{group.user.fullName}</p><p className="text-xs text-white/70">{ago(story.createdAt)}</p></div>
            {mine && <IconButton label="Delete story" onClick={remove} className="!text-white hover:!bg-white/20"><Trash2 size={19} /></IconButton>}
            <IconButton label="Close" onClick={onClose} className="!text-white hover:!bg-white/20"><X size={22} /></IconButton>
          </div>
        </div>

        <div className={cn("grid h-full w-full place-items-center", !story.image && "hero-mesh")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {story.image && <img src={story.image} alt="" className="h-full w-full object-contain" />}
          {story.content && (
            <p className={cn("break-words px-8 text-center font-display font-bold text-white", story.image ? "absolute inset-x-0 bottom-16 text-xl drop-shadow-lg" : "text-3xl")}>{story.content}</p>
          )}
        </div>

        {/* tap zones */}
        <button aria-label="Previous" className="absolute inset-y-16 left-0 z-10 w-1/3" onClick={tap(prev)} {...hold} />
        <button aria-label="Next" className="absolute inset-y-16 right-0 z-10 w-2/3" onClick={tap(next)} {...hold} />
      </div>
    </div>,
    document.body
  );
}
