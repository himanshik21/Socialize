import { TOKEN_KEY } from "./constants";

const isBrowser = () => typeof window !== "undefined";

export const tokenStore = {
  get: () => (isBrowser() ? localStorage.getItem(TOKEN_KEY) : null),
  set: (token) => isBrowser() && localStorage.setItem(TOKEN_KEY, token),
  clear: () => isBrowser() && localStorage.removeItem(TOKEN_KEY),
};
