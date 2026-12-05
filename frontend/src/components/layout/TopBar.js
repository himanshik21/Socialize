"use client";
import { useEffect, useRef } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import SearchBox from "./SearchBox";

/** Desktop top bar: search pill + theme switch. Everything else lives in the sidebar. */
export default function TopBar() {
  const search = useRef(null);

  // "/" focuses search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || /input|textarea/i.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
      e.preventDefault();
      search.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="hidden items-center justify-between gap-4 md:flex">
      <div className="w-full max-w-md"><SearchBox inputRef={search} withHint /></div>
      <ThemeToggle />
    </div>
  );
}
