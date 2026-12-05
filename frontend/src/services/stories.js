import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { toFormData } from "@/lib/api";

export const storiesApi = {
  list: () => api.get("/stories"),
  create: (body) => api.post("/stories", toFormData(body)),
  remove: (id) => api.delete(`/stories/${id}`),
};

export const useStories = () => useQuery({ queryKey: ["stories"], queryFn: storiesApi.list, staleTime: 60_000 });

export function useCreateStory({ onDone } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: storiesApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["stories"] }); toast.success("Your story is live for 24 hours"); onDone?.(); },
    onError: (e) => toast.error(e.message),
  });
}

export function useDeleteStory({ onDone } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: storiesApi.remove,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["stories"] }); toast.success("Story deleted"); onDone?.(); },
    onError: (e) => toast.error(e.message),
  });
}
