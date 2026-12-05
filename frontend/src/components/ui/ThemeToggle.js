"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";

/** One-tap light / dark toggle. Shows the mode you'll switch TO. */
export default function ThemeToggle({ className }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  };

  return (
    <button
      type="button" onClick={toggle} role="switch" aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"}
      className={cn("glass relative grid h-12 w-12 place-items-center rounded-2xl transition hover:text-brand active:scale-95", className)}
    >
      <Sun size={20} className={cn("absolute transition duration-300", dark ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-90 opacity-0")} />
      <Moon size={20} className={cn("absolute transition duration-300", dark ? "scale-50 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100")} />
    </button>
  );
}
