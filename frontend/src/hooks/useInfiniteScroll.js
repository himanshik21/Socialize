import { useEffect, useRef } from "react";

/** Returns a ref to put on a sentinel element; calls onReach when it scrolls into view. */
export function useInfiniteScroll(onReach, { enabled = true, rootMargin = "400px" } = {}) {
  const ref = useRef(null);
  const cb = useRef(onReach);
  cb.current = onReach;

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && cb.current(), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, rootMargin]);

  return ref;
}
