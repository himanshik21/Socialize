"use client";
import { useState } from "react";
import { Check, Clock, UserCheck, UserPlus } from "lucide-react";
import Button from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useFriendAction } from "@/services/friends";

/**
 * Relationship-aware action button.
 * relationship: 'none' | 'sent' | 'received' | 'friends'  (requestId needed for sent/received)
 */
export default function FriendButton({ userId, relationship = "none", requestId, size = "md", name }) {
  const confirm = useConfirm();
  const [optimistic, setOptimistic] = useState(null);
  const send = useFriendAction("send", "Friend request sent");
  const accept = useFriendAction("accept", "You're now friends");
  const cancel = useFriendAction("cancel");
  const unfriend = useFriendAction("unfriend", "Removed from friends");

  const state = optimistic || relationship;
  const busy = send.isPending || accept.isPending || cancel.isPending || unfriend.isPending;

  if (state === "friends") {
    return (
      <Button variant="ghost" size={size} loading={busy} icon={UserCheck} onClick={async () => {
        if (await confirm({ title: `Unfriend ${name || "this person"}?`, text: "You can always send a new request later.", confirmLabel: "Unfriend", danger: true }))
          unfriend.mutate(userId, { onSuccess: () => setOptimistic("none") });
      }}>Friends</Button>
    );
  }
  if (state === "sent") {
    return (
      <Button variant="ghost" size={size} loading={busy} icon={Clock}
        onClick={() => requestId ? cancel.mutate(requestId, { onSuccess: () => setOptimistic("none") }) : null}
        disabled={!requestId && !!optimistic} title="Cancel request">Requested</Button>
    );
  }
  if (state === "received") {
    return (
      <Button size={size} loading={busy} icon={Check} onClick={() => accept.mutate(requestId, { onSuccess: () => setOptimistic("friends") })}>Accept</Button>
    );
  }
  return (
    <Button size={size} loading={busy} icon={UserPlus}
      onClick={() => send.mutate(userId, { onSuccess: () => setOptimistic("sent") })}>Follow</Button>
  );
}
