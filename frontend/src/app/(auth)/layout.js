"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { useAuth } from "@/hooks/useAuth";
import SplashScreen from "@/components/ui/SplashScreen";

export default function AuthLayout({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  // The Google callback page finishes sign-in itself, so don't bounce it.
  const finishing = pathname.startsWith("/google-callback");

  useEffect(() => {
    if (!isLoading && isAuthenticated && !finishing) router.replace("/");
  }, [isLoading, isAuthenticated, finishing, router]);

  if (isLoading || (isAuthenticated && !finishing)) return <SplashScreen />;
  return <SessionProvider>{children}</SessionProvider>;
}
