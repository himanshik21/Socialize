import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { patchPaged, usePaged } from "./paged";

export const notificationsApi = {
  list: (page) => api.get("/notifications", { params: { page, limit: 20 } }),
  unread: () => api.get("/notifications/unread-count"),
  readAll: () => api.patch("/notifications/read-all"),
  read: (id) => api.patch(`/notifications/${id}/read`),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export const useNotifications = () => usePaged(["notifications"], notificationsApi.list);

/** Polls so the bell badge stays fresh without websockets. */
export const useUnreadCount = (enabled = true) =>
  useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: notificationsApi.unread,
    enabled,
    refetchInterval: 45_000,
    select: (d) => d?.count ?? 0,
  });

export function useNotificationActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ["notifications"] });
  const onError = (e) => toast.error(e.message);
  return {
    readAll: useMutation({ mutationFn: notificationsApi.readAll, onSuccess: refresh, onError }),
    read: useMutation({
      mutationFn: notificationsApi.read,
      onSuccess: (_, id) => {
        patchPaged(qc, ["notifications"], (items) => items.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
        qc.invalidateQueries({ queryKey: ["notifications", "unread"] });
      },
    }),
    remove: useMutation({
      mutationFn: notificationsApi.remove,
      onSuccess: (_, id) => {
        patchPaged(qc, ["notifications"], (items) => items.filter((n) => n._id !== id));
        qc.invalidateQueries({ queryKey: ["notifications", "unread"] });
      },
      onError,
    }),
  };
}
