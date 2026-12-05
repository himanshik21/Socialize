import { Bell, Bookmark, Home, Search, User, Users } from "lucide-react";

/** Single source of truth for navigation (sidebar). Account actions live in AccountMenu. */
export const buildNav = (username) => [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Search },
  { href: "/friends", label: "Friends", icon: Users, badge: "requests" },
  { href: "/notifications", label: "Notifications", icon: Bell, badge: "unread" },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: username ? `/u/${username}` : "/", label: "Profile", icon: User, match: "/u/" },
];

export const isActive = (pathname, item) =>
  item.href === "/" ? pathname === "/" : pathname.startsWith(item.match || item.href);
