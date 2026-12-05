"use client";
import { TriangleAlert } from "lucide-react";
import Button from "@/components/ui/Button";

export default function GlobalError({ error, reset }) {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div className="glass max-w-sm rounded-[32px] p-8">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-danger/10 text-danger"><TriangleAlert size={28} /></div>
        <h1 className="text-2xl font-extrabold tracking-tight">Something went wrong</h1>
        <p className="mt-2 text-muted">{error?.message || "An unexpected error occurred."}</p>
        <Button className="mt-6" onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
