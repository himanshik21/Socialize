import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { toFormData } from "@/lib/api";
import { patchPaged, usePaged } from "./paged";

export const postsApi = {
  list: (params) => api.get("/posts", { params }),
  saved: (page) => api.get("/posts/saved", { params: { page } }),
  get: (id) => api.get(`/posts/${id}`),
  create: (body) => api.post("/posts", toFormData(body)),
  update: ({ id, ...body }) => api.put(`/posts/${id}`, body),
  remove: (id) => api.delete(`/posts/${id}`),
  like: (id) => api.post(`/posts/${id}/like`),
  likers: (id) => api.get(`/posts/${id}/likers`),
  vote: ({ id, optionId }) => api.post(`/posts/${id}/poll/vote`, { optionId }),
  save: (id) => api.post(`/posts/${id}/save`),
  tags: () => api.get("/posts/trending/tags"),
};

export const usePosts = (params = {}) =>
  usePaged(["posts", params], (page) => postsApi.list({ ...params, page, limit: 10 }));

export const useSavedPosts = () =>
  usePaged(["posts", "saved"], (page) => postsApi.saved(page));

export const usePost = (id) => useQuery({ queryKey: ["post", id], queryFn: () => postsApi.get(id), enabled: !!id });
export const useTrendingTags = () => useQuery({ queryKey: ["tags"], queryFn: postsApi.tags, staleTime: 5 * 60_000 });
export const useLikers = (id, enabled) =>
  useQuery({ queryKey: ["likers", id], queryFn: () => postsApi.likers(id), enabled });

/** Replace a post everywhere it's cached (feeds, saved, detail). */
function replacePost(qc, post) {
  patchPaged(qc, ["posts"], (items) => items.map((p) => (p._id === post._id ? post : p)));
  qc.setQueryData(["post", post._id], post);
}

/** Apply a local change to a post everywhere it's cached. */
function updatePost(qc, id, fn) {
  patchPaged(qc, ["posts"], (items) => items.map((p) => (p._id === id ? fn(p) : p)));
  qc.setQueryData(["post", id], (p) => (p ? fn(p) : p));
}

export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.like,
    onMutate: (id) =>
      updatePost(qc, id, (p) => ({ ...p, liked: !p.liked, likesCount: p.likesCount + (p.liked ? -1 : 1) })),
    onSuccess: (post) => replacePost(qc, post),
    onError: (e) => {
      toast.error(e.message);
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["post"] });
    },
  });
}

export function useToggleSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.save,
    onMutate: (id) => updatePost(qc, id, (p) => ({ ...p, saved: !p.saved })),
    onSuccess: ({ saved }, id) => {
      toast.success(saved ? "Saved" : "Removed from saved");
      qc.invalidateQueries({ queryKey: ["posts", "saved"] });
    },
    onError: (e, id) => {
      updatePost(qc, id, (p) => ({ ...p, saved: !p.saved }));
      toast.error(e.message);
    },
  });
}

export function useVote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.vote,
    onSuccess: (post) => replacePost(qc, post),
    onError: (e) => toast.error(e.message),
  });
}

export function useCreatePost({ onDone } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["tags"] });
      toast.success("Posted");
      onDone?.();
    },
    onError: (e) => toast.error(e.message),
  });
}

export function useEditPost({ onDone } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.update,
    onSuccess: (post) => { replacePost(qc, post); toast.success("Post updated"); onDone?.(); },
    onError: (e) => toast.error(e.message),
  });
}

export function useDeletePost({ onDone } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.remove,
    onSuccess: (_, id) => {
      patchPaged(qc, ["posts"], (items) => items.filter((p) => p._id !== id));
      qc.removeQueries({ queryKey: ["post", id] });
      toast.success("Post deleted");
      onDone?.();
    },
    onError: (e) => toast.error(e.message),
  });
}
