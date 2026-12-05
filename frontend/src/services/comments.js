import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { patchPaged, usePaged } from "./paged";

export const commentsApi = {
  list: (params) => api.get("/comments", { params }),
  create: (body) => api.post("/comments", body),
  update: ({ id, content }) => api.put(`/comments/${id}`, { content }),
  remove: (id) => api.delete(`/comments/${id}`),
  like: (id) => api.post(`/comments/${id}/like`),
};

export const useComments = (postId) =>
  usePaged(["comments", postId], (page) => commentsApi.list({ post: postId, page, limit: 20 }), { enabled: !!postId });

/** Keep the post's comment counter in sync without refetching the feed. */
function bumpCount(qc, postId, delta) {
  const bump = (p) => (p._id === postId ? { ...p, commentsCount: Math.max(0, p.commentsCount + delta) } : p);
  patchPaged(qc, ["posts"], (items) => items.map(bump));
  qc.setQueryData(["post", postId], (p) => (p ? bump(p) : p));
}

export function useAddComment(postId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content) => commentsApi.create({ post: postId, content }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments", postId] });
      bumpCount(qc, postId, 1);
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useEditComment(postId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: commentsApi.update,
    onSuccess: (c) => patchPaged(qc, ["comments", postId], (items) => items.map((i) => (i._id === c._id ? c : i))),
    onError: (e) => toast.error(e.message),
  });
}

export function useDeleteComment(postId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: commentsApi.remove,
    onSuccess: (_, id) => {
      patchPaged(qc, ["comments", postId], (items) => items.filter((i) => i._id !== id));
      bumpCount(qc, postId, -1);
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useLikeComment(postId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: commentsApi.like,
    onMutate: (id) =>
      patchPaged(qc, ["comments", postId], (items) =>
        items.map((c) => (c._id === id ? { ...c, liked: !c.liked, likesCount: c.likesCount + (c.liked ? -1 : 1) } : c))
      ),
    onSuccess: (c) => patchPaged(qc, ["comments", postId], (items) => items.map((i) => (i._id === c._id ? c : i))),
    onError: (e) => { toast.error(e.message); qc.invalidateQueries({ queryKey: ["comments", postId] }); },
  });
}
