import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";

/** Avatar + name + @username (+ bio) with an optional trailing action. */
export default function UserRow({ user, action, compact, className }) {
  if (!user) return null;
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl p-2", className)}>
      <Link href={`/u/${user.username}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar src={user.profilePicture} name={user.fullName} size={compact ? "sm" : "md"} />
        <div className="min-w-0">
          <p className="truncate font-bold leading-5">{user.fullName}</p>
          <p className="truncate text-sm text-muted">@{user.username}</p>
          {!compact && user.bio && <p className="mt-0.5 truncate text-sm text-muted">{user.bio}</p>}
        </div>
      </Link>
      {action}
    </div>
  );
}
