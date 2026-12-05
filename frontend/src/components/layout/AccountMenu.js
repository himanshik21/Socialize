"use client";
import { useRouter } from "next/navigation";
import { Bookmark, LogOut, Moon, Settings, Sun } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Menu from "@/components/ui/Menu";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useAuth } from "@/hooks/useAuth";

/**
 * The ONE place for account actions (settings, saved, theme, log out).
 * Profile lives in the main navigation, so it is not repeated here.
 */
export default function AccountMenu({ trigger, up, align, withSaved, withTheme, className }) {
  const { user, signOut } = useAuth();
  const confirm = useConfirm();
  const router = useRouter();

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };
  const dark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");

  const logout = async () => {
    if (await confirm({ title: "Log out?", text: "You'll need to log in again to get back in.", confirmLabel: "Log out", danger: true })) signOut();
  };

  return (
    <Menu
      className={className} up={up} align={align} trigger={trigger}
      header={
        <div className="flex items-center gap-3">
          <Avatar src={user?.profilePicture} name={user?.fullName} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-4">{user?.fullName}</p>
            <p className="truncate text-xs text-muted">@{user?.username}</p>
          </div>
        </div>
      }
      items={[
        withSaved && { label: "Saved", icon: Bookmark, onClick: () => router.push("/saved") },
        { label: "Settings", icon: Settings, onClick: () => router.push("/settings") },
        withTheme && { label: dark ? "Light mode" : "Dark mode", icon: dark ? Sun : Moon, onClick: toggleTheme },
        { divider: true },
        { label: "Log out", icon: LogOut, danger: true, onClick: logout },
      ]}
    />
  );
}
