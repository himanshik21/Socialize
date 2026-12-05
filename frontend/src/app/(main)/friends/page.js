"use client";
import { useState } from "react";
import { PartyPopper, Send, UserRound, Users, X } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Tabs from "@/components/ui/Tabs";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import UserRow from "@/components/people/UserRow";
import FriendButton from "@/components/people/FriendButton";
import { useFriendAction, useFriends, useReceivedRequests, useSentRequests } from "@/services/friends";
import { useSuggestions } from "@/services/users";

function Panel({ query, render, empty }) {
  if (query.isLoading) return <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[72px] rounded-3xl" />)}</div>;
  if (query.error) return <ErrorState error={query.error} onRetry={query.refetch} />;
  if (!query.data?.length) return empty;
  return <ul className="space-y-3">{query.data.map((item) => <li key={item._id} className="card px-2 py-1.5">{render(item)}</li>)}</ul>;
}

export default function FriendsPage() {
  const [tab, setTab] = useState("friends");
  const friends = useFriends();
  const received = useReceivedRequests();
  const sent = useSentRequests();
  const suggestions = useSuggestions();
  const reject = useFriendAction("cancel", "Request declined");

  return (
    <>
      <PageHeader title="Friends" subtitle="Your circle, requests and people you may know" />
      <Tabs className="mb-5 overflow-x-auto no-scrollbar" value={tab} onChange={setTab} items={[
        { key: "friends", label: "Friends" }, { key: "requests", label: "Requests", count: received.data?.length },
        { key: "sent", label: "Sent" }, { key: "discover", label: "Discover" },
      ]} />

      {tab === "friends" && <Panel query={friends} empty={<EmptyState icon={Users} title="No friends yet" text="Head to Discover and follow some people." action={<Button onClick={() => setTab("discover")}>Discover people</Button>} />}
        render={(u) => <UserRow user={u} action={<FriendButton userId={u._id} relationship="friends" size="sm" name={u.fullName} />} />} />}
      {tab === "requests" && <Panel query={received} empty={<EmptyState icon={UserRound} title="No pending requests" text="When someone follows you, it'll show up here." />}
        render={(r) => <UserRow user={r.sender} action={
          <div className="flex items-center gap-2">
            <FriendButton userId={r.sender._id} relationship="received" requestId={r._id} size="sm" />
            <Button variant="ghost" size="sm" aria-label="Decline" className="!px-3" onClick={() => reject.mutate(r._id)} loading={reject.isPending && reject.variables === r._id}><X size={16} /></Button>
          </div>} />} />}
      {tab === "sent" && <Panel query={sent} empty={<EmptyState icon={Send} title="No sent requests" />}
        render={(r) => <UserRow user={r.receiver} action={<FriendButton userId={r.receiver._id} relationship="sent" requestId={r._id} size="sm" />} />} />}
      {tab === "discover" && <Panel query={suggestions} empty={<EmptyState icon={PartyPopper} title="You've met everyone" text="Check back when more people join." />}
        render={(u) => <UserRow user={u} action={<FriendButton userId={u._id} relationship="none" size="sm" />} />} />}
    </>
  );
}
