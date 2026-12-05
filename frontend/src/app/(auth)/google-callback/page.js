"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut as nextAuthSignOut, useSession } from "next-auth/react";
import { toast } from "sonner";
import SplashScreen from "@/components/ui/SplashScreen";
import ErrorState from "@/components/ui/ErrorState";
import Button from "@/components/ui/Button";
import { authApi } from "@/services/auth";
import { useAuth } from "@/hooks/useAuth";

/** Landing page after Google OAuth: swaps the Google ID token for our own API token. */
export default function GoogleCallback() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { signIn } = useAuth();
  const [error, setError] = useState(null);
  const started = useRef(false);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status !== "authenticated" || started.current) return;
    started.current = true;

    if (!session?.idToken) {
      setError(new Error("Google didn't return an identity token. Please try again."));
      return;
    }
    authApi.google(session.idToken)
      .then(({ token, isNew }) => {
        signIn(token);
        toast.success(isNew ? "Welcome to Socialize" : "Welcome back");
        router.replace("/");
      })
      .catch(setError)
      .finally(() => nextAuthSignOut({ redirect: false }).catch(() => {}));
  }, [status, session, signIn, router]);

  if (error) {
    return (
      <main className="min-h-screen grid place-items-center">
        <div>
          <ErrorState error={error} title="Google sign-in failed" />
          <div className="text-center"><Link href="/login"><Button>Back to login</Button></Link></div>
        </div>
      </main>
    );
  }
  return <SplashScreen label="Signing you in with Google…" />;
}
