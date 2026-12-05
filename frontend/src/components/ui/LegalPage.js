"use client";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import ErrorState from "@/components/ui/ErrorState";
import { usePage } from "@/services/config";

/** Renders a database-backed content page (terms, privacy…). */
export default function LegalPage({ slug }) {
  const { data, isLoading, error, refetch } = usePage(slug);
  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <Link href="/login" className="text-sm font-semibold text-brand">← Back</Link>
      {isLoading ? <div className="grid place-items-center py-20"><Spinner /></div>
        : error ? <ErrorState error={error} onRetry={refetch} title="Couldn't load this page" />
        : (
          <>
            <h1 className="mt-4 text-4xl font-black tracking-tight">{data.title}</h1>
            <div className="mt-6 space-y-4 text-[15px] leading-7 text-muted">{data.body.map((para, i) => <p key={i}>{para}</p>)}</div>
          </>
        )}
    </main>
  );
}
