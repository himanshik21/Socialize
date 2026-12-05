"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart, Pencil, Send, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import Spinner from "@/components/ui/Spinner";
import ErrorState from "@/components/ui/ErrorState";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useAuth } from "@/hooks/useAuth";
import { useConfig } from "@/services/config";
import { timeAgo } from "@/lib/format";
import { useAddComment, useComments, useDeleteComment, useEditComment, useLikeComment } from "@/services/comments";

function CommentItem({ comment, postId, postOwnerId }) {
  const { user } = useAuth();
  const confirm = useConfirm();
  const { limits } = useConfig();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.content);
  const like = useLikeComment(postId);
  const edit = useEditComment(postId);
  const del = useDeleteComment(postId);
  const mine = user?._id === comment.user._id;
  const canDelete = mine || user?._id === postOwnerId;

  const save = () => text.trim() && edit.mutate({ id: comment._id, content: text.trim() }, { onSuccess: () => setEditing(false) });

  return (
    <li className="flex gap-3 animate-fade-up">
      <Link href={`/u/${comment.user.username}`}><Avatar src={comment.user.profilePicture} name={comment.user.fullName} size="sm" /></Link>
      <div className="min-w-0 flex-1">
        <div>
          <Link href={`/u/${comment.user.username}`} className="text-[15px] font-bold hover:underline">{comment.user.fullName}</Link>
          {editing ? (
            <div className="mt-1 space-y-2">
              <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={limits?.comment} rows={2} autoFocus
                className="w-full resize-none rounded-xl bg-surface p-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
              <div className="flex gap-2">
                <Button size="sm" loading={edit.isPending} onClick={save}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => { setEditing(false); setText(comment.content); }}>Cancel</Button>
              </div>
            </div>
          ) : <p className="whitespace-pre-wrap break-words text-[15px]">{comment.content}</p>}
        </div>
        <div className="mt-1 flex items-center gap-3 text-[13px] text-muted">
          <span>{timeAgo(comment.createdAt)}</span>
          <button onClick={() => like.mutate(comment._id)} className={cn("flex items-center gap-1 font-semibold hover:text-pink", comment.liked && "text-pink")}>
            <Heart size={13} fill={comment.liked ? "currentColor" : "none"} />{comment.likesCount > 0 && comment.likesCount}
          </button>
          {mine && !editing && <IconButton size="sm" label="Edit comment" onClick={() => setEditing(true)} className="!h-6 !w-6"><Pencil size={13} /></IconButton>}
          {canDelete && (
            <IconButton size="sm" label="Delete comment" className="!h-6 !w-6 hover:!text-danger" disabled={del.isPending}
              onClick={async () => (await confirm({ title: "Delete comment?", text: "This can't be undone.", confirmLabel: "Delete", danger: true })) && del.mutate(comment._id)}>
              <Trash2 size={13} />
            </IconButton>
          )}
        </div>
      </div>
    </li>
  );
}

export default function CommentSection({ post, autoFocus }) {
  const { user } = useAuth();
  const { limits } = useConfig();
  const [text, setText] = useState("");
  const { items, isLoading, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useComments(post._id);
  const add = useAddComment(post._id);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    add.mutate(text.trim(), { onSuccess: () => setText("") });
  };

  return (
    <div className="mt-3 space-y-4 border-t border-line pt-4">
      <form onSubmit={submit} className="flex items-center gap-3">
        <Avatar src={user?.profilePicture} name={user?.fullName} size="sm" />
        <input
          value={text} onChange={(e) => setText(e.target.value)} maxLength={limits?.comment} autoFocus={autoFocus}
          placeholder="Add a comment…" aria-label="Add a comment"
          className="h-11 min-w-0 flex-1 rounded-full bg-surface-2 px-5 text-[15px] focus:outline-none focus:ring-4 focus:ring-brand/10"
        />
        <IconButton label="Send comment" type="submit" disabled={!text.trim() || add.isPending} className="!bg-brand !text-white disabled:!bg-surface-2 disabled:!text-muted">
          {add.isPending ? <Spinner size={16} /> : <Send size={16} />}
        </IconButton>
      </form>

      {isLoading ? <div className="grid place-items-center py-4"><Spinner /></div>
        : error ? <ErrorState error={error} onRetry={refetch} title="Comments didn't load" />
        : !items.length ? <p className="py-2 text-center text-sm text-muted">No comments yet. Be the first to say something.</p>
        : (
          <ul className="space-y-4">
            {items.map((c) => <CommentItem key={c._id} comment={c} postId={post._id} postOwnerId={post.user._id} />)}
          </ul>
        )}
      {hasNextPage && (
        <Button variant="ghost" size="sm" block loading={isFetchingNextPage} onClick={() => fetchNextPage()}>Load more comments</Button>
      )}
    </div>
  );
}
