import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

export const friendsApi = {
  list: () => api.get("/friends"),
  received: () => api.get("/friends/requests/received"),
  sent: () => api.get("/friends/requests/sent"),
  send: (receiverId) => api.post("/friends/requests", { receiverId }),
  accept: (id) => api.post(`/friends/requests/${id}/accept`),
  cancel: (id) => api.delete(`/friends/requests/${id}`),
  unfriend: (userId) => api.delete(`/friends/${userId}`),
};

export const useFriends = () => useQuery({ queryKey: ["friends", "list"], queryFn: friendsApi.list });
export const useReceivedRequests = (opts) => useQuery({ queryKey: ["friends", "received"], queryFn: friendsApi.received, ...opts });
export const useSentRequests = () => useQuery({ queryKey: ["friends", "sent"], queryFn: friendsApi.sent });

/** One hook for every friend action; refreshes everything that depends on relationships. */
export function useFriendAction(kind, message) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: friendsApi[kind],
    onSuccess: () => {
      ["friends", "profile", "users", "stories"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      if (message) toast.success(message);
    },
    onError: (e) => toast.error(e.message),
  });
}
