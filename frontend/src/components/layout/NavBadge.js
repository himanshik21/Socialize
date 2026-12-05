"use client";
import { useReceivedRequests } from "@/services/friends";
import { useUnreadCount } from "@/services/notifications";

/** Small count bubble for nav items. */
export default function NavBadge({ kind, className = "" }) {
  const unread = useUnreadCount(kind === "unread");
  const requests = useReceivedRequests({ enabled: kind === "requests", refetchInterval: 60_000 });
  const count = kind === "unread" ? unread.data : requests.data?.length;
  if (!count) return null;
  return (
    <span className={`grid h-5 min-w-5 place-items-center rounded-full bg-pink px-1.5 text-[11px] font-bold text-white ${className}`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
