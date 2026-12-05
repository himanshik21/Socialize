import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { toFormData } from "@/lib/api";

export const usersApi = {
  search: (q) => api.get("/user/search", { params: { q } }),
  suggestions: () => api.get("/user/suggestions"),
  profile: (username) => api.get(`/user/${encodeURIComponent(username)}`),
  update: (body) => api.put("/user/me", body),
  password: (body) => api.put("/user/me/password", body),
  avatar: (file) => api.put("/user/me/avatar", toFormData({ image: file })),
  cover: (file) => api.put("/user/me/cover", toFormData({ image: file })),
};

export const useUserSearch = (q) =>
  useQuery({ queryKey: ["users", "search", q], queryFn: () => usersApi.search(q), enabled: q.trim().length > 0 });
export const useSuggestions = () => useQuery({ queryKey: ["users", "suggestions"], queryFn: usersApi.suggestions });
export const useProfile = (username) =>
  useQuery({ queryKey: ["profile", username], queryFn: () => usersApi.profile(username), enabled: !!username });

/** Mutations that change the logged-in user's own record. */
export function useUpdateMe(kind = "update", { onDone, silent } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: usersApi[kind],
    onSuccess: (user) => {
      if (user?._id) qc.setQueryData(["me"], user);
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["posts"] });
      if (!silent) toast.success(kind === "password" ? "Password updated" : "Changes saved");
      onDone?.(user);
    },
    onError: (e) => toast.error(e.message),
  });
}
