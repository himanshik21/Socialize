"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, Plus, Search, User, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import Logo from "@/components/ui/Logo";
import Avatar from "@/components/ui/Avatar";
import { useAuth } from "@/hooks/useAuth";
import AccountMenu from "./AccountMenu";
import NavBadge from "./NavBadge";
import { useComposer } from "./ComposerContext";

/** Mobile top bar: logo, friends, and the account menu (settings, saved, theme, log out). */
export function MobileHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-gradient-to-b from-[rgb(var(--bg))] to-transparent px-4 pb-2 pt-3 md:hidden">
      <Link href="/" aria-label="Home"><Logo /></Link>
      <div className="flex items-center gap-2">
        <Link href="/friends" aria-label="Friends" className="glass relative grid h-11 w-11 place-items-center rounded-2xl">
          <Users size={20} />
          <NavBadge kind="requests" className="absolute -right-1 -top-1 !min-w-4 !h-4 !px-1 !text-[10px]" />
        </Link>
        <AccountMenu withSaved withTheme
          trigger={<button aria-label="Account menu" className="glass grid h-11 w-11 place-items-center rounded-2xl"><Avatar src={user?.profilePicture} name={user?.fullName} size="xs" /></button>} />
      </div>
    </header>
  );
}

/** Floating tab bar with a raised "+" (Connectly pattern). */
export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { openPost } = useComposer();

  const Item = ({ href, icon: Icon, label, active, badge }) => (
    <Link href={href} aria-label={label} aria-current={active ? "page" : undefined}
      className={cn("relative grid h-12 w-12 place-items-center rounded-full transition", active ? "bg-fg text-bg" : "text-muted")}>
      <Icon size={22} strokeWidth={active ? 2.4 : 2} />
      {badge && <NavBadge kind={badge} className="absolute right-0 top-0 !min-w-4 !h-4 !px-1 !text-[10px]" />}
    </Link>
  );

  return (
    <nav aria-label="Main" className="safe-bottom pointer-events-none fixed inset-x-0 bottom-3 z-40 px-4 md:hidden">
      <div className="glass pointer-events-auto mx-auto flex max-w-sm items-center justify-between rounded-full px-3 py-2 shadow-float">
        <Item href="/" icon={Home} label="Home" active={pathname === "/"} />
        <Item href="/explore" icon={Search} label="Explore" active={pathname.startsWith("/explore")} />
        <button onClick={openPost} aria-label="New post"
          className="-mt-8 grid h-16 w-16 place-items-center rounded-full border-4 border-white/80 bg-brand text-white shadow-[0_10px_24px_-4px_rgb(var(--brand)/0.7)] active:scale-95 dark:border-white/10">
          <Plus size={28} />
        </button>
        <Item href="/notifications" icon={Bell} label="Notifications" active={pathname.startsWith("/notifications")} badge="unread" />
        <Item href={user ? `/u/${user.username}` : "/"} icon={User} label="Profile" active={pathname.startsWith("/u/")} />
      </div>
    </nav>
  );
}
