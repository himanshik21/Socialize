"use client";
import { useState } from "react";
import Link from "next/link";
import { BarChart3, CirclePlus, ImagePlus, Inbox, Users } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Tabs from "@/components/ui/Tabs";
import StoriesBar from "@/components/story/StoriesBar";
import PostList from "@/components/post/PostList";
import { useComposer } from "@/components/layout/ComposerContext";
import { useAuth } from "@/hooks/useAuth";
import { usePosts } from "@/services/posts";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

export default function HomePage() {
  const { user } = useAuth();
  const { openPost, openStory } = useComposer();
  const [scope, setScope] = useState("all");
  const posts = usePosts({ scope });

  return (
    <>
      <div className="mb-6 hidden md:block">
        <p className="text-sm font-semibold text-muted">{new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="text-[40px] font-light leading-[1.15] tracking-tight">{greeting()}, <span className="font-extrabold">{user.fullName.split(" ")[0]}</span></h1>
      </div>

      <StoriesBar />

      <div className="card mb-5 p-3">
        <div className="flex items-center gap-3">
          <Avatar src={user.profilePicture} name={user.fullName} />
          <button onClick={openPost} className="h-12 flex-1 rounded-full bg-surface-2/80 px-5 text-left text-muted transition hover:bg-surface-2">What's on your mind, {user.fullName.split(" ")[0]}?</button>
        </div>
        <div className="mt-3 flex gap-2 border-t border-line pt-3">
          <button onClick={() => openPost("photo")} className="flex flex-1 items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold text-muted transition hover:bg-surface-2 hover:text-fg"><ImagePlus size={19} className="text-emerald-500" />Photo</button>
          <button onClick={() => openPost("poll")} className="flex flex-1 items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold text-muted transition hover:bg-surface-2 hover:text-fg"><BarChart3 size={19} className="text-amber-500" />Poll</button>
          <button onClick={openStory} className="flex flex-1 items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold text-muted transition hover:bg-surface-2 hover:text-fg"><CirclePlus size={19} className="text-brand" />Story</button>
        </div>
      </div>

      <Tabs className="mb-5" value={scope} onChange={setScope} items={[{ key: "all", label: "For you" }, { key: "friends", label: "Friends" }]} />

      <PostList
        query={posts}
        empty={scope === "friends" ? (
          <EmptyState icon={Users} title="Your friends feed is quiet" text="Follow some people to see their posts here." action={<Link href="/friends"><Button>Find people</Button></Link>} />
        ) : (
          <EmptyState icon={Inbox} title="Welcome to Socialize" text="Be the first to post and get the conversation started." action={<Button onClick={() => openPost()}>Create post</Button>} />
        )}
      />
    </>
  );
}
