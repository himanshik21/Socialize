import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

/**
 * Branding + every length/count limit come from the backend (GET /api/config), so the UI and the
 * API can never disagree. `limits` is undefined until it loads; inputs simply aren't capped client-side
 * until then (the server always enforces).
 */
export const useConfig = () => {
  const { data } = useQuery({ queryKey: ["config"], queryFn: () => api.get("/config"), staleTime: Infinity, gcTime: Infinity });
  return { app: data?.app, limits: data?.limits };
};

/** Returns an image-file validator ("" when fine) using the server's size limit. */
export function useImageCheck() {
  const { limits } = useConfig();
  return (file) => {
    if (!file.type.startsWith("image/")) return "Please choose an image file";
    if (limits && file.size > limits.imageMB * 1024 * 1024) return `Image must be under ${limits.imageMB}MB`;
    return "";
  };
}

/** Public, real numbers + newest photo for the login hero. */
export const useHighlights = () =>
  useQuery({ queryKey: ["highlights"], queryFn: () => api.get("/public/highlights"), staleTime: 60_000, retry: false });

/** Legal / content pages stored in the database. */
export const usePage = (slug) => useQuery({ queryKey: ["page", slug], queryFn: () => api.get(`/pages/${slug}`), staleTime: 5 * 60_000 });
