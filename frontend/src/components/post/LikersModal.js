"use client";
import { Heart } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import UserRow from "@/components/people/UserRow";
import { useLikers } from "@/services/posts";

export default function LikersModal({ postId, open, onClose }) {
  const { data, isLoading, error, refetch } = useLikers(postId, open);
  return (
    <Modal open={open} onClose={onClose} title="Liked by" className="sm:max-w-md">
      {isLoading ? <div className="grid place-items-center py-10"><Spinner /></div>
        : error ? <ErrorState error={error} onRetry={refetch} />
        : !data?.length ? <EmptyState icon={Heart} title="No likes yet" />
        : data.map((u) => <UserRow key={u._id} user={u} compact />)}
    </Modal>
  );
}
