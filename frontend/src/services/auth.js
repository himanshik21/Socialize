import api from "@/lib/api";

export const authApi = {
  login: (body) => api.post("/user/login", body),
  register: (body) => api.post("/user/register", body),
  google: (idToken) => api.post("/user/google", { idToken }),
  me: () => api.get("/user/me"),
  checkUsername: (u) => api.get(`/user/check-username/${encodeURIComponent(u)}`),
  checkEmail: (e) => api.get(`/user/check-email/${encodeURIComponent(e)}`),
};
