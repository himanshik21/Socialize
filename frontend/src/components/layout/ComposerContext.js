"use client";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import PostComposer from "@/components/post/PostComposer";
import StoryComposer from "@/components/story/StoryComposer";

const Ctx = createContext(null);

/** Lets any button open the "new post" / "new story" sheets. */
export function ComposerProvider({ children }) {
  const [postOpen, setPost] = useState(false);
  const [storyOpen, setStory] = useState(false);
  const [mode, setMode] = useState(null);

  const value = useMemo(() => ({
    // openPost() or openPost("photo" | "poll"); click events are ignored.
    openPost: (m) => { setMode(typeof m === "string" ? m : null); setPost(true); },
    openStory: () => setStory(true),
  }), []);

  const closePost = useCallback(() => setPost(false), []);
  const closeStory = useCallback(() => setStory(false), []);

  return (
    <Ctx.Provider value={value}>
      {children}
      <PostComposer open={postOpen} onClose={closePost} mode={mode} />
      <StoryComposer open={storyOpen} onClose={closeStory} />
    </Ctx.Provider>
  );
}

export const useComposer = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useComposer must be used inside <ComposerProvider>");
  return ctx;
};
