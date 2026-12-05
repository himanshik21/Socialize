"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import Logo, { LogoMark } from "@/components/ui/Logo";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { buildNav, isActive } from "./nav";
import NavBadge from "./NavBadge";
import AccountMenu from "./AccountMenu";
import { useComposer } from "./ComposerContext";

/** Floating frosted sidebar with a dark pill for the active item. Icon-only on tablets. */
export default function SideNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { openPost } = useComposer();
  const items = buildNav(user?.username);

  return (
    <aside className="glass sticky top-5 hidden h-[calc(100vh-40px)] w-[84px] shrink-0 flex-col rounded-[32px] p-4 md:flex xl:w-[270px]">
      <Link href="/" aria-label="Home" className="flex justify-center px-1 pb-5 pt-1 xl:justify-start xl:px-2">
        <LogoMark className="xl:hidden" />
        <Logo className="hidden xl:flex" />
      </Link>
      <div className="mb-3 h-px bg-line" />

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto no-scrollbar" aria-label="Main">
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link key={item.label} href={item.href} title={item.label} aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center justify-center gap-3 rounded-2xl p-3.5 font-semibold transition xl:justify-start xl:px-4",
                active ? "bg-fg text-bg shadow-float" : "text-muted hover:bg-surface-2 hover:text-fg"
              )}>
              <item.icon size={20} strokeWidth={active ? 2.4 : 2} />
              <span className="hidden xl:block">{item.label}</span>
              {item.badge && <NavBadge kind={item.badge} className="absolute right-2 top-2 xl:static xl:ml-auto" />}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 pt-3">
        <Button onClick={openPost} block icon={Plus} className="hidden xl:inline-flex">New post</Button>
        <button onClick={openPost} aria-label="New post" title="New post" className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white shadow-lg xl:hidden"><Plus size={22} /></button>
        <AccountMenu up align="left" className="w-full"
          trigger={
            <button className="flex w-full items-center justify-center gap-3 rounded-2xl bg-surface-2/70 p-2 text-left transition hover:bg-surface-2 xl:justify-between xl:pr-3" aria-label="Account menu" title="Account">
              <span className="flex min-w-0 items-center gap-3">
                <Avatar src={user?.profilePicture} name={user?.fullName} size="sm" />
                <span className="hidden min-w-0 xl:block">
                  <span className="block truncate text-sm font-bold leading-4">{user?.fullName}</span>
                  <span className="block truncate text-xs text-muted">@{user?.username}</span>
                </span>
              </span>
              <ChevronsUpDown size={16} className="hidden shrink-0 text-muted xl:block" />
            </button>
          }
        />
      </div>
    </aside>
  );
}
