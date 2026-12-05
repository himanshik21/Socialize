"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Hash, SearchX } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import IconButton from "@/components/ui/IconButton";
import Tabs from "@/components/ui/Tabs";
import Spinner from "@/components/ui/Spinner";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import SearchBox from "@/components/layout/SearchBox";
import PostList from "@/components/post/PostList";
import UserRow from "@/components/people/UserRow";
import FriendButton from "@/components/people/FriendButton";
import { useDebounce } from "@/hooks/useDebounce";
import { usePosts, useTrendingTags } from "@/services/posts";
import { useUserSearch } from "@/services/users";

function Explore() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") || "";
  const tag = params.get("tag") || "";
  const [sort, setSort] = useState("top");
  const [tab, setTab] = useState("posts");
  const searching = !!(q || tag);

  const posts = usePosts({ q, tag, sort: searching ? "new" : sort });
  const users = useUserSearch(useDebounce(q, 200));
  const tags = useTrendingTags();
  useEffect(() => { if (!q) setTab("posts"); }, [q]);

  const showPeople = q && !tag && tab === "people";

  return (
    <>
      <PageHeader title={tag ? `#${tag}` : q ? "Results" : "Explore"}
        left={searching && <IconButton square label="Back to explore" onClick={() => router.push("/explore")}><ArrowLeft size={20} /></IconButton>} />
      <div className="mb-5 md:hidden"><SearchBox initial={q ? q : tag ? `#${tag}` : ""} key={q + tag} /></div>

      {!searching && (
        <>
          {!!tags.data?.length && (
            <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
              {tags.data.map((t) => (
                <Link key={t.tag} href={`/explore?tag=${t.tag}`} className="glass flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold hover:text-brand">
                  <Hash size={14} className="text-brand" />{t.tag}
                </Link>
              ))}
            </div>
          )}
          <Tabs className="mb-5" value={sort} onChange={setSort} items={[{ key: "top", label: "Top" }, { key: "new", label: "Latest" }]} />
        </>
      )}
      {q && !tag && <Tabs className="mb-5" value={tab} onChange={setTab} items={[{ key: "posts", label: "Posts" }, { key: "people", label: "People" }]} />}

      {showPeople ? (
        users.isLoading ? <div className="grid place-items-center py-12"><Spinner /></div>
        : users.error ? <ErrorState error={users.error} onRetry={users.refetch} />
        : !users.data?.length ? <EmptyState icon={SearchX} title="No people found" text={`Nobody matches “${q}”.`} />
        : <div className="card p-2">{users.data.map((u) => <UserRow key={u._id} user={u} action={<FriendButton userId={u._id} relationship={u.relationship || "none"} requestId={u.requestId} name={u.fullName} size="sm" />} />)}</div>
      ) : (
        <PostList query={posts} empty={<EmptyState icon={SearchX} title="No posts found" text={searching ? "Try a different search." : "Nothing to explore yet."} />} />
      )}
    </>
  );
}

export default function ExplorePage() {
  return <Suspense fallback={<div className="grid place-items-center py-20"><Spinner /></div>}><Explore /></Suspense>;
}
