"use client";
import { useEffect } from "react";
import { APP_NAME } from "@/lib/constants";

/** Page title row: large title, optional back/left control and trailing action. */
export default function PageHeader({ title, subtitle, action, left, children }) {
  // Keep the browser tab title in step with the page.
  useEffect(() => {
    document.title = typeof title === "string" ? `${title} · ${APP_NAME}` : APP_NAME;
    return () => { document.title = APP_NAME; };
  }, [title]);
  return (
    <header className="mb-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {left}
          <div className="min-w-0">
            <h1 className="truncate text-[28px] font-extrabold leading-8 tracking-tight md:text-[34px] md:leading-10">{title}</h1>
            {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </header>
  );
}
