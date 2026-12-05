"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

/** Search pill: submit to jump to Explore with the query (#tag searches hashtags). */
export default function SearchBox({ initial = "", inputRef, withHint }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    router.push(term.startsWith("#") ? `/explore?tag=${encodeURIComponent(term.slice(1))}` : `/explore?q=${encodeURIComponent(term)}`);
  };

  return (
    <form onSubmit={submit} role="search" className="glass relative flex h-12 items-center rounded-full pl-4 pr-2 focus-within:ring-4 focus-within:ring-brand/15">
      <Search size={18} className="text-muted" />
      <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people, posts, #tags" aria-label="Search"
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] placeholder:text-muted focus:outline-none" />
      {withHint && <kbd className="hidden rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand sm:block">/</kbd>}
    </form>
  );
}
