"use client";
import { Inbox } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import PostCard from "./PostCard";
import PostSkeleton from "./PostSkeleton";

/** Renders any `usePaged` post query: loading, error, empty and infinite scroll states. */
export default function PostList({ query, empty }) {
  const { items, isLoading, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = query;
  const sentinel = useInfiniteScroll(() => !isFetchingNextPage && fetchNextPage(), { enabled: !!hasNextPage });

  if (isLoading) return <div className="space-y-5">{[0, 1, 2].map((i) => <PostSkeleton key={i} />)}</div>;
  if (error) return <ErrorState error={error} onRetry={refetch} title="Couldn't load posts" />;
  if (!items.length) return empty || <EmptyState icon={Inbox} title="Nothing here yet" text="Posts will show up here." />;

  return (
    <div className="space-y-5">
      {items.map((p) => <PostCard key={p._id} post={p} />)}
      <div ref={sentinel} className="grid h-12 place-items-center">
        {isFetchingNextPage ? <Spinner className="text-muted" /> : !hasNextPage && <p className="text-xs text-muted">You're all caught up</p>}
      </div>
    </div>
  );
}
