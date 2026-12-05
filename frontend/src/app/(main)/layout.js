"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import SplashScreen from "@/components/ui/SplashScreen";
import ErrorState from "@/components/ui/ErrorState";
import { useAuth } from "@/hooks/useAuth";

/** Everything inside (main) requires a logged-in user. */
export default function MainLayout({ children }) {
  const { isAuthenticated, isLoading, user, error } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/login");
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) return <SplashScreen />;
  if (!user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <ErrorState error={error} title="Couldn't load your account" onRetry={() => window.location.reload()} />
      </div>
    );
  }
  return <AppShell>{children}</AppShell>;
}
