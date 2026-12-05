import { useInfiniteQuery } from "@tanstack/react-query";

/** Infinite list over endpoints returning { items, page, hasMore }. */
export function usePaged(queryKey, fetchPage, options = {}) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam = 1 }) => fetchPage(pageParam),
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    ...options,
  });
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  return { ...query, items };
}

/** Apply fn to every item across all cached infinite queries under `key`. */
export function patchPaged(qc, key, fn) {
  qc.setQueriesData({ queryKey: key }, (old) => {
    if (!old?.pages) return old;
    return { ...old, pages: old.pages.map((p) => ({ ...p, items: fn(p.items) })) };
  });
}
