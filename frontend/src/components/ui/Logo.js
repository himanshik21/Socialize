import Link from "next/link";
import { cn } from "@/lib/cn";
import { APP_NAME } from "@/lib/constants";

/** Speech-bubble heart mark. */
export function LogoMark({ size = 36, className }) {
  return (
    <div style={{ width: size, height: size }} aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-[30%] bg-gradient-to-br from-[#3b82f6] via-[#6a5cff] to-[#b45cff] text-white shadow-[0_8px_18px_-6px_rgba(80,90,255,.6)]", className)}>
      <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.6-9.3-9.2C1.2 8.6 3 5 6.5 5c2 0 3.5 1.1 5.5 3.2C14 6.100 15.500 5 17.500 5 21 5 22.800 8.600 21.300 11.800 19 16.400 12 21 12 21z" /></svg>
    </div>
  );
}

export default function Logo({ withText = true, href = "/", className }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)} aria-label={APP_NAME}>
      <LogoMark />
      {withText && <span className="text-[22px] font-extrabold tracking-tight">{APP_NAME}</span>}
    </Link>
  );
}
