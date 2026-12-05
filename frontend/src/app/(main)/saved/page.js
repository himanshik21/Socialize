"use client";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import PostList from "@/components/post/PostList";
import { useSavedPosts } from "@/services/posts";

export default function SavedPage() {
  const saved = useSavedPosts();
  return (
    <>
      <PageHeader title="Saved" subtitle="Only visible to you" />
      <PostList query={saved} empty={
        <EmptyState icon={Bookmark} title="Nothing saved yet" text="Tap the bookmark on any post to keep it here."
          action={<Link href="/explore"><Button>Explore posts</Button></Link>} />
      } />
    </>
  );
}
