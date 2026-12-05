"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { signOut as nextAuthSignOut } from "next-auth/react";
import { toast } from "sonner";
import { authApi } from "@/services/auth";
import { tokenStore } from "@/lib/token";
import { AUTH_EXPIRED_EVENT } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [token, setToken] = useState(undefined); // undefined = not read yet

  useEffect(() => setToken(tokenStore.get()), []);

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["me"],
    queryFn: authApi.me,
    enabled: !!token,
    staleTime: 5 * 60_000,
  });

  const signIn = useCallback((newToken) => {
    tokenStore.set(newToken);
    setToken(newToken);
    qc.invalidateQueries({ queryKey: ["me"] });
  }, [qc]);

  const signOut = useCallback(async ({ silent = false } = {}) => {
    tokenStore.clear();
    setToken(null);
    qc.clear();
    nextAuthSignOut({ redirect: false }).catch(() => {});
    router.replace("/login");
    if (!silent) toast.success("Logged out");
  }, [qc, router]);

  // Token rejected by the API anywhere in the app -> log out cleanly.
  useEffect(() => {
    const onExpired = () => {
      signOut({ silent: true });
      toast.error("Your session expired. Please log in again.");
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [signOut]);

  const value = useMemo(() => ({
    user: user ?? null,
    token,
    isAuthenticated: !!token,
    // true until we know whether someone is logged in
    isLoading: token === undefined || (!!token && isLoading),
    error,
    signIn,
    signOut,
  }), [user, token, isLoading, error, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
