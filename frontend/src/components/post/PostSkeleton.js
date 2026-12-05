import Skeleton from "@/components/ui/Skeleton";

export default function PostSkeleton() {
  return (
    <div className="card space-y-4 p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2"><Skeleton className="h-3.5 w-32" /><Skeleton className="h-3 w-20" /></div>
      </div>
      <Skeleton className="h-64 w-full rounded-[22px]" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}
