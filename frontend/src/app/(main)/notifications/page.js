"use client";
import { useRouter } from "next/navigation";
import { AtSign, BarChart3, Bell, CheckCheck, Heart, MessageCircle, UserCheck, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import PageHeader from "@/components/ui/PageHeader";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import Skeleton from "@/components/ui/Skeleton";
import Spinner from "@/components/ui/Spinner";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { ago } from "@/lib/format";
import { useNotificationActions, useNotifications } from "@/services/notifications";

const ICONS = {
  like: [Heart, "bg-pink"], comment_like: [Heart, "bg-pink"], comment: [MessageCircle, "bg-brand"],
  friend_request: [UserPlus, "bg-violet-500"], friend_accept: [UserCheck, "bg-emerald-500"], poll_vote: [BarChart3, "bg-amber-500"],
};

export default function NotificationsPage() {
  const router = useRouter();
  const { items, isLoading, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useNotifications();
  const { readAll, read, remove } = useNotificationActions();
  const sentinel = useInfiniteScroll(() => !isFetchingNextPage && fetchNextPage(), { enabled: !!hasNextPage });
  const hasUnread = items.some((n) => !n.isRead);

  const open = (n) => { if (!n.isRead) read.mutate(n._id); router.push(n.navigateLink || "/"); };

  return (
    <>
      <PageHeader title="Notifications" action={hasUnread && <Button variant="ghost" size="sm" icon={CheckCheck} loading={readAll.isPending} onClick={() => readAll.mutate()}>Mark all read</Button>} />

      {isLoading ? <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-3xl" />)}</div>
        : error ? <ErrorState error={error} onRetry={refetch} />
        : !items.length ? <EmptyState icon={Bell} title="You're all caught up" text="Likes, comments and new followers will show up here." />
        : (
          <ul className="space-y-3">
            {items.map((n) => {
              const [Icon, color] = ICONS[n.type] || [AtSign, "bg-brand"];
              return (
                <li key={n._id} className={cn("card flex items-center gap-3 p-3 pr-2", !n.isRead && "ring-2 ring-brand/30")}>
                  <button onClick={() => open(n)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <span className="relative shrink-0">
                      <Avatar src={n.sender?.profilePicture} name={n.sender?.fullName} />
                      <span className={cn("absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-surface text-white", color)}><Icon size={12} fill={n.type === "like" ? "currentColor" : "none"} /></span>
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[15px] font-medium">{n.message}</span>
                      <span className="text-xs text-muted">{ago(n.createdAt)}</span>
                    </span>
                  </button>
                  {!n.isRead && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                  <IconButton size="sm" label="Dismiss" onClick={() => remove.mutate(n._id)}><X size={16} /></IconButton>
                </li>
              );
            })}
            <li ref={sentinel} className="grid h-10 place-items-center">{isFetchingNextPage && <Spinner className="text-muted" />}</li>
          </ul>
        )}
    </>
  );
}
