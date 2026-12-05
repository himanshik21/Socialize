"use client";
import Link from "next/link";
import { Hash } from "lucide-react";
import { useTrendingTags } from "@/services/posts";
import { useSuggestions } from "@/services/users";
import UserRow from "@/components/people/UserRow";
import FriendButton from "@/components/people/FriendButton";
import Skeleton from "@/components/ui/Skeleton";
import { useConfig } from "@/services/config";

/** Discovery rail: dark hero card (trending) + frosted suggestions card. */
export default function RightRail() {
  const tags = useTrendingTags();
  const people = useSuggestions();
  const { app } = useConfig();

  return (
    <aside className="sticky top-5 hidden w-[330px] shrink-0 space-y-5 xl:block">
      <section className="relative overflow-hidden rounded-[32px] bg-[#070b1c] p-6 text-white shadow-float">
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-brand/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 left-0 h-28 w-52 rounded-full bg-lime/30 blur-3xl" />
        <h2 className="relative text-xl font-extrabold tracking-tight">Trending now</h2>
        <p className="relative mb-4 text-sm text-white/60">Hashtags people are posting</p>
        {tags.isLoading ? <Skeleton className="relative h-24 !bg-white/10" /> : !tags.data?.length ? (
          <p className="relative text-sm text-white/60">Nothing yet. Start one with #</p>
        ) : (
          <ul className="relative space-y-2">
            {tags.data.slice(0, 5).map((t) => (
              <li key={t.tag}>
                <Link href={`/explore?tag=${t.tag}`} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:bg-white/10">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10"><Hash size={16} /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-bold">{t.tag}</span><span className="text-xs text-white/60">{t.count} {t.count === 1 ? "post" : "posts"}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-extrabold tracking-tight">People to follow</h2>
          <Link href="/friends" className="text-sm font-bold text-brand">See all</Link>
        </div>
        {people.isLoading ? <Skeleton className="h-32" /> : !people.data?.length ? (
          <p className="text-sm text-muted">You're connected with everyone.</p>
        ) : people.data.slice(0, 4).map((u) => (
          <UserRow key={u._id} user={u} compact action={<FriendButton userId={u._id} relationship="none" size="sm" />} />
        ))}
      </section>

      <p className="px-3 text-xs text-muted">{app && <>© {new Date().getFullYear()} {app.name} · {app.author}</>}</p>
    </aside>
  );
}
