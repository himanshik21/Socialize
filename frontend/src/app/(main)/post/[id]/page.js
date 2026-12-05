"use client";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import IconButton from "@/components/ui/IconButton";
import ErrorState from "@/components/ui/ErrorState";
import PostCard from "@/components/post/PostCard";
import PostSkeleton from "@/components/post/PostSkeleton";
import { usePost } from "@/services/posts";

export default function PostPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: post, isLoading, error, refetch } = usePost(id);

  return (
    <>
      <PageHeader title="Post" left={<IconButton square label="Back" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}><ArrowLeft size={20} /></IconButton>} />
      {isLoading ? <PostSkeleton />
        : error ? <ErrorState error={error} onRetry={error.status === 404 ? undefined : refetch} title={error.status === 404 ? "This post doesn't exist" : "Couldn't load post"} />
        : <PostCard post={post} showComments onDeleted={() => router.replace("/")} />}
    </>
  );
}
