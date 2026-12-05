"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Grid3X3, ImageIcon, LayoutList } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import IconButton from "@/components/ui/IconButton";
import Skeleton from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import Spinner from "@/components/ui/Spinner";
import Tabs from "@/components/ui/Tabs";
import Button from "@/components/ui/Button";
import ProfileHeader from "@/components/profile/ProfileHeader";
import PostList from "@/components/post/PostList";
import { useComposer } from "@/components/layout/ComposerContext";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { usePosts } from "@/services/posts";
import { useProfile } from "@/services/users";

function UserPosts({ profile }) {
  const { openPost } = useComposer();
  const [view, setView] = useState("list");
  const posts = usePosts({ user: profile._id });
  const self = profile.relationship === "self";
  const photos = posts.items.filter((p) => p.image);
  const sentinel = useInfiniteScroll(() => !posts.isFetchingNextPage && posts.fetchNextPage(), { enabled: !!posts.hasNextPage && view === "grid" });

  const empty = (
    <EmptyState icon={ImageIcon} title={self ? "Share your first post" : "No posts yet"}
      text={self ? "Photos, thoughts and polls show up here." : `${profile.fullName.split(" ")[0]} hasn't posted anything yet.`}
      action={self ? <Button onClick={openPost}>New post</Button> : undefined} />
  );

  return (
    <div className="mt-5 space-y-5">
      <Tabs value={view} onChange={setView} items={[{ key: "list", label: "Posts", icon: LayoutList }, { key: "grid", label: "Photos", icon: Grid3X3 }]} />
      {view === "list" ? <PostList query={posts} empty={empty} /> : posts.isLoading ? <div className="grid place-items-center py-10"><Spinner /></div>
        : !photos.length ? <EmptyState icon={ImageIcon} title="No photos yet" />
        : (
          <>
            <div className="grid grid-cols-3 gap-2">
              {photos.map((p) => (
                <Link key={p._id} href={`/post/${p._id}`} className="aspect-square overflow-hidden rounded-2xl bg-surface-2">
                  <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
                </Link>
              ))}
            </div>
            <div ref={sentinel} className="h-6" />
          </>
        )}
    </div>
  );
}

export default function ProfilePage() {
  const { username } = useParams();
  const router = useRouter();
  const { data: profile, isLoading, error, refetch } = useProfile(username);
  const back = <IconButton square label="Back" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}><ArrowLeft size={20} /></IconButton>;

  if (isLoading) return <><PageHeader title="Profile" left={back} /><Skeleton className="h-96 rounded-3xl" /></>;
  if (error) {
    return (
      <>
        <PageHeader title="Profile" left={back} />
        {error.status === 404 ? <EmptyState icon={ImageIcon} title="Account not found" text="This account doesn't exist or was removed." action={<Link href="/explore"><Button>Find people</Button></Link>} />
          : <ErrorState error={error} onRetry={refetch} title="Couldn't load profile" />}
      </>
    );
  }
  return (
    <>
      <PageHeader title={`@${profile.username}`} left={back} />
      <ProfileHeader profile={profile} />
      <UserPosts profile={profile} />
    </>
  );
}
