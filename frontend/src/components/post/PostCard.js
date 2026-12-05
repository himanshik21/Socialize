"use client";
import { useState } from "react";
import Link from "next/link";
import { Bookmark, Heart, Link2, MessageCircle, MoreHorizontal, Pencil, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import Avatar from "@/components/ui/Avatar";
import IconButton from "@/components/ui/IconButton";
import Menu from "@/components/ui/Menu";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useAuth } from "@/hooks/useAuth";
import { ago, compact } from "@/lib/format";
import { useDeletePost, useToggleLike, useToggleSave } from "@/services/posts";
import PostContent from "./PostContent";
import PollView from "./PollView";
import CommentSection from "./CommentSection";
import LikersModal from "./LikersModal";
import EditPostModal from "./EditPostModal";

/** Frosted post card: header, rounded media, icon row with counts, caption, comments (Connectly pattern). */
export default function PostCard({ post, showComments = false, onDeleted }) {
  const { user } = useAuth();
  const confirm = useConfirm();
  const [comments, setComments] = useState(showComments);
  const [likers, setLikers] = useState(false);
  const [editing, setEditing] = useState(false);
  const like = useToggleLike();
  const save = useToggleSave();
  const del = useDeletePost({ onDone: onDeleted });
  const mine = user?._id === post.user._id;
  const hasImage = !!post.image;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`);
      toast.success("Link copied");
    } catch { toast.error("Couldn't copy the link"); }
  };
  const remove = async () => {
    if (await confirm({ title: "Delete this post?", text: "It will be removed along with its comments. This can't be undone.", confirmLabel: "Delete", danger: true }))
      del.mutate(post._id);
  };

  const menu = [
    { label: "Copy link", icon: Link2, onClick: copyLink },
    mine && { label: "Edit post", icon: Pencil, onClick: () => setEditing(true) },
    mine && { label: "Delete post", icon: Trash2, danger: true, onClick: remove },
  ];

  const stat = "flex items-center gap-2 rounded-full px-1 py-1 text-[15px] font-semibold transition active:scale-95";

  return (
    <article className={cn("card animate-fade-up p-4", del.isPending && "pointer-events-none opacity-50")}>
      <header className="flex items-center gap-3">
        <Link href={`/u/${post.user.username}`}><Avatar src={post.user.profilePicture} name={post.user.fullName} /></Link>
        <div className="min-w-0 flex-1">
          <Link href={`/u/${post.user.username}`} className="block truncate font-bold leading-5 hover:underline">{post.user.fullName}</Link>
          <p className="truncate text-sm text-muted">@{post.user.username}</p>
        </div>
        <Menu trigger={<IconButton label="More options"><MoreHorizontal size={20} /></IconButton>} items={menu} />
      </header>

      {!hasImage && <PostContent content={post.content} className="mt-4 text-[19px] font-medium leading-snug" />}
      {hasImage && <img src={post.image} alt="Post" loading="lazy" className="mt-3 max-h-[560px] w-full rounded-[22px] object-cover" />}
      {post.poll && <PollView post={post} />}

      <div className="mt-3 flex items-center gap-5 px-1">
        <button onClick={() => like.mutate(post._id)} aria-pressed={post.liked} aria-label={post.liked ? "Unlike" : "Like"}
          className={cn(stat, post.liked ? "text-pink" : "text-fg/80 hover:text-pink")}>
          <Heart key={String(post.liked)} size={24} fill={post.liked ? "currentColor" : "none"} className={post.liked ? "animate-pop" : ""} />
        </button>
        {post.likesCount > 0 && (
          <button onClick={() => setLikers(true)} className="-ml-3 text-[15px] font-semibold hover:underline" aria-label="See who liked this">{compact(post.likesCount)}</button>
        )}
        <button onClick={() => setComments((c) => !c)} aria-expanded={comments} aria-label="Comments" className={cn(stat, comments ? "text-brand" : "text-fg/80 hover:text-brand")}>
          <MessageCircle size={24} />{post.commentsCount > 0 && compact(post.commentsCount)}
        </button>
        <button onClick={copyLink} aria-label="Share" className={cn(stat, "text-fg/80 hover:text-brand")}><Send size={23} /></button>
        <button onClick={() => save.mutate(post._id)} aria-label={post.saved ? "Remove from saved" : "Save"} aria-pressed={post.saved}
          className={cn(stat, "ml-auto", post.saved ? "text-brand" : "text-fg/80 hover:text-brand")}>
          <Bookmark size={24} fill={post.saved ? "currentColor" : "none"} />
        </button>
      </div>

      {hasImage && post.content && (
        <p className="mt-2 px-1"><Link href={`/u/${post.user.username}`} className="mr-1.5 font-bold">{post.user.fullName}</Link><PostContent content={post.content} className="inline" /></p>
      )}
      {!comments && post.commentsCount > 0 && (
        <button onClick={() => setComments(true)} className="mt-1 px-1 text-sm text-muted hover:text-fg">View all {post.commentsCount} comments</button>
      )}
      <Link href={`/post/${post._id}`} className="mt-1 block px-1 text-xs text-muted hover:underline">{ago(post.createdAt)}</Link>

      {comments && <CommentSection post={post} autoFocus={!showComments} />}
      <LikersModal postId={post._id} open={likers} onClose={() => setLikers(false)} />
      {editing && <EditPostModal post={post} open onClose={() => setEditing(false)} />}
    </article>
  );
}
