import Link from "next/link";
import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div className="glass max-w-sm rounded-[32px] p-8">
        <p className="text-7xl font-black tracking-tighter text-brand">404</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Page not found</h1>
        <p className="mt-2 text-muted">The link may be broken, or the page was removed.</p>
        <Link href="/"><Button className="mt-6">Back to home</Button></Link>
      </div>
    </main>
  );
}
